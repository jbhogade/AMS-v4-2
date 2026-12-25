#-------------- Start Code for Employees preview view -----------------
"""Render employee workflows using fictional browser-preview data only."""
from django.shortcuts import render

SAMPLE_EMPLOYEES = []
# Demo inventory supports asset assignment and employee handover previews.
SAMPLE_ASSETS = []
FACILITIES = [{"key":k,"label":v} for k,v in [("email","Email Login"),("erp","ERP Login"),("vpn","VPN Access"),("card","Building Access Card"),("phone","Phone / Extension"),("share","Shared Drive / Mail Group")]]
DEPARTMENTS = []
DESIGNATIONS = []

def employee_list(request):
    """Pass seed records to the template; browser changes stay in localStorage."""
    data = {"employees":SAMPLE_EMPLOYEES,"assets":SAMPLE_ASSETS,"exit_records":[],"facilities":FACILITIES,"departments":DEPARTMENTS,"designations":DESIGNATIONS}
    return render(request,"employees/index.html",{"initial_data":data,"current_page":"employees","sites":[],"employee_count":len(SAMPLE_EMPLOYEES),"active_count":sum(e["status"]=="Active" for e in SAMPLE_EMPLOYEES),"exited_count":sum(e["status"]=="Exited" for e in SAMPLE_EMPLOYEES),"asset_count":sum(1 for a in SAMPLE_ASSETS if a["assigned_to"])})
#-------------- End of the code ------------------------------



