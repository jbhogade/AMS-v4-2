#-------------- Start Code for Employees preview view -----------------
"""Render employee workflows using fictional browser-preview data only."""
from django.shortcuts import render

SAMPLE_EMPLOYEES = [
 {"id":"EMP-0001","ams_id":"EMP-IT-000001","name":"Aarav Mehta","department":"Information Technology","site":"Pune","designation":"Systems Analyst","contact":"+91 90000 00001","email":"aarav.mehta@example.com","manager_id":"EMP-0002","manager":"Neha Kulkarni","status":"Active"},
 {"id":"EMP-0002","ams_id":"EMP-IT-000002","name":"Neha Kulkarni","department":"Information Technology","site":"Pune","designation":"IT Manager","contact":"+91 90000 00002","email":"neha.kulkarni@example.com","manager_id":"","manager":"","status":"Active"},
 {"id":"EMP-0003","ams_id":"EMP-FIN-000001","name":"Ishita Rao","department":"Finance","site":"Mumbai","designation":"Accounts Executive","contact":"+91 90000 00003","email":"ishita.rao@example.com","manager_id":"EMP-0004","manager":"Rohan Desai","status":"Active"},
 {"id":"EMP-0004","ams_id":"EMP-FIN-000002","name":"Rohan Desai","department":"Finance","site":"Mumbai","designation":"Finance Lead","contact":"+91 90000 00004","email":"rohan.desai@example.com","manager_id":"","manager":"","status":"Active"},
 {"id":"EMP-0005","ams_id":"EMP-OPS-000001","name":"Mira Joshi","department":"Operations","site":"Pune","designation":"Operations Coordinator","contact":"+91 90000 00005","email":"mira.joshi@example.com","manager_id":"EMP-0006","manager":"Dev Shah","status":"Active"},
 {"id":"EMP-0006","ams_id":"EMP-OPS-000002","name":"Dev Shah","department":"Operations","site":"Pune","designation":"Operations Manager","contact":"+91 90000 00006","email":"dev.shah@example.com","manager_id":"","manager":"","status":"Active"},
 {"id":"EMP-0007","ams_id":"EMP-QUA-000001","name":"Tara Nair","department":"Quality","site":"Mumbai","designation":"Quality Engineer","contact":"+91 90000 00007","email":"tara.nair@example.com","manager_id":"EMP-0004","manager":"Rohan Desai","status":"Active"},
 {"id":"EMP-0008","ams_id":"EMP-STR-000001","name":"Kabir Patel","department":"Stores","site":"Pune","designation":"Store Associate","contact":"+91 90000 00008","email":"kabir.patel@example.com","manager_id":"EMP-0006","manager":"Dev Shah","status":"Exited","exit_date":"2026-10-14","exit_reason":"Role transition","exit_record":{"date":"2026-10-14","reason":"Role transition","remarks":"Returned assigned equipment and access card.","holdings":[{"asset_id":"AST-EXIT-0008","kind":"Asset","model":"Former assigned laptop","disposition":"Returned to store","target":"","accessories":[{"name":"Charger","received":True}]}],"facilities":[{"label":"Email Login","status":"Revocation requested"},{"label":"ERP Login","status":"Revocation requested"},{"label":"VPN Access","status":"Revocation requested"},{"label":"Building Access Card","status":"Revocation requested"},{"label":"Phone / Extension","status":"N/A"},{"label":"Shared Drive / Mail Group","status":"Revocation requested"}] }},
]
# Demo inventory supports asset assignment and employee handover previews.
SAMPLE_ASSETS = [
 {"id":"AST-1001","kind":"Asset","type":"Laptop","model":"Dell Latitude 5440","assigned_to":"EMP-0001","assigned_to_subordinate":"","status":"Assigned","site":"Pune","accessories":["Charger","Laptop bag"],"history":[]},
 {"id":"AST-1002","kind":"Asset","type":"Monitor","model":"Dell P2422H","assigned_to":"EMP-0001","assigned_to_subordinate":"","status":"Assigned","site":"Pune","accessories":["Display cable"],"history":[]},
 {"id":"AST-1003","kind":"Asset","type":"Asset","model":"Lenovo ThinkPad E14","assigned_to":"EMP-0002","assigned_to_subordinate":"","status":"Assigned","site":"Pune","accessories":["Charger"],"history":[]},
 {"id":"AST-1004","kind":"Asset","type":"Asset","model":"HP ProDesk 400","assigned_to":"EMP-0003","assigned_to_subordinate":"","status":"Assigned","site":"Mumbai","accessories":["Keyboard","Mouse"],"history":[]},
 {"id":"AST-1005","kind":"Asset","type":"Asset","model":"Dell Latitude 5430","assigned_to":"EMP-0004","assigned_to_subordinate":"","status":"Assigned","site":"Mumbai","accessories":["Charger","Laptop bag"],"history":[]},
 {"id":"AST-1006","kind":"Asset","type":"Asset","model":"HP LaserJet Pro","assigned_to":"EMP-0004","assigned_to_subordinate":"EMP-0003","status":"Assigned","site":"Mumbai","accessories":["Power cable"],"history":[]},
 {"id":"AST-1007","kind":"Mobile","type":"Mobile phone","model":"Samsung Galaxy A55","assigned_to":"EMP-0005","assigned_to_subordinate":"","status":"Assigned","site":"Pune","accessories":["Charger","Case"],"history":[]},
 {"id":"AST-1008","kind":"Asset","type":"Asset","model":"HP EliteBook 840","assigned_to":"EMP-0006","assigned_to_subordinate":"","status":"Assigned","site":"Pune","accessories":["Charger"],"history":[]},
 {"id":"AST-1009","kind":"Asset","type":"Asset","model":"Zebra DS2208","assigned_to":"EMP-0007","assigned_to_subordinate":"","status":"Assigned","site":"Mumbai","accessories":["USB cable"],"history":[]},
 {"id":"AST-1010","kind":"Asset","type":"Asset","model":"Lenovo V15","assigned_to":"","assigned_to_subordinate":"","status":"In Store","site":"Pune","accessories":["Charger"],"history":[]},
 {"id":"AST-1011","kind":"Asset","type":"Asset","model":"Acer V247Y","assigned_to":"","assigned_to_subordinate":"","status":"In Store","site":"Mumbai","accessories":["Display cable"],"history":[]},
 {"id":"AST-1012","kind":"Mobile","type":"Mobile phone","model":"Motorola Edge 50","assigned_to":"","assigned_to_subordinate":"","status":"In Store","site":"Pune","accessories":["Charger","Case"],"history":[]},
 {"id":"SIM-0201","kind":"SIM Card","type":"SIM Card","model":"Airtel corporate plan","assigned_to":"","assigned_to_subordinate":"","status":"In Store","site":"Pune","accessories":[],"history":[]},
]
FACILITIES = [{"key":k,"label":v} for k,v in [("email","Email Login"),("erp","ERP Login"),("vpn","VPN Access"),("card","Building Access Card"),("phone","Phone / Extension"),("share","Shared Drive / Mail Group")]]
DEPARTMENTS = [{"name":n,"short":s} for n,s in [("Information Technology","IT"),("Finance","FIN"),("Operations","OPS"),("Quality","QUA"),("Stores","STR"),("Maintenance","MNT")]]
DESIGNATIONS = ["Systems Analyst","IT Manager","Accounts Executive","Finance Lead","Operations Coordinator","Operations Manager","Quality Engineer","Store Associate","Maintenance Technician"]

def employee_list(request):
    """Pass seed records to the template; browser changes stay in localStorage."""
    data = {"employees":SAMPLE_EMPLOYEES,"assets":SAMPLE_ASSETS,"exit_records":[],"facilities":FACILITIES,"departments":DEPARTMENTS,"designations":DESIGNATIONS}
    return render(request,"employees/index.html",{"initial_data":data,"current_page":"employees","sites":["Pune","Mumbai"],"employee_count":len(SAMPLE_EMPLOYEES),"active_count":sum(e["status"]=="Active" for e in SAMPLE_EMPLOYEES),"exited_count":sum(e["status"]=="Exited" for e in SAMPLE_EMPLOYEES),"asset_count":sum(1 for a in SAMPLE_ASSETS if a["assigned_to"])})
#-------------- End of the code ------------------------------



