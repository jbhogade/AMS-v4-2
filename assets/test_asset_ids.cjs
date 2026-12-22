//-------------- Start Code for Smart Asset ID tests -----------------
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"static/assets/js/asset-ids.js"),"utf8"),context);
const ids=context.window.AmsAssetIds;
assert.equal(ids.shortFor("asset_type","Laptop"),"LT");
assert.equal(ids.shortFor("asset_type","Tablet",{asset_type:[{name:"Tablet",short:"TB",category:"IT"}]},"IT"),"TB");
assert.equal(ids.nextBase("LT",[{asset_id:"LT00007"},{asset_id:"LT00009"}]),"LT00010");
const at=new Date(2026,11,19,11,30,0);
assert.equal(ids.nextAms("LT",[{ams_asset_id:"AMS-LT-191226-113000-000001"}],at),"AMS-LT-191226-113000-000002");
assert.equal(ids.recordDisplayId({asset_id:"LT00001",is_legacy_id:false,site_short:"PUN"},{department:"Information Technology"}),"LT00001PUNIT");
assert.equal(ids.recordDisplayId({asset_id:"OLD-123",is_legacy_id:true,site_short:"PUN"},{department:"Finance"}),"OLD-123");
// Legacy company IDs retain their exact spelling and reserve recognized sequences.
assert.equal(ids.legacySequence("LT25HOHR","LT"),25);
assert.equal(ids.legacySequence("PC101SLPD","PC"),101);
assert.equal(ids.legacySequence("PC25SLQC","PC"),25);
assert.equal(ids.legacySequence("LT25UNKNOWN","LT"),0);
assert.equal(ids.nextBase("LT",[{asset_id:"LT25HOHR",is_legacy_id:true}]),"LT00026");
assert.equal(ids.nextBase("PC",[{asset_id:"PC101SLPD",legacy_id:"PC101SLPD"}]),"PC00102");
assert.equal(ids.recordDisplayId({asset_id:"LT25HOHR",is_legacy_id:true,site_short:"SL"},{department:"Production"}),"LT25HOHR");
assert.equal(ids.shortFor("asset_type","Desktop"),"PC");
console.log("Smart Asset ID tests passed.");
//-------------- End of the code -------------------
