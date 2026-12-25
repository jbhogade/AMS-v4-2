#-------------- Start Code for persistence tests -----------------
import json
from django.contrib.auth import get_user_model
from django.test import TestCase, Client
from . import models as M
from .service import PEOPLE, ASSETS, INVENTORY, read_document
from .sample_cleanup import clean_documents

class PersistenceTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_superuser(username="tester", email="", password="Testing!Passphrase789")
        self.client.force_login(self.user)

    def save(self, key, value, revision=0):
        return self.client.post("/data/documents/", json.dumps({"key": key, "value": value, "revision": revision}), content_type="application/json")

    def test_round_trip_and_queryable_fields(self):
        people = {"employees": [{"id": "E1", "name": "Test Person", "status": "Active",
                    "facility_assignments": [{"name": "Email", "status": "Active"}]}],
                  "assetRecords": [{"record_id": "R1", "employee_id": "E1", "asset_id": "A1"}],
                  "exitReports": {}, "departments": ["IT"]}
        self.assertEqual(self.save(PEOPLE, people).status_code, 200)
        self.assertEqual(read_document(PEOPLE)["value"], people)
        self.assertEqual(M.Employee.objects.get(pk="E1").name, "Test Person")
        self.assertEqual(M.FacilityAssignment.objects.get(employee_id="E1").name, "Email")
        self.assertEqual(M.Assignment.objects.get(pk="R1").asset_id, "A1")

    def test_asset_and_stock_history(self):
        self.assertEqual(self.save(ASSETS, {"assets": [{"asset_id": "A1", "name": "Laptop", "history": [{"event": "Created"}]}]}).status_code, 200)
        self.assertEqual(self.save(INVENTORY, {"consumables": [{"id": "C1", "name": "Paper", "qty": 3, "reorder": 2}], "parts": [], "accessories": [], "mobiles": [], "sims": []}).status_code, 200)
        self.assertEqual(M.Consumable.objects.get(pk="C1").qty, 3)
        self.assertEqual(M.InventoryEvent.objects.get(record_key="A1").event, "Created")

    def test_conflict_and_invalid_input_do_not_overwrite(self):
        data = {"assets": [{"asset_id": "A1", "name": "Original"}]}
        self.assertEqual(self.save(ASSETS, data).status_code, 200)
        self.assertEqual(self.save(ASSETS, {"assets": []}, 0).status_code, 409)
        self.assertEqual(self.save(ASSETS, {"assets": [{"asset_id": "A1"}, {"asset_id": "a1"}]}, 1).status_code, 400)
        self.assertEqual(read_document(ASSETS)["value"], data)
        self.assertEqual(read_document(ASSETS)["revision"], 1)

    def test_authentication_and_csrf(self):
        self.assertEqual(Client().get("/").status_code, 302)
        secured = Client(enforce_csrf_checks=True)
        secured.force_login(self.user)
        self.assertEqual(secured.post("/data/documents/", "{}", content_type="application/json").status_code, 403)

    def test_browser_import_cannot_overwrite_existing_data(self):
        self.save(ASSETS, {"assets": []})
        response = self.client.post("/data/import-browser/", json.dumps({"documents": {ASSETS: {"assets": []}}}), content_type="application/json")
        self.assertEqual(response.status_code, 409)

    def test_custom_records_are_preserved_on_browser_import(self):
        data = {PEOPLE: {"employees": [{"id": "REAL-1", "name": "Real Person"}], "assetRecords": [], "exitReports": {}}}
        self.assertEqual(clean_documents(data), data)
#-------------- End of the code ------------------------------
