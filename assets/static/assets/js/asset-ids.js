/*============== Start Code for Smart Asset IDs ==============*/
(() => {
  "use strict";
  const norm = value => String(value ?? "").trim().toLowerCase();
  const defaults = {
    asset_type: {"Laptop":"LT","Desktop":"DT","Printer":"PR","Monitor":"MN","Scanner":"SC","All-In-One Desktop":"AIO"},
    site: {"Pune":"PUN","Mumbai":"MUM"},
    department: {"Information Technology":"IT","Finance":"FIN","Operations":"OPS","Quality":"QUA","Stores":"STR","Maintenance":"MNT"}
  };
  // Prefer maintained lookup shortforms; derive a preview code for older lookup names.
  function shortFor(kind,name,lookups={},category="") {
    if(!name)return "";
    const entries=lookups[kind]||[];
    const entry=Array.isArray(entries)
      ? entries.find(x=>norm(x.name)===norm(name)&&(kind!=="asset_type"||!category||norm(x.category)===norm(category)))
      : Object.entries(entries).find(([key])=>norm(key)===norm(name));
    const code=Array.isArray(entry)?entry[1]:entry?.short;
    const fallback=Object.entries(defaults[kind]||{}).find(([key])=>norm(key)===norm(name))?.[1];
    return String(code||fallback||String(name).replace(/[^a-z0-9]/gi,"").slice(0,3)).toUpperCase();
  }
  function nextBase(typeCode,assets) {
    if(!typeCode)throw new Error("Select an Asset Type first.");
    let max=0;
    assets.forEach(a=>{
      const id=String(a.asset_id||"").toUpperCase();
      if(!id.startsWith(typeCode))return;
      const suffix=id.slice(typeCode.length);
      if(/^\d+$/.test(suffix))max=Math.max(max,Number(suffix));
    });
    let id;
    do{id=typeCode+String(++max).padStart(5,"0");}while(assets.some(a=>norm(a.asset_id)===norm(id)));
    return id;
  }
  function nextAms(typeCode,assets,now=new Date()) {
    const pad=n=>String(n).padStart(2,"0");
    const stamp=pad(now.getDate())+pad(now.getMonth()+1)+String(now.getFullYear()).slice(-2)+"-"+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
    const prefix="AMS-"+typeCode+"-"+stamp+"-";
    let max=0;
    assets.forEach(a=>{const id=String(a.ams_asset_id||"");if(id.startsWith(prefix)&&/^\d+$/.test(id.slice(prefix.length)))max=Math.max(max,Number(id.slice(prefix.length)));});
    return prefix+String(max+1).padStart(6,"0");
  }
  // Assignment suffixes are for display; the base ID remains the stable link.
  function recordDisplayId(record,person,departmentLookups={}) {
    if(!record)return "";
    const base=record.asset_id||"";
    if(record.is_legacy_id!==false)return base;
    const dept=shortFor("department",person?.department,departmentLookups)||record.department_short||"";
    return base+(record.site_short||"")+dept;
  }
  window.AmsAssetIds={shortFor,nextBase,nextAms,recordDisplayId};
})();
/*============== End of the code ==============*/
