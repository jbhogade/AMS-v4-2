/*============== Start Code for Asset Master browser preview ==============*/
(() => {
  "use strict";
  const MASTER_KEY = "ams-asset-master-v1";
  const PEOPLE_KEY = "ams-employee-master-v3";
  const $ = selector => document.querySelector(selector);
  const seed = JSON.parse($("#asset-seed").textContent);
  const peopleSeed = JSON.parse($("#asset-employee-seed").textContent);
  const form = $("#asset-form"), editor = $("#asset-dialog");
  const fields = ["asset_id","legacy_id","category","asset_type","make","name","model","model_number","product_number","serial","purchase_site","purchase_date","warranty_end","vendor","cost","invoice","current_site","status","condition","remarks"];
  const required = ["category","asset_type","make","name","purchase_site","current_site"];
  const labels = ["Asset ID","Legacy Asset ID","Category","Asset Type","Make","Asset Name","Model","Model Number","Product Number","Serial Number","Purchase Site","Purchase Date","Warranty End Date","Vendor","Purchase Cost","Invoice Number","Current Site","Status","Condition","Remarks"];
  const lookupLabels = {category:"Category",asset_type:"Asset Type",make:"Make",site:"Site / Location",vendor:"Vendor"};
  const statuses = ["In Store","Maintenance","Retired","Scrapped"];
  const conditions = ["Good","New","Needs Repair","Damaged"];
  const norm = value => String(value ?? "").trim().toLowerCase();
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const uid = () => window.crypto?.randomUUID?.() || "asset-" + Date.now() + "-" + Math.random().toString(36).slice(2);
  const dateToday = () => {const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
  const read = key => {const raw=localStorage.getItem(key);return raw ? JSON.parse(raw) : null;};
  let master, people, masterRaw, peopleRaw, editingKey="", lookupKind="", lookupTarget="", action="", actionKey="";
  function reload() {
    masterRaw=localStorage.getItem(MASTER_KEY);peopleRaw=localStorage.getItem(PEOPLE_KEY);
    master=read(MASTER_KEY) || {assets:seed.map(a=>({...a,history:[]})),lookups:{}};
    people=read(PEOPLE_KEY) || {employees:peopleSeed,assetRecords:[],exitReports:{}};
    if(!Array.isArray(master.assets)||!Array.isArray(people.employees))throw new Error("Saved preview data could not be read.");
    master.lookups ||= {};people.assetRecords ||= [];
  }
  function commit(withPeople=false) {
    if(localStorage.getItem(MASTER_KEY)!==masterRaw || localStorage.getItem(PEOPLE_KEY)!==peopleRaw)
      throw new Error("Preview data changed in another tab. Close this form and refresh before trying again.");
    const next=JSON.stringify(master), nextPeople=JSON.stringify(people);
    try {
      if(withPeople)localStorage.setItem(PEOPLE_KEY,nextPeople);
      localStorage.setItem(MASTER_KEY,next);
    } catch(error) {
      if(withPeople){if(peopleRaw===null)localStorage.removeItem(PEOPLE_KEY);else localStorage.setItem(PEOPLE_KEY,peopleRaw);}
      throw error;
    }
    reload();render();
  }
  function activeAssignment(asset) {
    const matches=people.assetRecords.filter(r=>norm(r.asset_id)===norm(asset.asset_id)&&norm(r.assignment_status||"Assigned")!=="returned");
    if(matches.length>1)throw new Error("Multiple active assignments exist for " + asset.asset_id + ". Review the Employee records first.");
    return matches[0] || null;
  }
  function statusOf(asset) {return activeAssignment(asset) ? "Assigned" : asset.status || "In Store";}
  function assetDisplayId(asset,assignment=activeAssignment(asset)) {
    if(!assignment||asset.is_legacy_id!==false)return asset.asset_id;
    const record={...assignment,asset_id:asset.asset_id,is_legacy_id:false,
      site_short:assignment.site_short||AmsAssetIds.shortFor("site",asset.current_site,master.lookups)};
    return AmsAssetIds.recordDisplayId(record,owner(assignment),people.lookupShortNames||{});
  }
  function owner(record) {return people.employees.find(p=>norm(p.id)===norm(record?.employee_id));}
  function addHistory(asset,event,details={}) {
    (asset.history ||= []).push({event,at:new Date().toISOString(),...details});
  }
  function message(text,error=false) {const el=$("#asset-message");el.textContent=text;el.classList.toggle("asset-error",error);}
  function showError(selector,error) {$(selector).textContent=error.message||String(error);}
  function lookupValues(kind,category,type) {
    const values=[];
    for(const a of master.assets) {
      if(kind==="category")values.push(a.category);
      if(kind==="asset_type"&&norm(a.category)===norm(category))values.push(a.asset_type);
      if(kind==="make"&&norm(a.category)===norm(category)&&norm(a.asset_type)===norm(type))values.push(a.make);
      if(kind==="site")values.push(a.purchase_site,a.current_site);
      if(kind==="vendor")values.push(a.vendor);
    }
    if(kind==="site")values.push(...people.employees.map(p=>p.site));
    for(const entry of master.lookups[kind]||[]) {
      if(kind==="asset_type"&&norm(entry.category)!==norm(category))continue;
      if(kind==="make"&&(norm(entry.category)!==norm(category)||norm(entry.asset_type)!==norm(type)))continue;
      values.push(entry.name);
    }
    return [...new Map(values.filter(Boolean).map(v=>[norm(v),v])).values()].sort((a,b)=>a.localeCompare(b));
  }
  function fillSelect(select,values,chosen="") {
    select.replaceChildren(new Option("(Select)", ""));
    values.forEach(v=>select.add(new Option(v,v)));
    if(values.some(v=>norm(v)===norm(chosen)))select.value=values.find(v=>norm(v)===norm(chosen));
  }
  function fillLookups(values={}) {
    const category=values.category ?? form.elements.category.value;
    const type=values.asset_type ?? form.elements.asset_type.value;
    for(const [field,kind] of [["category","category"],["asset_type","asset_type"],["make","make"],["purchase_site","site"],["current_site","site"],["vendor","vendor"]]) {
      fillSelect(form.elements[field],lookupValues(kind,category,type),values[field] ?? form.elements[field].value);
    }
  }
  function openEditor(asset=null) {
    editingKey=asset?.key||"";form.reset();$("#asset-form-error").textContent="";
    $("#asset-dialog-title").textContent=asset?"Edit asset":"Add asset";
    fillLookups(asset||{}); 
    fields.forEach(k=>{const input=form.elements[k];if(input.tagName!=="SELECT")input.value=asset?.[k]||"";});
    form.elements.status.value=asset?.status||"In Store";form.elements.condition.value=asset?.condition||"Good";
    form.elements.legacy_id.readOnly=Boolean(asset);
    updateIdPreview();
    const assigned=asset&&activeAssignment(asset);
    form.elements.status.disabled=Boolean(assigned);form.elements.current_site.disabled=Boolean(assigned);
    editor.showModal();
  }
  // Preview the next available base ID. The final value is allocated on save.
  function typeCode(type,category) {return AmsAssetIds.shortFor("asset_type",type,master.lookups,category);}
  function updateIdPreview() {
    const existing=master.assets.find(a=>a.key===editingKey);
    const legacy=form.elements.legacy_id.value.trim();
    const code=typeCode(form.elements.asset_type.value,form.elements.category.value);
    form.elements.asset_id.value=existing?existing.asset_id:legacy||(code?AmsAssetIds.nextBase(code,master.assets.concat(people.assetRecords),{...master.lookups,department:people.lookupShortNames?.department||master.lookups.department}):"");
  }
  form.elements.legacy_id.addEventListener("input",updateIdPreview);
  form.elements.category.addEventListener("change",()=>{fillLookups({asset_type:"",make:""});updateIdPreview();});
  form.elements.asset_type.addEventListener("change",()=>{fillLookups({make:""});updateIdPreview();});
  form.addEventListener("submit",event=>{
    event.preventDefault();$("#asset-form-error").textContent="";
    try {
      const data=Object.fromEntries(fields.map(k=>[k,String(form.elements[k].value||"").trim()]));
      if(required.some(k=>!data[k]))throw new Error("Complete all required fields.");
      const existing=master.assets.find(a=>a.key===editingKey);
      const code=typeCode(data.asset_type,data.category);
      data.asset_id=existing?existing.asset_id:(data.legacy_id||AmsAssetIds.nextBase(code,master.assets.concat(people.assetRecords),{...master.lookups,department:people.lookupShortNames?.department||master.lookups.department}));
      if(master.assets.some(a=>a.key!==editingKey&&norm(a.asset_id)===norm(data.asset_id)))throw new Error("This Asset ID already exists.");
      if(data.warranty_end&&data.purchase_date&&data.warranty_end<data.purchase_date)throw new Error("Warranty end must be on or after the purchase date.");
      if(data.cost&&(!Number.isFinite(Number(data.cost))||Number(data.cost)<0))throw new Error("Purchase cost must be a non-negative number.");
      if(existing&&(existing.history?.length||activeAssignment(existing))&&norm(existing.asset_id)!==norm(data.asset_id))throw new Error("Asset IDs with history cannot be changed.");
      if(existing&&activeAssignment(existing)){data.status=existing.status;data.current_site=existing.current_site;}
      if(existing){Object.assign(existing,data);addHistory(existing,"Edited");}
      else {const asset={...data,key:uid(),ams_asset_id:AmsAssetIds.nextAms(code,master.assets),is_legacy_id:Boolean(data.legacy_id),history:[]};addHistory(asset,"Created");master.assets.push(asset);}
      commit();editor.close();message("Asset saved.");
    } catch(error){showError("#asset-form-error",error);}
  });
  // Quick-add values remain scoped to their category and type in this preview.
  document.querySelectorAll("[data-lookup]").forEach(button=>button.addEventListener("click",()=>{
    lookupKind=button.dataset.lookup;lookupTarget=button.dataset.target||lookupKind;
    if(lookupKind==="asset_type"&&!form.elements.category.value){$("#asset-form-error").textContent="Select a category first.";return;}
    if(lookupKind==="make"&&!form.elements.asset_type.value){$("#asset-form-error").textContent="Select an asset type first.";return;}
    const lf=$("#lookup-form");lf.reset();$("#lookup-error").textContent="";
    $("#lookup-title").textContent="Add " + lookupLabels[lookupKind];
    const needsShort=["category","asset_type","site"].includes(lookupKind);
    $("#lookup-short-wrap").hidden=!needsShort;
    lf.elements.short.required=needsShort;lf.elements.short.disabled=!needsShort;
    $("#lookup-dialog").showModal();
  }));
  $("#lookup-form").addEventListener("submit",event=>{
    event.preventDefault();
    try {
      const lf=event.currentTarget,name=lf.elements.lookup_name.value.trim(),short=lf.elements.short.value.trim().toUpperCase();
      const category=form.elements.category.value,asset_type=form.elements.asset_type.value;
      if(!name)throw new Error("Enter a name.");
      const values=lookupValues(lookupKind,category,asset_type);
      if(values.some(v=>norm(v)===norm(name)))throw new Error("This name already exists.");
      (master.lookups[lookupKind] ||= []).push({name,short,category,asset_type});
      // Save lookup independently while keeping the main editor open.
      commit();fillLookups(lookupTarget==="category"?{category:name,asset_type:"",make:""}:lookupTarget==="asset_type"?{asset_type:name,make:""}:{[lookupTarget]:name});
      if(![...form.elements[lookupTarget].options].some(o=>o.value===name))form.elements[lookupTarget].add(new Option(name,name));
      form.elements[lookupTarget].value=name;
      updateIdPreview();$("#lookup-dialog").close();
    } catch(error){showError("#lookup-error",error);}
  });
  function render() {
    const rows=[...master.assets].sort((a,b)=>a.asset_id.localeCompare(b.asset_id,undefined,{numeric:true}));
    const counts=[["Total assets",rows.length],["In store",rows.filter(a=>statusOf(a)==="In Store").length],["Assigned",rows.filter(a=>statusOf(a)==="Assigned").length],["Maintenance",rows.filter(a=>statusOf(a)==="Maintenance").length]];
    $("#asset-stats").innerHTML=counts.map(([label,n])=>'<article class="glass asset-stat"><small>'+esc(label)+'</small><b>'+n+'</b></article>').join("");
    $("#asset-rows").innerHTML=rows.map(a=>{
      const assignment=activeAssignment(a), status=statusOf(a), holder=assignment?(owner(assignment)?.name||assignment.employee_name||assignment.employee_id)+(assignment.actual_user_id||assignment.actual_user_text?" · Actual: "+(people.employees.find(p=>p.id===assignment.actual_user_id)?.name||assignment.actual_user_text||assignment.actual_user_id):""):"—";
      const actions=["View","Edit"];
      if(status==="In Store")actions.push("Assign","Transfer site","Mark not working","Retire","Scrap");
      if(status==="Assigned")actions.push("Edit assignment","Return","Replace");
      if(status==="Maintenance")actions.push("Return to store","Retire","Scrap");
      return "<tr>"+[assetDisplayId(a,assignment),a.name,a.category,a.asset_type,a.make,a.model,a.model_number,a.product_number,a.serial,a.current_site,status,a.condition,holder].map(v=>"<td>"+esc(v||"—")+"</td>").join("")+
        '<td><div class="portal-menu" data-portal-menu data-menu-action="asset-row" data-row-key="'+esc(a.key)+'"><button type="button" class="portal-menu-trigger" data-menu-trigger aria-label="Actions for '+esc(a.asset_id)+'" aria-haspopup="menu" aria-expanded="false">Actions &#9662;</button><div class="portal-menu-panel" data-menu-panel role="menu" hidden>'+actions.map(v=>'<button type="button" role="menuitem" data-menu-value="'+esc(v)+'">'+esc(v)+'</button>').join("")+"</div></div></td></tr>";
    }).join("") || '<tr><td colspan="14">No assets recorded.</td></tr>';
  }
  // Receive row actions from the shared accessible menu.
  document.addEventListener("portal:select",event=>{
    if(event.detail.action!=="asset-row")return;
    actionKey=event.target.dataset.rowKey;action=event.detail.value;
    try{openAction(master.assets.find(a=>a.key===actionKey));}catch(error){message(error.message,true);}
  });
  function employeeOptions() {
    return people.employees.filter(p=>p.status==="Active").sort((a,b)=>a.name.localeCompare(b.name)).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name+" · "+p.id)+'</option>').join("");
  }
  //-------------- Start Code for assignment people and quick add -----------------
  function personName(person) {return person ? person.name+" · "+person.id : "";}
  function personPicker(name,label,selected="",allowOther=false) {
    const person=people.employees.find(p=>norm(p.id)===norm(selected));
    const caption=person?personName(person):selected==="__other__"?"Other / Not in Employee Master":"Choose "+label;
    return '<div class="asset-person-field" data-picker-field="'+esc(name)+'"><div class="asset-person-heading"><span>'+esc(label)+(name==="employee"?" *":" (optional)")+'</span><button type="button" class="asset-person-add" data-tooltip="Add an employee without leaving the assignment form." data-person-add="'+esc(name)+'" aria-label="Add employee for '+esc(label)+'">＋</button></div>'+
      '<details class="asset-person-picker"><summary data-tooltip="Open the list and search by employee name or ID.">'+esc(caption)+'</summary><input type="search" placeholder="Search name or ID" aria-label="Search '+esc(label)+'" data-person-search><div class="asset-person-options"></div></details><input type="hidden" name="'+esc(name)+'" value="'+esc(selected)+'"></div>';
  }
  function renderPeopleOptions(field) {
    const name=field.dataset.pickerField, input=field.querySelector('input[type="hidden"]'), search=field.querySelector('[data-person-search]');
    const query=norm(search.value), direct=$("#asset-action-form").elements.employee?.value||"";
    const candidates=people.employees.filter(p=>p.status==="Active"&&(name!=="actual_user"||norm(p.id)!==norm(direct)))
      .sort((a,b)=>a.name.localeCompare(b.name,undefined,{sensitivity:"base"})||a.id.localeCompare(b.id,undefined,{numeric:true}));
    const option=(value,label)=>'<button type="button" data-person-value="'+esc(value)+'" aria-pressed="'+(input.value===value)+'">'+esc(label)+'</button>';
    field.querySelector(".asset-person-options").innerHTML=(name==="actual_user"?option("","None — direct use")+option("__other__","Other / Not in Employee Master"):option("","Select employee"))+
      candidates.filter(p=>norm(personName(p)+" "+p.department).includes(query)).map(p=>option(p.id,personName(p)+" · "+(p.department||""))).join("");
  }
  function setPerson(field,value) {
    const input=field.querySelector('input[type="hidden"]'),person=people.employees.find(p=>norm(p.id)===norm(value));
    input.value=value;
    field.querySelector("summary").textContent=person?personName(person):value==="__other__"?"Other / Not in Employee Master":field.dataset.pickerField==="employee"?"Choose Direct Employee":"None — direct use";
    field.querySelector("details").open=false;
    field.querySelector("[data-person-search]").value="";
    const other=$("#actual-user-other");
    if(field.dataset.pickerField==="actual_user"&&other){other.hidden=value!=="__other__";other.querySelector("input").required=value==="__other__";}
    if(field.dataset.pickerField==="employee"){
      const actual=$('[data-picker-field="actual_user"]');
      if(actual&&norm(actual.querySelector('input[type="hidden"]').value)===norm(value))setPerson(actual,"");
    }
    renderPeopleOptions(field);
  }
  function wirePeoplePickers() {
    const box=$("#asset-action-fields");
    box.querySelectorAll("[data-picker-field]").forEach(field=>{
      const details=field.querySelector("details"),search=field.querySelector("[data-person-search]");
      renderPeopleOptions(field);
      details.addEventListener("toggle",()=>{
        if(details.open){box.querySelectorAll(".asset-person-picker").forEach(other=>{if(other!==details)other.open=false;});search.value="";renderPeopleOptions(field);search.focus();}
      });
      search.addEventListener("input",()=>renderPeopleOptions(field));
      search.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();field.querySelector(".asset-person-options button:not([data-person-value=''])")?.click();}});
      details.addEventListener("keydown",event=>{if(event.key==="Escape"){event.preventDefault();event.stopPropagation();details.open=false;details.querySelector("summary").focus();}});
      field.addEventListener("click",event=>{
        const option=event.target.closest("[data-person-value]");
        if(option){setPerson(field,option.dataset.personValue);details.querySelector("summary").focus();}
        const add=event.target.closest("[data-person-add]");
        if(add)openQuickPerson(add.dataset.personAdd);
      });
    });
  }
  function openQuickPerson(target) {
    const panel=$("#asset-quick-person");panel.hidden=false;panel.dataset.target=target;
    panel.querySelectorAll("[data-quick-field]").forEach(el=>{el.value="";el.disabled=false;});
    panel.querySelector("[data-quick-error]").textContent="";
    panel.querySelector("[data-quick-field]").focus();
  }
  function quickPersonPanel() {
    const list=(key,id)=>'<datalist id="'+id+'">'+[...new Set(people.employees.map(p=>p[key]).filter(Boolean))].sort().map(v=>'<option value="'+esc(v)+'"></option>').join("")+'</datalist>';
    return '<section class="asset-quick-person" id="asset-quick-person" hidden><h3>Add employee</h3><div class="asset-grid">'+
      '<label>Employee ID *<input disabled data-quick-field="id" maxlength="60"></label><label>Full name *<input disabled data-quick-field="name" maxlength="120"></label>'+
      '<label>Department *<input disabled data-quick-field="department" list="asset-quick-depts" maxlength="100"></label><label>Designation *<input disabled data-quick-field="designation" list="asset-quick-titles" maxlength="100"></label>'+
      '<label>Site / Location (optional)<input disabled data-quick-field="site" list="asset-quick-sites" maxlength="100"></label><label>Contact (optional)<input disabled data-quick-field="contact" maxlength="40"></label>'+
      '<label>Email (optional)<input disabled data-quick-field="email" type="email" maxlength="120"></label></div>'+
      list("department","asset-quick-depts")+list("designation","asset-quick-titles")+list("site","asset-quick-sites")+
      '<p class="asset-error" data-quick-error role="alert"></p><div class="asset-quick-buttons"><button type="button" data-quick-cancel>Cancel</button><button type="button" class="asset-primary" data-quick-save>Add employee</button></div></section>';
  }
  function wireQuickPerson() {
    const panel=$("#asset-quick-person");if(!panel)return;
    const close=()=>{panel.hidden=true;panel.querySelectorAll("[data-quick-field]").forEach(el=>{el.disabled=true;});};
    panel.querySelector("[data-quick-cancel]").addEventListener("click",close);
    panel.querySelector("[data-quick-save]").addEventListener("click",()=>{
      const error=panel.querySelector("[data-quick-error]");error.textContent="";
      try {
        const data=Object.fromEntries([...panel.querySelectorAll("[data-quick-field]")].map(el=>[el.dataset.quickField,el.value.trim()]));
        if(!data.id||!data.name||!data.department||!data.designation)throw new Error("Enter Employee ID, full name, department and designation.");
        if(!panel.querySelector('[data-quick-field="email"]').checkValidity())throw new Error("Enter a valid email address.");
        if(people.employees.some(p=>norm(p.id)===norm(data.id)))throw new Error("This Employee ID already exists.");
        people.employees.push({...data,manager_id:"",manager_name:"",status:"Active"});
        try{commit(true);}catch(e){reload();throw e;}
        const field=$('[data-picker-field="'+panel.dataset.target+'"]');setPerson(field,data.id);close();
        message("Employee added.");
      }catch(e){error.textContent=e.message;}
    });
  }
  // Validate the responsible employee and optional actual holder before changing any records.
  function assignmentPeople(data) {
    const direct=people.employees.find(p=>norm(p.id)===norm(data.employee)&&p.status==="Active");
    if(!direct)throw new Error("Select an active Direct Employee.");
    const actual= data.actual_user&&data.actual_user!=="__other__"
      ? people.employees.find(p=>norm(p.id)===norm(data.actual_user)&&p.status==="Active") : null;
    if(data.actual_user&&data.actual_user!=="__other__"&&!actual)throw new Error("Select an active actual user.");
    if(actual&&norm(actual.id)===norm(direct.id))throw new Error("Choose a different actual user or None.");
    const text=data.actual_user==="__other__"?String(data.actual_user_text||"").trim():"";
    if(data.actual_user==="__other__"&&!text)throw new Error("Enter the actual user's name.");
    if(!data.date)throw new Error("Select an assignment date.");
    return {direct,actual,text};
  }
  //-------------- End Code for assignment people and quick add -------------------
  // Read the accessory catalog without altering it during assignment.
  function accessoryCatalog(asset){
    try{
      const raw=localStorage.getItem("ams-operations-preview-v1");
      const catalog=raw?JSON.parse(raw).accessories:[{id:"ACC-00001",name:"Laptop charger",category:"IT Hardware",asset_type:"Laptop"}];
      return (catalog||[]).filter(a=>norm(a.category)===norm(asset.category)&&norm(a.asset_type)===norm(asset.asset_type));
    }catch(_){return [];}
  }
  function accessoryFields(asset,selected=[]){
    const catalog=accessoryCatalog(asset);
    return '<fieldset class="asset-accessories"><legend>Accessories (optional)</legend>'+
      (catalog.length?catalog.map(a=>'<label class="asset-check"><input type="checkbox" name="accessory_ids" value="'+esc(a.id)+'" '+(selected.includes(a.id)?"checked":"")+'> '+esc(a.name)+'</label>').join(""):'<small>No matching accessories in the catalog.</small>')+'</fieldset>';
  }
  const replacementReasons=["Damaged / Faulty","Lost / Stolen","Upgrade","End of Life","Warranty Replacement","Other"];
  // The same fields and validation are used for assignment and replacement.
  function replacementFields() {
    return '<div class="asset-no-old-fields"><label>Reason for replacement <select name="replacement_reason"><option value="">Select a reason</option>'+replacementReasons.map(r=>'<option>'+esc(r)+'</option>').join("")+'</select></label><label>Replacement note (optional)<textarea name="replacement_note" maxlength="1000" rows="2" placeholder="Details of the previous asset"></textarea></label></div>';
  }
  function wireReplacementFields() {
    const check=$("#no-old-record"),fields=$("#asset-action-fields .asset-no-old-fields");
    if(!check||!fields)return;
    const sync=()=>{fields.hidden=!check.checked;fields.querySelector("select").required=check.checked;};
    check.addEventListener("change",sync);sync();
  }
  function saveNoOldReplacement(asset,data,date) {
    if(!replacementReasons.includes(data.replacement_reason))throw new Error("Select a reason for the replacement.");
    asset.no_old_record=true;asset.replacement_reason=data.replacement_reason;
    asset.replacement_note=String(data.replacement_note||"").trim();
    addHistory(asset,"Replaced old asset (NO OLD RECORD)",{detail:data.replacement_reason+(asset.replacement_note?" · "+asset.replacement_note:""),date:date||dateToday()});
  }
  function openAction(asset) {
    if(!asset)return;
    const assignment=activeAssignment(asset), box=$("#asset-action-fields");
    $("#asset-action-title").textContent=action+" · "+asset.asset_id;
    $("#asset-action-error").textContent="";$("#asset-action-save").hidden=action==="View";
    box.className="asset-action-fields";
    if(action==="Edit"){openEditor(asset);return;}
    if(action==="View") {
      box.innerHTML=(asset.no_old_record?"<p><b>Replacement:</b> No old record · "+esc(asset.replacement_reason||"")+(asset.replacement_note?" · "+esc(asset.replacement_note):"")+"</p>":"")+"<dl>"+fields.map((k,i)=>"<dt>"+esc(labels[i])+"</dt><dd>"+esc(k==="status"?statusOf(asset):k==="asset_id"?assetDisplayId(asset):asset[k]||"—")+"</dd>").join("")+"</dl>"+(assignment?"<p>Direct employee: "+esc(owner(assignment)?.name||assignment.employee_id)+"</p>":"")+(assignment?.actual_user_id||assignment?.actual_user_text?"<p>Actual user: "+esc(people.employees.find(p=>p.id===assignment.actual_user_id)?.name||assignment.actual_user_text||assignment.actual_user_id)+"</p>":"")+"<h3>Lifecycle history</h3><ul class=\"asset-history\">"+
        (asset.history||[]).map(h=>"<li>"+esc(h.event)+" · "+esc(new Date(h.at).toLocaleString())+(h.date?" · Date: "+esc(h.date):"")+" "+esc(h.detail||"")+"</li>").join("")+"</ul>";
    } else if(action==="Assign"||action==="Edit assignment") {
      const editing=action==="Edit assignment",selected=editing?assignment:null;
      if(editing&&!selected)throw new Error("No active assignment exists.");
      const actual=selected?.actual_user_id||(selected?.actual_user_text?"__other__":"");
      box.innerHTML=personPicker("employee","Direct Employee",selected?.employee_id||"")+
        '<small>Employee officially responsible for the asset.</small>'+personPicker("actual_user","Subordinate / Actual User",actual,true)+
        '<label id="actual-user-other" '+(actual==="__other__"?"":"hidden")+'>Actual user name <input name="actual_user_text" maxlength="120" value="'+esc(selected?.actual_user_text||"")+'" placeholder="Name of unlisted user" '+(actual==="__other__"?"required":"")+'></label>'+
        '<label>Assignment date <input name="date" type="date" required value="'+esc(selected?.issue_date||dateToday())+'"></label>'+
        quickPersonPanel()+accessoryFields(asset,selected?.accessory_ids||[])+
        '<label class="asset-check"><input type="checkbox" id="no-old-record" name="no_old_record" '+(asset.no_old_record?"checked":"")+'> Replaced with Old Asset (NO OLD RECORD)</label><small>Use when the previous asset has no record in the system.</small>'+replacementFields();
      if(asset.no_old_record){box.querySelector('[name="replacement_reason"]').value=asset.replacement_reason||"";box.querySelector('[name="replacement_note"]').value=asset.replacement_note||"";}
      wirePeoplePickers();wireQuickPerson();wireReplacementFields();
     } else if(action==="Transfer site") {
      box.innerHTML='<label>New site <select name="site" required><option value="">Select site</option>'+lookupValues("site").filter(v=>norm(v)!==norm(asset.current_site)).map(v=>'<option>'+esc(v)+'</option>').join("")+'</select></label>';
    } else if(action==="Replace") {
      box.innerHTML='<label>Replacement asset <select name="replacement" required><option value="">Select in-store asset</option>'+master.assets.filter(a=>a.key!==asset.key&&statusOf(a)==="In Store").map(a=>'<option value="'+esc(a.key)+'">'+esc(a.asset_id+" · "+a.name)+'</option>').join("")+'<option value="__no_old__">Replaced with Old Asset (NO OLD RECORD)</option></select></label><p id="replacement-explanation">The current asset will move to Maintenance. The replacement will be assigned to the same employee.</p>'+replacementFields();
      const select=box.querySelector('[name="replacement"]'),fields=box.querySelector(".asset-no-old-fields");
      const sync=()=>{const noOld=select.value==="__no_old__";fields.hidden=!noOld;fields.querySelector("select").required=noOld;$("#replacement-explanation").textContent=noOld?"This asset keeps its assignment and status. No old asset record is created.":"The current asset will move to Maintenance. The replacement will be assigned to the same employee.";};
      select.addEventListener("change",sync);sync();
    } else {
      box.innerHTML="<p>Confirm "+esc(action.toLowerCase())+" for "+esc(asset.name)+"."+(action==="Return"&&assignment?" Current holder: "+esc(owner(assignment)?.name||assignment.employee_name||assignment.employee_id)+".":"")+"</p>";
    }
    $("#asset-action-dialog").showModal();
  }
  function issue(asset,person,date,actual=null,actualText="") {
    people.assetRecords.push({record_id:"AR-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),assigned_at:new Date().toISOString(),employee_id:person.id,employee_name:person.name,asset_id:asset.asset_id,is_legacy_id:asset.is_legacy_id!==false,ams_asset_id:asset.ams_asset_id||"",site_short:AmsAssetIds.shortFor("site",asset.current_site,master.lookups),asset_name:asset.name,category:asset.asset_type,site:asset.current_site,issue_date:date,condition:asset.condition,assignment_status:"Assigned"});
    const record=people.assetRecords.at(-1);
    record.actual_user_id=actual?.id||"";record.actual_user_text=actualText||"";
    addHistory(asset,"Assigned",{detail:person.name+" · "+person.id+(actual||actualText?" · Actual user: "+(actual?.name||actualText):""),date});
  }
  function returnAssignment(asset,record) {
    record.assignment_status="Returned";record.returned_at=new Date().toISOString();record.exit_employee_id=record.employee_id;
    addHistory(asset,"Returned",{detail:record.employee_name||record.employee_id});
  }
  $("#asset-action-form").addEventListener("submit",event=>{
    event.preventDefault();$("#asset-action-error").textContent="";
    try {
      const asset=master.assets.find(a=>a.key===actionKey);if(!asset)throw new Error("Asset no longer exists.");
      const current=activeAssignment(asset),status=statusOf(asset),formData=new FormData(event.currentTarget),data=Object.fromEntries(formData);
      const accessoryIds=formData.getAll("accessory_ids"),catalog=accessoryCatalog(asset);
      if(accessoryIds.some(id=>!catalog.some(a=>a.id===id)))throw new Error("The accessory catalog changed. Reopen the form.");
      let withPeople=false;
      if(action==="Assign"||action==="Edit assignment") {
        const {direct,actual,text}=assignmentPeople(data);
        if(action==="Assign"&&status!=="In Store")throw new Error("Only an in-store asset can be assigned.");
        if(action==="Edit assignment"&&!current)throw new Error("No active assignment exists.");
        if(data.no_old_record&&!replacementReasons.includes(data.replacement_reason))throw new Error("Select a reason for the replacement.");
        if(action==="Assign"){
          issue(asset,direct,data.date,actual,text);
          const record=people.assetRecords.at(-1);record.accessory_ids=accessoryIds;record.accessory_names=catalog.filter(a=>accessoryIds.includes(a.id)).map(a=>a.name);
        }
        else {
          const previous={employee_id:current.employee_id,actual_user_id:current.actual_user_id||"",actual_user_text:current.actual_user_text||"",issue_date:current.issue_date};
          Object.assign(current,{employee_id:direct.id,employee_name:direct.name,actual_user_id:actual?.id||"",actual_user_text:text,issue_date:data.date,accessory_ids:accessoryIds,accessory_names:catalog.filter(a=>accessoryIds.includes(a.id)).map(a=>a.name),updated_at:new Date().toISOString()});
          addHistory(asset,previous.employee_id===direct.id?"Assignment updated":"Reassigned",{detail:direct.name+(actual||text?" · Actual user: "+(actual?.name||text):""),date:data.date,previous});
        }
        if(data.no_old_record) {
          if(!asset.no_old_record||asset.replacement_reason!==data.replacement_reason||asset.replacement_note!==String(data.replacement_note||"").trim())saveNoOldReplacement(asset,data,data.date);
        } else if(action==="Edit assignment"&&asset.no_old_record) {
          asset.no_old_record=false;asset.replacement_reason="";asset.replacement_note="";
          addHistory(asset,"Replacement marker cleared",{date:data.date});
        }
        withPeople=true;
      } else if(action==="Return") {
        if(!current)throw new Error("No active assignment exists.");
        returnAssignment(asset,current);asset.status="In Store";withPeople=true;
      } else if(action==="Replace") {
        if(data.replacement==="__no_old__") {
          if(!current)throw new Error("No active assignment exists.");
          saveNoOldReplacement(asset,data,dateToday());
        } else {
        const replacement=master.assets.find(a=>a.key===data.replacement),person=owner(current);
        if(!current||!person||person.status!=="Active"||!replacement||statusOf(replacement)!=="In Store")throw new Error("Select an available replacement and confirm the current holder is active.");
        returnAssignment(asset,current);asset.status="Maintenance";addHistory(asset,"Replaced",{detail:replacement.asset_id});
        issue(replacement,person,dateToday(),people.employees.find(p=>p.id===current.actual_user_id)||null,current.actual_user_text||"");withPeople=true;
        }
      } else if(action==="Transfer site") {
        if(status!=="In Store"||!data.site)throw new Error("Only in-store assets can be transferred here.");
        const from=asset.current_site;asset.current_site=data.site;addHistory(asset,"Site transferred",{detail:from+" → "+data.site});
      } else {
        const next={"Mark not working":"Maintenance","Return to store":"In Store","Retire":"Retired","Scrap":"Scrapped"}[action];
        if(!next||current)throw new Error("This status change is unavailable.");
        asset.status=next;if(action==="Mark not working")asset.condition="Needs Repair";
        addHistory(asset,action);
      }
      commit(withPeople);$("#asset-action-dialog").close();message("Asset updated.");
    } catch(error){showError("#asset-action-error",error);}
  });
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>$("#"+b.dataset.close).close()));
  $("#asset-add").addEventListener("click",()=>openEditor());
  //-------------- Start Code for Asset spreadsheet exchange -----------------
  const bulkFields=[...fields,"assigned_to","actual_user","assignment_date","full_asset_id","actual_user_text","accessory_ids"];
  const bulkLabels=[...labels,"Direct Employee ID","Actual User ID","Assignment Date","Full Asset ID","Unlisted Actual User Name","Accessory IDs"];
  const bulkRequired=required.slice();
  const normalizeHeading=value=>norm(value).replace(/^\uFEFF/,"").replace(/\s*\(optional\)\s*$/i,"").replace(/[^a-z0-9]/g,"");
  const aliases={
    asset_id:["displayId","baseDisplayId"],legacy_id:["legacyId"],asset_type:["type"],
    name:["name"],serial:["serialNumber"],purchase_site:["purchaseSite"],current_site:["currentSite","site"],
    purchase_date:["purchaseDate"],warranty_end:["warrantyEnd"],cost:["purchaseCost"],
    assigned_to:["assignedToEmpId","assignedTo"],actual_user:["assignedToSubordinateEmpId","assignedToSubordinate"],
    assignment_date:["assignedDate","issueDate"],full_asset_id:["fullAssetId"]
  };
  function headingIndices(row) {
    const headings=row.map(normalizeHeading);
    return Object.fromEntries(bulkFields.map((key,i)=>{
      const names=[bulkLabels[i],key,...(aliases[key]||[])].map(normalizeHeading);
      return [key,names.map(name=>headings.indexOf(name)).find(index=>index>=0)??-1];
    }));
  }
  function bulkMatrix(template=false) {
    const headings=bulkLabels.map((label,i)=>template?label+(bulkRequired.includes(bulkFields[i])?" *":" (Optional)"):label);
    if(template)return [headings];
    return [headings,...master.assets.map(asset=>{
      const assignment=activeAssignment(asset);
      const values={...asset,status:statusOf(asset),assigned_to:assignment?.employee_id||"",
        actual_user:assignment?.actual_user_id||"",actual_user_text:assignment?.actual_user_text||"",assignment_date:assignment?.issue_date||"",
        full_asset_id:assetDisplayId(asset,assignment),accessory_ids:(assignment?.accessory_ids||[]).join("|")};
      return bulkFields.map(key=>values[key]??"");
    })];
  }
  function downloadCsv(rows,name) {
    const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download=name+".csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function downloadSheet(rows,name,format,template=false) {
    if(format==="csv"){downloadCsv(rows,name);return;}
    if(!window.XLSX)throw new Error("Excel support is unavailable. Choose CSV.");
    const book=XLSX.utils.book_new(),sheet=XLSX.utils.aoa_to_sheet(rows);
    sheet["!cols"]=bulkLabels.map(()=>({wch:22}));
    XLSX.utils.book_append_sheet(book,sheet,"Asset Master");
    if(template) {
      const guide=[
        ["Asset Master import guide"],
        ["Columns marked * are required."],
        ["Required: Category, Asset Type, Make, Asset Name, Purchase Site and Current Site."],
        ["Leave Asset ID and Legacy Asset ID blank to generate a new ID. Enter an existing Asset ID to update its record."],
        ["All other columns are optional. Blank status defaults to In Store for new assets."],
        ["Direct Employee ID and Actual User ID use Employee Master IDs. Alternatively enter an unlisted actual user's name. Existing assignments cannot be moved by import."],
        ["Dates use YYYY-MM-DD or DD/MM/YYYY. Keep the headings on the Asset Master sheet."],
        ["Full Asset ID is calculated and ignored on import. Changes are stored in this browser only."]
      ];
      const readme=XLSX.utils.aoa_to_sheet(guide);readme["!cols"]=[{wch:100}];
      XLSX.utils.book_append_sheet(book,readme,"Read Me");
    }
    XLSX.writeFile(book,name+"."+format,{bookType:format==="xls"?"biff8":format});
  }
  document.addEventListener("portal:select",event=>{
    const {action,value}=event.detail;
    try {
      if(action==="asset-template")downloadSheet(bulkMatrix(true),"asset-master-template",value,true);
      if(action==="asset-export")downloadSheet(bulkMatrix(),"asset-master-export",value);
    }catch(error){message(error.message,true);}
  });
  function parseCsv(text) {
    const rows=[];let row=[],cell="",quoted=false;
    text=text.replace(/^\uFEFF/,"");
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;}
      else if(c==='"')quoted=!quoted;
      else if(c===","&&!quoted){row.push(cell);cell="";}
      else if((c==="\n"||c==="\r")&&!quoted){row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell="";if(c==="\r"&&text[i+1]==="\n")i++;}
      else cell+=c;
    }
    if(quoted)throw new Error("CSV contains an unclosed quoted field.");
    row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
    return rows;
  }
  // Normalize spreadsheet dates before comparing or saving them.
  function sheetDate(value) {
    if(value===null||value===undefined||value==="")return "";
    let year,month,day;
    if(value instanceof Date){year=value.getFullYear();month=value.getMonth()+1;day=value.getDate();}
    else if(typeof value==="number"&&window.XLSX){const d=XLSX.SSF.parse_date_code(value);if(d){year=d.y;month=d.m;day=d.d;}}
    else {
      const text=String(value).trim(),iso=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text),local=/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(text);
      if(iso){year=+iso[1];month=+iso[2];day=+iso[3];}
      else if(local){day=+local[1];month=+local[2];year=+local[3];}
    }
    const check=new Date(year,month-1,day);
    if(!year||check.getFullYear()!==year||check.getMonth()!==month-1||check.getDate()!==day)
      throw new Error("Use valid dates in YYYY-MM-DD or DD/MM/YYYY format.");
    return year+"-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0");
  }
  function findHeader(rows) {
    for(let i=0;i<rows.length;i++){
      const row=rows[i]||[],indices=headingIndices(row);
      if(bulkRequired.every(key=>indices[key]>=0))return {index:i,indices};
    }
    return null;
  }
  function importReport(results) {
    const counts={added:0,updated:0,skipped:0};
    results.forEach(r=>counts[r.result]++);
    const box=$("#asset-import-summary");box.replaceChildren();
    const summary=document.createElement("p");
    summary.textContent=counts.added+" added, "+counts.updated+" updated, "+counts.skipped+" skipped.";
    box.append(summary);
    const list=document.createElement("ul");list.className="asset-history";
    results.forEach(r=>{const li=document.createElement("li");li.textContent="Row "+r.row+" · "+r.result+" · "+r.id+(r.reason?" — "+r.reason:"");list.append(li);});
    box.append(list);$("#asset-import-report").showModal();
    message("Import complete. "+counts.added+" added, "+counts.updated+" updated, "+counts.skipped+" skipped.");
  }
  function importMatrix(rows,rawRows,header) {
    const results=[],seen=new Set();let changed=false,changedPeople=false;
    for(let i=header.index+1;i<rows.length;i++){
      const row=rows[i]||[];if(!row.some(v=>String(v??"").trim()))continue;
      if(String(row[0]||"").trim().startsWith("#"))continue;
      const values=Object.fromEntries(bulkFields.map(key=>[key,header.indices[key]<0?"":String(row[header.indices[key]]??"").trim()]));
      const label=values.asset_id||values.legacy_id||values.name||"(unnamed)";
      try {
        if(bulkRequired.some(key=>!values[key]))throw new Error("A required field is missing.");
        for(const key of ["purchase_date","warranty_end","assignment_date"]){
          const col=header.indices[key];if(col>=0)values[key]=sheetDate(rawRows[i]?.[col]??values[key]);
        }
        if(values.warranty_end&&values.purchase_date&&values.warranty_end<values.purchase_date)throw new Error("Warranty ends before purchase.");
        if(values.cost&&(!Number.isFinite(Number(values.cost))||Number(values.cost)<0))throw new Error("Invalid purchase cost.");
        if(values.condition&&!conditions.includes(values.condition))throw new Error("Invalid condition.");
        const supplied=values.asset_id||values.legacy_id,identity=norm(supplied);
        if(identity&&seen.has(identity))throw new Error("Duplicate Asset ID in this file.");
        if(identity)seen.add(identity);
        const existing=identity?master.assets.find(a=>norm(a.asset_id)===identity):null;
        if(values.asset_id&&values.legacy_id&&norm(values.asset_id)!==norm(values.legacy_id)&&!existing)
          throw new Error("Use one ID for a new asset, or leave both blank.");
        const current=existing?activeAssignment(existing):null;
        const requested=values.assigned_to?people.employees.find(p=>norm(p.id)===norm(values.assigned_to)&&p.status==="Active"):null;
        const actual=values.actual_user?people.employees.find(p=>norm(p.id)===norm(values.actual_user)&&p.status==="Active"):null;
        if(values.assigned_to&&!requested)throw new Error("Assigned Employee ID is missing or inactive.");
        if(values.actual_user&&!actual)throw new Error("Actual User ID is missing or inactive.");
        if(current&&requested&&norm(current.employee_id)!==norm(requested.id))throw new Error("Use Return and Assign to change the current holder.");
        if((actual||values.actual_user_text)&&!current&&!requested)throw new Error("Actual User requires a Direct Employee.");
        if(actual&&values.actual_user_text)throw new Error("Use an Actual User ID or an unlisted name, not both.");
        if(actual&&norm(actual.id)===norm((current?.employee_id||requested?.id)))throw new Error("Actual User must differ from Direct Employee.");
        if(current&&norm(values.current_site)!==norm(existing.current_site))throw new Error("Use the asset workflow to change the assigned site's location.");
        const status=values.status;
        if(status&&![...statuses,"Assigned"].includes(status))throw new Error("Invalid status.");
        if(current&&status&&status!=="Assigned")throw new Error("Use Return before changing an assigned asset's status.");
        if(!current&&status==="Assigned"&&!requested)throw new Error("Assigned status requires an Employee ID.");
        if(existing&&!current&&requested&&existing.status!=="In Store")throw new Error("Return the asset to store before assigning it.");
        if(!current&&requested&&status&&status!=="Assigned")throw new Error("Use Assigned status or leave status blank when assigning.");
        const code=typeCode(values.asset_type,values.category);
        // Validate accessory IDs against the selected category and type before changing records.
        const accessoryIds=values.accessory_ids?values.accessory_ids.split("|").map(v=>v.trim()).filter(Boolean):[];
        const catalog=accessoryCatalog({category:values.category,asset_type:values.asset_type});
        if(accessoryIds.some(id=>!catalog.some(a=>a.id===id)))throw new Error("Unknown or incompatible accessory ID.");
        if(accessoryIds.length&&!current&&!requested)throw new Error("Accessories require an active assignment.");
        const asset=existing||{key:uid(),asset_id:supplied||AmsAssetIds.nextBase(code,master.assets.concat(people.assetRecords),{...master.lookups,department:people.lookupShortNames?.department||master.lookups.department}),
          legacy_id:supplied||"",is_legacy_id:Boolean(supplied),ams_asset_id:AmsAssetIds.nextAms(code,master.assets),history:[]};
        const editable=fields.filter(key=>!["asset_id","legacy_id","status"].includes(key));
        editable.forEach(key=>{if(header.indices[key]>=0)asset[key]=values[key];});
        asset.status ||= "In Store";asset.condition ||= "Good";
        if(status&&status!=="Assigned")asset.status=status;
        if(!existing)master.assets.push(asset);
        if(requested&&!current){
          issue(asset,requested,values.assignment_date||dateToday(),actual,values.actual_user_text);
          changedPeople=true;
        } else if(current&&(actual||values.actual_user_text)){current.actual_user_id=actual?.id||"";current.actual_user_text=values.actual_user_text||"";changedPeople=true;}
        if(header.indices.accessory_ids>=0&&(current||requested)){
          const record=current||activeAssignment(asset);
          if(record){record.accessory_ids=accessoryIds;record.accessory_names=catalog.filter(a=>accessoryIds.includes(a.id)).map(a=>a.name);changedPeople=true;}
        }
        seen.add(norm(asset.asset_id));
        addHistory(asset,existing?"Updated by import":"Imported");
        changed=true;results.push({row:i+1,id:asset.asset_id,result:existing?"updated":"added"});
      }catch(error){results.push({row:i+1,id:label,result:"skipped",reason:error.message});}
    }
    if(changed)commit(changedPeople);
    return results;
  }
  $("#asset-import").addEventListener("change",async event=>{
    const input=event.target,file=input.files[0];if(!file)return;
    try {
      let candidates=[];
      if(/\.csv$/i.test(file.name)){const rows=parseCsv(await file.text());candidates=[{rows,raw:rows}];}
      else {
        if(!window.XLSX)throw new Error("Excel support is unavailable. Choose CSV.");
        const book=XLSX.read(await file.arrayBuffer(),{type:"array",cellText:true,cellDates:true});
        const names=[...book.SheetNames].sort((a,b)=>Number(b==="Asset Master")-Number(a==="Asset Master"));
        candidates=names.map(name=>({rows:XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:"",raw:false}),
          raw:XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:"",raw:true})}));
      }
      const sheet=candidates.map(c=>({...c,header:findHeader(c.rows)})).find(c=>c.header);
      if(!sheet)throw new Error("Required column headings were not found. Download the Asset template first.");
      const results=importMatrix(sheet.rows,sheet.raw,sheet.header);
      if(!results.length)throw new Error("No asset rows found.");
      importReport(results);
    }catch(error){message(error.message,true);try{reload();render();}catch(_){}}
    finally{input.value="";}
  });
  //-------------- End Code for Asset spreadsheet exchange -------------------
  window.addEventListener("storage",event=>{
    if(event.key!==MASTER_KEY&&event.key!==PEOPLE_KEY)return;
    message("Preview data changed in another tab. Close open forms and refresh before continuing.",true);
    // Do not replace unsaved form values while a dialog is open.
    if(!document.querySelector("dialog[open]")){try{reload();render();}catch(error){message(error.message,true);}}
  });
  try{reload();render();}catch(error){message(error.message,true);}
})();
/*============== End of the code ==============*/
