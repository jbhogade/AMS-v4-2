#-------------- Start Code for root-only recovery status -----------------
from django.http import HttpResponseForbidden
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods
from accounts.models import SecurityEvent
from accounts.policy import can_manage
from .models import SqlBackupRun
from .sql_backup import BackupError, available, run_backup
from .vault import check_vault

@require_http_methods(["GET"])
def recovery_status(request):
    if not can_manage(request.user):
        return HttpResponseForbidden()
    return render(request, "recovery/status.html", {"current_page": "recovery", "status": check_vault()})

@require_http_methods(["GET", "POST"])
def sql_backups(request):
    if not can_manage(request.user):
        return HttpResponseForbidden()
    error = ""
    if request.method == "POST":
        try:
            run = run_backup(request.user.username)
            SecurityEvent.objects.create(actor=request.user.username, target=run.filename, action="sql_backup")
            return redirect("sql_backups")
        except BackupError as exc:
            error = str(exc)
    return render(request, "recovery/sql.html", {"current_page": "sql_backups", "runs": SqlBackupRun.objects.all()[:50],
                  "available": available(), "error": error})
#-------------- End of the code ------------------------------
