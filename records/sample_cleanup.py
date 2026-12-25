#-------------- Start Code for safe sample filtering -----------------
"""Remove only exact known sample records during an explicit browser import."""
import hashlib
import json
from pathlib import Path
from .service import PEOPLE, ASSETS, INVENTORY

FINGERPRINTS = json.loads(Path(__file__).with_name("sample_fingerprints.json").read_text(encoding="utf-8"))

def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()

def person_projection(p):
    return {"id": p.get("id", p.get("emp_id", "")), "name": p.get("name", ""),
            "department": p.get("department", ""), "designation": p.get("designation", ""),
            "site": p.get("site", ""), "manager_name": p.get("manager_name", p.get("manager", p.get("reportsTo", ""))),
            "manager_id": p.get("manager_id", p.get("managerId", "")), "contact": p.get("contact", ""),
            "email": p.get("email", ""), "status": p.get("status") or "Active",
            "facility_assignments": p.get("facility_assignments") or []}

def clean_documents(incoming):
    docs = json.loads(json.dumps(incoming))
    people = docs.get(PEOPLE) or {}
    if not isinstance(people, dict):
        raise ValueError("Invalid employee collection.")
    reports = people.get("exitReports") or {}
    assignments = people.get("assetRecords") or []
    # Preserve all assignments, including older samples that may have been edited.
    employees = people.get("employees") or []
    candidates = set()
    for i, person in enumerate(employees):
        if not isinstance(person, dict):
            continue
        allowed = set(person_projection(person)) | {"emp_id", "manager", "reportsTo", "managerId", "ams_id", "exit_date", "exit_reason", "exit_record"}
        if set(person) <= allowed and digest(person_projection(person)) in FINGERPRINTS["employees"] and person.get("id") not in reports:
            candidates.add(i)
    referenced = {str(a.get(f) or "").casefold() for a in assignments if isinstance(a, dict)
                  for f in ("employee_id", "actual_user_id", "exit_employee_id")}
    # Keep managers referenced by any retained employee, including transitive links.
    while True:
        refs = set(referenced)
        for i, p in enumerate(employees):
            if i not in candidates:
                refs.update(str(p.get(f) or "").casefold() for f in ("manager_id", "manager_name", "manager"))
        keep = {i for i in candidates if str(employees[i].get("id") or "").casefold() in refs
                or str(employees[i].get("name") or "").casefold() in refs}
        if not keep:
            break
        candidates -= keep
    if "employees" in people:
        people["employees"] = [p for i, p in enumerate(employees) if i not in candidates]
    # Remove unused, unchanged sample suggestions, preserving maintained short codes.
    for group, field, kind in (("departments", "department", "department"),
                               ("designations", "designation", "designation"), ("sites", "site", "site")):
        if group not in people:
            continue
        used = {str(p.get(field) or "").casefold() for p in people.get("employees", [])}
        short_names = (people.get("lookupShortNames") or {}).get(kind, {})
        people[group] = [name for name in people[group] if digest(name) not in FINGERPRINTS["lookups"][group]
                         or str(name).casefold() in used or name in short_names]
    asset_refs = {str(a.get("asset_id") or "").casefold() for a in assignments if isinstance(a, dict)}
    assets = docs.get(ASSETS) or {}
    if "assets" in assets:
        assets["assets"] = [a for a in assets["assets"] if
            digest({"history": [], **a}) not in FINGERPRINTS["assets"] or str(a.get("asset_id") or "").casefold() in asset_refs]
    ops = docs.get(INVENTORY) or {}
    linked = {str(r.get("linked_mobile_id") or "").casefold() for r in ops.get("sims", []) if isinstance(r, dict)}
    for group in ("consumables", "parts", "accessories", "mobiles", "sims"):
        if group in ops:
            ops[group] = [r for r in ops[group] if digest({"history": [], **r}) not in FINGERPRINTS[group]
                          or str(r.get("id") or "").casefold() in (asset_refs | linked)]
    return docs
#-------------- End of the code ------------------------------
