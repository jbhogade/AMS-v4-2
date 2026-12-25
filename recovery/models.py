#-------------- Start Code for SQL backup history -----------------
from django.db import models

class SqlBackupRun(models.Model):
    """Record backup attempts without storing database credentials."""
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    actor = models.CharField(max_length=150)
    filename = models.CharField(max_length=200)
    status = models.CharField(max_length=20, default="Started")
    class Meta:
        ordering = ["-started_at"]
#-------------- End of the code ------------------------------
