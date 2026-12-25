#-------------- Start Code for persistent AMS records -----------------
from django.db import models

class StoredRecord(models.Model):
    """Common identity and lossless source fields for portal records."""
    key = models.CharField(max_length=200, primary_key=True)
    position = models.PositiveIntegerField(default=0)
    payload = models.JSONField(default=dict)

    class Meta:
        abstract = True

class PortalDocument(models.Model):
    """Track metadata and revisions for each editable portal collection."""
    key = models.CharField(max_length=80, primary_key=True)
    revision = models.PositiveBigIntegerField(default=0)
    metadata = models.JSONField(null=True, default=None)

class Employee(StoredRecord):
    """Queryable Employee fields; payload retains additional workflow details."""
    name = models.TextField(blank=True, default="")
    department = models.TextField(blank=True, default="")
    designation = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    manager_name = models.TextField(blank=True, default="")
    manager_id = models.TextField(blank=True, default="")
    contact = models.TextField(blank=True, default="")
    email = models.TextField(blank=True, default="")
    status = models.TextField(blank=True, default="")
    ams_id = models.TextField(blank=True, default="")

class Asset(StoredRecord):
    """Queryable Asset fields; payload retains additional workflow details."""
    asset_id = models.TextField(blank=True, default="")
    legacy_id = models.TextField(blank=True, default="")
    category = models.TextField(blank=True, default="")
    asset_type = models.TextField(blank=True, default="")
    make = models.TextField(blank=True, default="")
    name = models.TextField(blank=True, default="")
    model = models.TextField(blank=True, default="")
    model_number = models.TextField(blank=True, default="")
    product_number = models.TextField(blank=True, default="")
    serial = models.TextField(blank=True, default="")
    purchase_site = models.TextField(blank=True, default="")
    purchase_date = models.TextField(blank=True, default="")
    warranty_end = models.TextField(blank=True, default="")
    vendor = models.TextField(blank=True, default="")
    cost = models.TextField(blank=True, default="")
    invoice = models.TextField(blank=True, default="")
    current_site = models.TextField(blank=True, default="")
    status = models.TextField(blank=True, default="")
    condition = models.TextField(blank=True, default="")
    remarks = models.TextField(blank=True, default="")
    ams_asset_id = models.TextField(blank=True, default="")
    is_legacy_id = models.BooleanField(default=True)
    key_reference = models.TextField(blank=True, default="")


class Assignment(StoredRecord):
    """Queryable Assignment fields; payload retains additional workflow details."""
    record_id = models.TextField(blank=True, default="")
    employee_id = models.TextField(blank=True, default="")
    employee_name = models.TextField(blank=True, default="")
    asset_id = models.TextField(blank=True, default="")
    asset_name = models.TextField(blank=True, default="")
    kind = models.TextField(blank=True, default="")
    category = models.TextField(blank=True, default="")
    issue_date = models.TextField(blank=True, default="")
    assigned_at = models.TextField(blank=True, default="")
    returned_at = models.TextField(blank=True, default="")
    assignment_status = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    condition = models.TextField(blank=True, default="")
    actual_user_id = models.TextField(blank=True, default="")
    actual_user_text = models.TextField(blank=True, default="")
    exit_employee_id = models.TextField(blank=True, default="")
    replacement_reason = models.TextField(blank=True, default="")
    replacement_note = models.TextField(blank=True, default="")
    ams_asset_id = models.TextField(blank=True, default="")
    site_short = models.TextField(blank=True, default="")
    notes = models.TextField(blank=True, default="")
    exit_disposition = models.TextField(blank=True, default="")
    exit_recipient_id = models.TextField(blank=True, default="")
    exit_recipient_name = models.TextField(blank=True, default="")
    replacement_reason = models.TextField(blank=True, default="")
    replacement_note = models.TextField(blank=True, default="")
    accessory_ids = models.JSONField(default=list, blank=True)
    accessory_names = models.JSONField(default=list, blank=True)


class Consumable(StoredRecord):
    """Queryable Consumable fields; payload retains additional workflow details."""
    name = models.TextField(blank=True, default="")
    category = models.TextField(blank=True, default="")
    unit = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    vendor = models.TextField(blank=True, default="")
    notes = models.TextField(blank=True, default="")
    qty = models.BigIntegerField(null=True, blank=True)
    reorder = models.BigIntegerField(null=True, blank=True)

class SparePart(StoredRecord):
    """Queryable SparePart fields; payload retains additional workflow details."""
    name = models.TextField(blank=True, default="")
    asset_type = models.TextField(blank=True, default="")
    unit = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    vendor = models.TextField(blank=True, default="")
    notes = models.TextField(blank=True, default="")
    qty = models.BigIntegerField(null=True, blank=True)
    reorder = models.BigIntegerField(null=True, blank=True)

class Accessory(StoredRecord):
    """Queryable Accessory fields; payload retains additional workflow details."""
    name = models.TextField(blank=True, default="")
    category = models.TextField(blank=True, default="")
    asset_type = models.TextField(blank=True, default="")
    required = models.BooleanField(default=False)
    notes = models.TextField(blank=True, default="")

class Mobile(StoredRecord):
    """Queryable Mobile fields; payload retains additional workflow details."""
    make = models.TextField(blank=True, default="")
    model = models.TextField(blank=True, default="")
    model_number = models.TextField(blank=True, default="")
    product_number = models.TextField(blank=True, default="")
    serial = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    condition = models.TextField(blank=True, default="")
    status = models.TextField(blank=True, default="")
    sim_id = models.TextField(blank=True, default="")
    replacement_reason = models.TextField(blank=True, default="")
    replacement_note = models.TextField(blank=True, default="")
    no_old_record = models.BooleanField(default=False)


class SimCard(StoredRecord):
    """Queryable SimCard fields; payload retains additional workflow details."""
    number = models.TextField(blank=True, default="")
    operator = models.TextField(blank=True, default="")
    plan = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    status = models.TextField(blank=True, default="")
    linked_mobile_id = models.TextField(blank=True, default="")

class ExitReport(StoredRecord):
    """Queryable ExitReport fields; payload retains additional workflow details."""
    employee_id = models.TextField(blank=True, default="")
    employee_name = models.TextField(blank=True, default="")
    department = models.TextField(blank=True, default="")
    designation = models.TextField(blank=True, default="")
    site = models.TextField(blank=True, default="")
    exit_date = models.TextField(blank=True, default="")
    reason = models.TextField(blank=True, default="")
    remarks = models.TextField(blank=True, default="")
    manager_id = models.TextField(blank=True, default="")
    manager_name = models.TextField(blank=True, default="")
    handover_at = models.TextField(blank=True, default="")
    assets = models.JSONField(default=list, blank=True)
    own_assets = models.JSONField(default=list, blank=True)
    team_assets = models.JSONField(default=list, blank=True)
    facilities_returned = models.JSONField(default=list, blank=True)
    facilities_to_disable = models.JSONField(default=list, blank=True)
    facilities_not_applicable = models.JSONField(default=list, blank=True)
    assignment_categories_not_applicable = models.JSONField(default=list, blank=True)
    prior_exit_snapshots = models.JSONField(default=list, blank=True)
    reactivation_history = models.JSONField(default=list, blank=True)


class Lookup(StoredRecord):
    """Queryable Lookup fields; payload retains additional workflow details."""
    scope = models.TextField(blank=True, default="")
    kind = models.TextField(blank=True, default="")
    name = models.TextField(blank=True, default="")
    short_name = models.TextField(blank=True, default="")
    category = models.TextField(blank=True, default="")
    asset_type = models.TextField(blank=True, default="")

class InventoryEvent(StoredRecord):
    """Queryable InventoryEvent fields; payload retains additional workflow details."""
    scope = models.TextField(blank=True, default="")
    record_key = models.TextField(blank=True, default="")
    event = models.TextField(blank=True, default="")
    detail = models.TextField(blank=True, default="")
    date = models.TextField(blank=True, default="")
    at = models.TextField(blank=True, default="")

    employee_id = models.TextField(blank=True, default="")
    department = models.TextField(blank=True, default="")
    asset_id = models.TextField(blank=True, default="")
    other = models.TextField(blank=True, default="")
    vendor = models.TextField(blank=True, default="")
    notes = models.TextField(blank=True, default="")
    qty = models.BigIntegerField(null=True, blank=True)

class FacilityAssignment(StoredRecord):
    """Current employee facilities and access, mirrored from employee records."""
    employee_id = models.TextField(blank=True, default="")
    name = models.TextField(blank=True, default="")
    status = models.TextField(blank=True, default="")
    reactivated_at = models.TextField(blank=True, default="")

#-------------- End of the code ------------------------------
