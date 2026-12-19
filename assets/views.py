#-------------- Start Code for Asset Master preview data -----------------
"""Provide fictional records without connecting a database."""
from django.shortcuts import render
from employees.views import SAMPLE_EMPLOYEES

# Each asset has a stable preview key and a separate display identifier.
SAMPLE_ASSETS = [
    {"key":"sample-1","asset_id":"IT-LT-0001","legacy_id":"","category":"IT Hardware","asset_type":"Laptop","make":"Dell","name":"Finance laptop","model":"Latitude 5440","purchase_site":"Pune","current_site":"Pune","serial":"","purchase_date":"2026-04-15","warranty_end":"2029-04-14","vendor":"Sample Supplier","cost":"68000","condition":"Good","status":"In Store","remarks":""},
    {"key":"sample-2","asset_id":"IT-DT-0002","legacy_id":"","category":"IT Hardware","asset_type":"Desktop","make":"HP","name":"Stores desktop","model":"ProDesk 400","purchase_site":"Mumbai","current_site":"Mumbai","serial":"DEMO-002","purchase_date":"2025-11-10","warranty_end":"2028-11-09","vendor":"Sample Supplier","cost":"42000","condition":"Needs Repair","status":"Maintenance","remarks":"Awaiting inspection"},
    {"key":"sample-3","asset_id":"OF-PR-0003","legacy_id":"","category":"Office Equipment","asset_type":"Printer","make":"Canon","name":"Office printer","model":"imageCLASS","purchase_site":"Pune","current_site":"Pune","serial":"","purchase_date":"2025-08-20","warranty_end":"","vendor":"","cost":"","condition":"Good","status":"In Store","remarks":""},
]


def asset_list(request):
    """Render the asset directory and employee choices for local preview actions."""
    return render(request, "assets/index.html", {
        "current_page": "assets",
        "asset_seed": SAMPLE_ASSETS,
        "employee_seed": SAMPLE_EMPLOYEES,
    })
#-------------- End of the code -------------------
