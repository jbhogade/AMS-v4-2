/*============== Start Code for Smart Asset IDs ==============*/
(() => {
  "use strict";
  const norm = value => String(value ?? "").trim().toLowerCase();
  const defaults = {
    asset_type: {"Laptop":"LT","Desktop":"PC","Desktop PC":"PC","Printer":"PR","Monitor":"MN","Scanner":"SC","All-In-One Desktop":"AIO"},
    site: {"Pune":"PUN","Mumbai":"MUM","Mumbai HO":"HO","Solapur":"SL"},
    department: {"Information Technology":"IT","Finance":"FIN","Operations":"OPS","Quality":"QUA","Quality Control":"QC","Production":"PD","Human Resources":"HR","Stores":"STR","Maintenance":"MNT"}
  };
  // Prefer maintained lookup shortforms; derive a preview code for older lookup names.
  function shortFor(kind,name,lookups={},category="") {
    if(!name)return "";
    const entries=lookups[kind]||[];
    const entry=Array.isArray(entries)
      ? entries.find(x=>norm(x.name)===norm(name)&&(kind!=="asset_type"||!category||norm(x.category)===norm(category)))
      : Object.entries(entries).find(([key])=>norm(key)===norm(name));
    const code=Array.isArray(entry)?entry[1]:entry?.short||entry?.shortform;
    const fallback=Object.entries(defaults[kind]||{}).find(([key])=>norm(key)===norm(name))?.[1];
    return String(code||fallback||String(name).replace(/[^a-z0-9]/gi,"").slice(0,3)).toUpperCase();
  }
  // Recognize a legacy type + number + known site/department codes without changing it.
  function legacySequence(id,typeCode,lookups={}) {
    const text=String(id||"").toUpperCase(),prefix=String(typeCode||"").toUpperCase();
    if(!prefix||!text.startsWith(prefix))return 0;
    const codes=kind=>[...new Set([
      ...Object.values(defaults[kind]||{}),
      ...(Array.isArray(lookups[kind])?lookups[kind].map(x=>x.short||x.shortform):Object.values(lookups[kind]||{}))
    ].filter(Boolean).map(x=>String(x).toUpperCase()))];
    const tail=text.slice(prefix.length);
    for(const site of codes("site"))for(const dept of codes("department")){
      const suffix=site+dept;
      if(!tail.endsWith(suffix))continue;
      const number=tail.slice(0,-suffix.length);
      if(/^\d+$/.test(number)&&Number.isSafeInteger(Number(number)))return Number(number);
    }
    return 0;
  }
  function nextBase(typeCode,assets,lookups={}) {
    if(!typeCode)throw new Error("Select an Asset Type first.");
    let max=0;
    assets.forEach(a=>{
      const id=String(a.asset_id||"").toUpperCase();
      if(!id.startsWith(typeCode))return;
      const suffix=id.slice(typeCode.length);
      if(/^\d+$/.test(suffix)&&Number.isSafeInteger(Number(suffix)))max=Math.max(max,Number(suffix));
      else if(a.is_legacy_id||a.legacy_id)max=Math.max(max,legacySequence(id,typeCode,lookups));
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
  window.AmsAssetIds={shortFor,nextBase,nextAms,recordDisplayId,legacySequence};
})();
/*============== End of the code ==============*/
