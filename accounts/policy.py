#-------------- Start Code for server-side role policy -----------------
from .models import Role

RANK = {role: i for i, role in enumerate(Role.values)}

def role_for(user):
    """Treat Django superusers as bootstrap Supreme Root accounts."""
    if not user.is_authenticated:
        return None
    if user.is_superuser:
        return Role.SUPREME_ROOT
    profile = getattr(user, "ams_profile", None)
    return profile.role if profile and profile.role in RANK else Role.VIEWER

def can_manage(user):
    return RANK.get(role_for(user), -1) >= RANK[Role.SUPER_ROOT]

def can_write(user):
    return RANK.get(role_for(user), -1) >= RANK[Role.STANDARD]

def assignable_roles(user):
    rank = RANK.get(role_for(user), -1)
    return [(value, label) for value, label in Role.choices if RANK[value] <= rank]

def can_edit(actor, target):
    if not can_manage(actor):
        return False
    # Protect Django staff accounts from application-only administrators.
    if (target.is_staff or target.is_superuser) and not actor.is_superuser:
        return False
    actor_role, target_role = role_for(actor), role_for(target)
    if RANK.get(target_role, 99) > RANK.get(actor_role, -1):
        return False
    # Only Supreme Root may manage Supreme Root accounts.
    if target_role == Role.SUPREME_ROOT and actor_role != Role.SUPREME_ROOT:
        return False
    return True
#-------------- End of the code ------------------------------

def can_update_document(user, key, value, previous):
    """Separate business changes from master and role configuration changes."""
    if not can_write(user):
        return False
    before, after = previous or {}, value or {}
    master_fields = {
        "ams-employee-master-v3": ("departments", "designations", "sites", "lookupShortNames"),
        "ams-asset-master-v1": ("lookups",),
        "ams-operations-preview-v1": ("lookups",),
    }.get(key, ())
    if any(before.get(f) != after.get(f) and (before.get(f) or after.get(f)) for f in master_fields):
        if RANK.get(role_for(user), -1) < RANK[Role.ADMIN]:
            return False
    if before.get("rights") != after.get("rights") and (before.get("rights") or after.get("rights")):
        if role_for(user) != Role.SUPREME_ROOT:
            return False
    return True
