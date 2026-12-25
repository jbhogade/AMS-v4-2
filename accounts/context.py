#-------------- Start Code for account navigation -----------------
from .policy import role_for, can_manage, can_write
from .models import Role

def account_context(request):
    user = request.user
    role = role_for(user)
    return {"dev_open": getattr(user, "is_dev_preview", False), "portal_role": dict(Role.choices).get(role, ""), "can_manage_accounts": can_manage(user),
            "portal_can_write": can_write(user)}
#-------------- End of the code ------------------------------
