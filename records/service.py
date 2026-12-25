#-------------- Start Code for portal persistence -----------------
"""Map portal collections to queryable tables while preserving full workflow payloads."""
import hashlib
import json
from django.db import transaction
from django.db.models import F
from . import models as M

PEOPLE = "ams-employee-master-v3"
ASSETS = "ams-asset-master-v1"
INVENTORY = "ams-operations-preview-v1"
KEYS = (PEOPLE, ASSETS, INVENTORY)
GROUPS = {
    PEOPLE: {"employees": M.Employee, "assetRecords": M.Assignment, "exitReports": M.ExitReport},
    ASSETS: {"assets": M.Asset},
    INVENTORY: {"consumables": M.Consumable, "parts": M.SparePart, "accessories": M.Accessory, "mobiles": M.Mobile, "sims": M.SimCard},
}
IDENTITY = {M.Employee: "id", M.Asset: "asset_id", M.Assignment: "record_id",
            M.Consumable: "id", M.SparePart: "id", M.Accessory: "id", M.Mobile: "id", M.SimCard: "id"}
EVENT_SCOPE = {ASSETS: ("assets",), INVENTORY: ("consumables", "parts", "accessories", "mobiles", "sims")}

def identity(model, row, index):
    field = IDENTITY.get(model)
    value = row.get(field) if field else None
    if not value and model is M.Assignment:
        # Older records may lack an ID; retain their order and original payload.
        value = "legacy-" + hashlib.sha256(json.dumps([index, row], sort_keys=True).encode()).hexdigest()
    if not isinstance(value, str) or not value.strip() or len(value) > 200:
        raise ValueError("Each record needs a valid ID of at most 200 characters.")
    return value

def read_document(key):
    doc = M.PortalDocument.objects.filter(pk=key).first()
    if doc is None:
        return {"revision": 0, "value": None}
    if doc.metadata is None:
        return {"revision": doc.revision, "value": None}
    value = dict(doc.metadata or {})
    for group, model in GROUPS[key].items():
        rows = model.objects.order_by("position").values_list("key", "payload")
        if model is M.ExitReport:
            value[group] = {k: p for k, p in rows}
        else:
            value[group] = [p for _, p in rows]
    return {"revision": doc.revision, "value": value}

def replace_rows(key, value):
    groups = GROUPS[key]
    metadata = {k: v for k, v in value.items() if k not in groups}
    for group, model in groups.items():
        source = value.get(group, {} if model is M.ExitReport else [])
        if model is M.ExitReport:
            if not isinstance(source, dict):
                raise ValueError("Exit reports must be an object.")
            pairs = list(source.items())
        else:
            if not isinstance(source, list):
                raise ValueError(group + " must be a list.")
            pairs = [(None, row) for row in source]
        seen, objects = set(), []
        fields = [f for f in model._meta.fields if f.name not in ("key", "position", "payload")]
        for index, (given_key, row) in enumerate(pairs):
            if not isinstance(row, dict):
                raise ValueError("Invalid record in " + group)
            record_key = given_key if model is M.ExitReport else identity(model, row, index)
            if not isinstance(record_key, str) or not record_key or len(record_key) > 200 or record_key.casefold() in seen:
                raise ValueError("Duplicate or invalid ID in " + group)
            seen.add(record_key.casefold())
            columns = {}
            for field in fields:
                v = row.get(field.name)
                if field.get_internal_type() == "BigIntegerField":
                    try:
                        columns[field.name] = int(v) if v not in (None, "") else None
                    except (TypeError, ValueError):
                        raise ValueError("Invalid numeric field: " + field.name)
                elif field.get_internal_type() == "JSONField":
                    columns[field.name] = v if isinstance(v, (list, dict)) else []
                elif field.get_internal_type() == "BooleanField":
                    columns[field.name] = field.default if v is None else bool(v)
                else:
                    columns[field.name] = "" if v is None else str(v)
            objects.append(model(key=record_key, position=index, payload=row, **columns))
        model.objects.all().delete()
        model.objects.bulk_create(objects, batch_size=100)
    if key == PEOPLE:
        M.FacilityAssignment.objects.all().delete()
        facilities = []
        for person in value.get("employees", []):
            for i, facility in enumerate(person.get("facility_assignments") or []):
                if isinstance(facility, str):
                    facility = {"name": facility, "status": "Active"}
                if not isinstance(facility, dict):
                    continue
                facility_key = hashlib.sha256(json.dumps([person["id"], i]).encode()).hexdigest()
                facilities.append(M.FacilityAssignment(key=facility_key, position=i, payload=facility,
                    employee_id=person["id"], name=str(facility.get("name") or ""),
                    status=str(facility.get("status") or ""), reactivated_at=str(facility.get("reactivated_at") or "")))
        M.FacilityAssignment.objects.bulk_create(facilities, batch_size=100)
    # Keep a queryable copy of stock and asset history events.
    M.InventoryEvent.objects.filter(scope=key).delete()
    events = []
    for group in EVENT_SCOPE.get(key, ()):
        model = groups[group]
        for item in model.objects.all():
            for i, event in enumerate(item.payload.get("history") or []):
                if not isinstance(event, dict):
                    continue
                event_key = hashlib.sha256(json.dumps([key, group, item.key, i]).encode()).hexdigest()
                events.append(M.InventoryEvent(key=event_key, position=i, payload=event,
                    scope=key, record_key=item.key, qty=event.get("qty"),
                    **{f: str(event.get(f) or "") for f in ("event", "detail", "date", "at", "employee_id", "department", "asset_id", "other", "vendor", "notes")}))
    M.InventoryEvent.objects.bulk_create(events, batch_size=100)
    # Lookup values remain in metadata for exact round trips and are also queryable.
    M.Lookup.objects.filter(scope=key).delete()
    lookups = []
    if key == PEOPLE:
        for kind, group in (("department", "departments"), ("designation", "designations"), ("site", "sites")):
            for name in value.get(group, []):
                short = (value.get("lookupShortNames") or {}).get(kind, {}).get(name, "")
                lookups.append({"kind": kind, "name": name, "short": short})
    else:
        for kind, rows in (value.get("lookups") or {}).items():
            for row in rows:
                if isinstance(row, dict):
                    lookups.append({**row, "kind": kind})
    for i, row in enumerate(lookups):
        lookup_key = hashlib.sha256(json.dumps([key, i, row], sort_keys=True).encode()).hexdigest()
        lookups[i] = M.Lookup(key=lookup_key, position=i, payload=row, scope=key,
            kind=str(row.get("kind") or ""), name=str(row.get("name") or ""),
            short_name=str(row.get("short") or ""), category=str(row.get("category") or ""),
            asset_type=str(row.get("asset_type") or ""))
    M.Lookup.objects.bulk_create(lookups, batch_size=100)
    return metadata

@transaction.atomic
def write_document(key, value, revision):
    if key not in KEYS or (value is not None and not isinstance(value, dict)) or not isinstance(revision, int):
        raise ValueError("Invalid document.")
    M.PortalDocument.objects.get_or_create(key=key, defaults={"revision": 0})
    # Compare-and-swap prevents overwriting another browser's changes.
    updated = M.PortalDocument.objects.filter(key=key, revision=revision).update(revision=F("revision") + 1)
    if not updated:
        raise RuntimeError("Data changed in another session. Refresh before saving.")
    metadata = replace_rows(key, value if value is not None else {})
    if value is None:
        metadata = None
    M.PortalDocument.objects.filter(key=key).update(metadata=metadata)
    return revision + 1
#-------------- End of the code ------------------------------
