#-------------- Start Code for sample report data -----------------
"""Render the dashboard entirely from in-memory sample data."""
from django.shortcuts import render

def dashboard(request):
    """Return illustrative inventory metrics without database queries."""
    inventory = [
        {"name":"Dell Latitude 5440","tag":"IT-0248","category":"Asset","location":"Finance · Floor 2","status":"In use"},
        {"name":"Safety gloves · L","tag":"CON-0112","category":"Consumable","location":"Stores · A-04","status":"Low stock"},
        {"name":"Hydraulic filter HF-90","tag":"SPR-0087","category":"Spare part","location":"Stores · B-11","status":"In stock"},
        {"name":"USB-C docking station","tag":"ACC-0034","category":"Accessory","location":"IT · Floor 1","status":"In use"},
        {"name":"Barcode scanner","tag":"EQP-0019","category":"Equipment","location":"Dispatch · Bay 3","status":"Maintenance"},
    ]
    context = {
        "metrics":[("Tracked items","1,284","+ 6.2%"),("In use","846","65.9% of total"),("Low stock","12","Needs attention"),("Service due","08","Next 30 days")],
        "inventory":inventory,
        "categories":[("Assets",528,74,"violet"),("Consumables",346,51,"cyan"),("Spare parts",271,40,"blue"),("Equipment & accessories",139,21,"amber")],
        "current_page":"dashboard",
        "activity":[("Laptop assigned","Dell Latitude 5440 · IT-0248","Today, 10:42 AM","AR"),("Stock threshold reached","Safety gloves · L · CON-0112","Today, 9:15 AM","ST"),("Maintenance completed","Barcode scanner · EQP-0019","Yesterday, 4:30 PM","JM")],
    }
    return render(request,"dashboard/index.html",context)
#-------------- End of the code ------------------------------
