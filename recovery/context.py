#-------------- Start Code for recovery warning -----------------
from accounts.policy import can_manage
from .vault import check_vault

def recovery_notice(request):
    if not can_manage(request.user):
        return {}
    status = check_vault()
    return {"recovery_warning": bool(status.get("missing") or status.get("conflicts") or status.get("stale")),
            "recovery_setup_needed": status["state"] != "ready"}
#-------------- End of the code ------------------------------
