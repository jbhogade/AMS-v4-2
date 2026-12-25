/*============== Start Code for inventory workflows ==============*/
(() => {
  "use strict";
  const A=window.AmsOps,root=document.querySelector("#operations-page");if(!A||!root)return;
  const {norm,esc,today,uid}=A,seed=JSON.parse(document.querySelector("#operations-seed").textContent);
  const page=root.dataset.page, q=s=>document.querySelector(s),dialog=q("#ops-dialog"),form=q("#ops-form");
  const pages={
    consumables:{collection:"consumables",prefix:"CON",fields:[
      ["name","Name","text",1],["category","Category","text",1],["unit","Unit","text",1],["site","Site","text",1],["qty","Opening quantity","number",1],["reorder","Reorder level","number",1],["vendor","Vendor","text"],["notes","Notes","textarea"]]},
    "spare-parts":{collection:"parts",prefix:"SPR",fields:[
      ["name","Part name","text",1],["asset_type","Compatible asset type","text",1],["unit","Unit","text",1],["site","Site","text",1],["qty","Opening quantity","number",1],["reorder","Reorder level","number",1],["vendor","Vendor","text"],["notes","Notes","textarea"]]},
    accessories:{collection:"accessories",prefix:"ACC",fields:[
      ["name","Accessory name","text",1],["category","Asset category","text",1],["asset_type","Asset type","text",1],["required","Standard accessory","checkbox"],["notes","Notes","textarea"]]},
    mobiles:{collection:"mobiles",prefix:"MOB",fields:[
      ["make","Make","text",1],["model","Model","text",1],["model_number","Model number","text"],["product_number","Product number","text"],["serial","Serial number","text"],["site","Current site","text",1],["condition","Condition","select",1,["Good","New","Needs Repair","Damaged"]],["status","Storage status","select",1,["In Store","Maintenance","Retired","Scrapped"]]]},
    "sim-cards":{collection:"sims",prefix:"SIM",fields:[
      ["number","Mobile number","text",1],["operator","Operator","text",1],["plan","Plan","text"],["site","Current site","text",1],["status","Storage status","select",1,["In Store","Blocked","Retired"]]]}
  };
  let state,mode="",selected="",config=pages[page],search="";
  const msg=(text,error=false)=>{const el=q("#ops-message");el.textContent=text;el.classList.toggle("ops-error",error);};
  function reload(){state=A.load(seed);}
  function rows(){return config?state.inventory[config.collection]:[];}
  function item(id=selected){return rows().find(r=>r.id===id);}
  function active(id){const r=A.assignment(state,id);if(r.length>1)throw Error("Multiple active assignments for "+id+". Review the records.");return r[0];}
  function person(id){return state.people.employees.find(p=>norm(p.id)===norm(id));}
  function status(row){return (page==="mobiles"||page==="sim-cards")&&active(row.id)?(page==="sim-cards"?"Issued":"Assigned"):row.status;}
  const button=(label,action,id="",mutates=false)=>'<button type="button" data-op="'+esc(action)+'" data-id="'+esc(id)+'" '+(mutates?'data-mutates':'')+'>'+esc(label)+'</button>';
  function field(key,label,type="text",required=0,options=[],value="",extra="") {
    let control;
    if(type==="select")control='<select name="'+esc(key)+'" '+(required?"required":"")+'><option value="">Choose</option>'+options.map(o=>{const v=typeof o==="object"?o.value:o,t=typeof o==="object"?o.label:o;return '<option value="'+esc(v)+'" '+(String(v)===String(value)?"selected":"")+'>'+esc(t)+'</option>';}).join("")+'</select>';
    else if(type==="textarea")control='<textarea name="'+esc(key)+'" rows="3" maxlength="1000">'+esc(value)+'</textarea>';
    else if(type==="checkbox")control='<input type="checkbox" name="'+esc(key)+'" '+(value?"checked":"")+'>';
    else control='<input name="'+esc(key)+'" type="'+esc(type)+'" value="'+esc(value)+'" '+(required?"required":"")+' '+(type==="number"?'min="0" step="1"':'maxlength="160"')+' '+extra+'>';
    return '<label class="ops-field"><span>'+esc(label)+(required?" *":" (optional)")+'</span>'+control+'</label>';
  }
  function open(title,fields,operation,id=""){
    mode=operation;selected=id;form.querySelector('[type="submit"]').hidden=false;q("#ops-dialog-title").textContent=title;q("#ops-fields").innerHTML=fields;
    q("#ops-error").textContent="";
    // Provide a short explanation on each form control for mouse and keyboard users.
    form.querySelectorAll("#ops-fields input,#ops-fields select,#ops-fields textarea").forEach(el=>{
      const label=el.closest("label")?.querySelector("span")?.textContent||el.name;
      el.title=label+" · "+(el.required?"Required":"Enter or select as applicable");
    });
    dialog.showModal();
  }
  function close(){dialog.close();mode="";selected="";}
  document.querySelectorAll("[data-ops-close]").forEach(b=>b.addEventListener("click",close));
  function commit(changed,message){try{A.save(state,changed);}catch(error){reload();throw error;}reload();close();render();msg(message);}
  function formValues(){return Object.fromEntries(new FormData(form));}
  function renderTools(){
    const tools=q("#ops-tools");
    if(!config){tools.innerHTML=button("Export CSV","export");return;}
    tools.innerHTML=button("Template CSV","template")+button("Import CSV / Excel","import","",true)+button("Export CSV","export")+button("Add record","add","",true)+
      '<input type="file" id="ops-import" accept=".csv,.xls,.xlsx,.xlsm,.xlsb" hidden>';
    q("#ops-import").addEventListener("change",importFile);
  }
  function showEditor(id=""){
    const row=id?item(id):{},editing=Boolean(id);if(editing&&!row)throw Error("Record not found.");
    let fields=field("legacy_id","Legacy ID","text",0,[],editing?row.id:"");
    if(editing)fields='<p class="ops-note">Record ID · '+esc(row.id)+'</p>';
    for(const [key,label,type,required,options] of config.fields){
      if(editing&&key==="qty"){fields+='<p class="ops-note">Current quantity · '+esc(row.qty)+'</p>';continue;}
      if(editing&&key==="status"&&active(row.id)) {fields+='<p class="ops-note">Return the current assignment before changing storage status.</p>';continue;}
      fields+=field(key,label,type,required,options||[],row?.[key]??(type==="checkbox"?false:key==="status"?"In Store":key==="condition"?"Good":type==="number"?0:""));
    }
    open(editing?"Edit record":"Add record",fields,"edit",id);
  }
  function saveEditor(data){
    const existing=selected?item(selected):null;
    for(const [key,label,type,required] of config.fields){
      if(existing&&(key==="qty"||key==="status"&&active(existing.id)))continue;
      if(required&&!String(data[key]??"").trim())throw Error(label+" is required.");
      if(type==="number"&&(!Number.isSafeInteger(Number(data[key]))||Number(data[key])<0))throw Error(label+" must be a non-negative whole number.");
    }
    const id=existing?.id||String(data.legacy_id||"").trim()||A.nextId(config.prefix,rows());
    if(!existing&&(rows().some(r=>norm(r.id)===norm(id))||state.assets.assets.some(r=>norm(r.asset_id)===norm(id))||
      [...state.inventory.mobiles,...state.inventory.sims].some(r=>norm(r.id)===norm(id))))throw Error("This ID is already in use.");
    const row=existing||{id,history:[]};
    for(const [key,,type] of config.fields){
      if(existing&&(key==="qty"||key==="status"&&active(id)))continue;
      row[key]=type==="checkbox"?Boolean(data[key]):type==="number"?Number(data[key]):String(data[key]||"").trim();
    }
    if(page==="sim-cards"&&rows().some(r=>r.id!==id&&norm(r.number)===norm(row.number)))throw Error("This mobile number already exists.");
    if(!existing)rows().push(row);
    A.history(row,existing?"Edited":"Created");commit(["inventory"],"Record saved.");
  }
  function movement(id,type){
    const row=item(id);if(!row)throw Error("Record not found.");
    const people=A.activePeople(state).map(p=>({value:p.id,label:p.name+" · "+p.id}));
    const assets=state.assets.assets.map(a=>({value:a.asset_id,label:a.asset_id+" · "+a.name}));
    let fields='<p class="ops-note">'+esc(row.name)+" · Available "+esc(row.qty)+'</p>'+
      field("qty","Quantity","number",1,[],1,'min="1"')+field("date","Date","date",1,[],today());
    if(type==="Restocked")fields+=field("vendor","Vendor","text",0,[],row.vendor||"");
    else {
      fields+=field("employee","Employee","select",0,people)+field("department","Department","text");
      if(page==="spare-parts")fields+=field("asset_id","Linked asset","select",0,assets);
      fields+=field("other","Issued to other","text");
    }
    fields+=field("notes","Remarks","textarea");open(type,fields,type,id);
    form.elements.qty.min="1";
  }
  function saveMovement(data){
    const row=item();if(!row)throw Error("Record not found.");
    const qty=Number(data.qty);if(!Number.isSafeInteger(qty)||qty<=0||!data.date)throw Error("Enter a positive quantity and date.");
    const restock=mode==="Restocked";
    if(!restock&&qty>row.qty)throw Error("Quantity exceeds available stock.");
    if(data.employee&&!person(data.employee))throw Error("Employee not found.");
    if(data.asset_id&&!state.assets.assets.some(a=>a.asset_id===data.asset_id))throw Error("Linked asset not found.");
    row.qty+=restock?qty:-qty;
    if(restock&&data.vendor)row.vendor=data.vendor.trim();
    const event={event:mode,qty,date:data.date,at:new Date().toISOString(),employee_id:data.employee||"",department:data.department||"",asset_id:data.asset_id||"",other:data.other||"",vendor:data.vendor||"",notes:data.notes||""};
    (row.history ||= []).push(event);
    const asset=state.assets.assets.find(a=>a.asset_id===data.asset_id);
    if(asset)A.history(asset,"Spare part used",row.name+" · Qty "+qty,data.date);
    commit(asset?["inventory","assets"]:["inventory"],mode+" recorded.");
  }
  function simOptions(mobileId=""){
    return state.inventory.sims.filter(s=>!s.linked_mobile_id||s.linked_mobile_id===mobileId)
      .filter(s=>!["Blocked","Retired"].includes(s.status))
      .map(s=>({value:s.id,label:s.number+" · "+s.id}));
  }
  function assignmentForm(id,edit=false){
    const row=item(id),record=active(id);if(!row||edit&&!record||!edit&&record)throw Error("Assignment is unavailable.");
    if(!edit&&row.status!=="In Store")throw Error("Only in-store items can be assigned.");
    const people=A.activePeople(state).map(p=>({value:p.id,label:p.name+" · "+p.id}));
    let fields='<p class="ops-note">'+esc(id)+'</p>'+field("employee","Direct Employee","select",1,people,record?.employee_id||"")+
      field("actual","Subordinate / Actual User","select",0,[...people,{value:"__other__",label:"Other / Not in Employee Master"}],record?.actual_user_id||(record?.actual_user_text?"__other__":""))+
      field("actual_text","Unlisted actual user","text",0,[],record?.actual_user_text||"")+field("date","Assignment date","date",1,[],record?.issue_date||today());
    if(page==="mobiles")fields+=field("sim","Linked SIM","select",0,[{value:"__none__",label:"None"},{value:"__personal__",label:"Personal SIM"},...simOptions(id)],row.sim_id||"__none__");
    if(page==="sim-cards")fields+=field("mobile","Linked mobile","select",0,[{value:"__none__",label:"None"},{value:"__personal__",label:"Personal mobile"},
      ...state.inventory.mobiles.filter(m=>!m.sim_id||m.sim_id===id).map(m=>({value:m.id,label:m.id+" · "+m.make+" "+m.model}))],row.linked_mobile_id||"__none__");
    if(page==="mobiles"){
      fields+=field("no_old","Replacement without old asset record","checkbox",0,[],Boolean(row.no_old_record))+
        '<div class="ops-replacement-fields">'+field("replacement_reason","Replacement reason","select",0,["Damaged / Faulty","Lost / Stolen","Upgrade","End of Life","Warranty Replacement","Other"],row.replacement_reason||"")+
        field("replacement_note","Replacement note","textarea",0,[],row.replacement_note||"")+'</div>';
      const extras=state.inventory.accessories.filter(a=>norm(a.asset_type)==="mobile"||norm(a.asset_type)==="mobile phone");
      fields+='<fieldset class="ops-accessories"><legend>Accessories (optional)</legend>'+extras.map(a=>'<label><input type="checkbox" name="accessories" value="'+esc(a.id)+'" '+((record?.accessory_ids||[]).includes(a.id)?"checked":"")+'> '+esc(a.name)+'</label>').join("")+(extras.length?"":'<small>Add matching accessories in Accessories Master.</small>')+'</fieldset>';
    }
    open(edit?"Edit assignment":"Assign "+(page==="mobiles"?"mobile":"SIM"),fields,edit?"edit-assignment":"assign",id);
    const actual=form.elements.actual,other=form.elements.actual_text;
    const sync=()=>{other.closest("label").hidden=actual.value!=="__other__";other.required=actual.value==="__other__";};
    actual.addEventListener("change",sync);sync();
    const noOld=form.elements.no_old;
    if(noOld){
      const wrap=q(".ops-replacement-fields"),reason=form.elements.replacement_reason;
      const syncReason=()=>{wrap.hidden=!noOld.checked;reason.required=noOld.checked;};
      noOld.addEventListener("change",syncReason);syncReason();
    }
  }
  // Keep linked handset and SIM holders aligned when either assignment changes.
  function syncLinkedHolder(item,kind,record,source,date){
    if(!record){record=A.issue(state,item,kind,person(source.employee_id),
      person(source.actual_user_id),date);}
    const changed=norm(record.employee_id)!==norm(source.employee_id)||
      norm(record.actual_user_id)!==norm(source.actual_user_id)||record.actual_user_text!==source.actual_user_text;
    if(changed){
      Object.assign(record,{employee_id:source.employee_id,employee_name:source.employee_name,
        actual_user_id:source.actual_user_id||"",actual_user_text:source.actual_user_text||"",issue_date:date});
      A.history(item,"Linked assignment updated",source.employee_name,date);
    }
    return record;
  }
  function link(m,s,source,date){
    if(m.sim_id&&m.sim_id!==s?.id&&m.sim_id!=="__personal__"){
      const old=state.inventory.sims.find(x=>x.id===m.sim_id);if(old)old.linked_mobile_id="";
    }
    if(s&&s.linked_mobile_id&&s.linked_mobile_id!==m.id)throw Error("This SIM is linked to another mobile.");
    if(s){
      if(["Blocked","Retired"].includes(s.status))throw Error("This SIM is unavailable.");
      const assigned=A.assignment(state,s.id)[0];
      if(assigned&&norm(assigned.employee_id)!==norm(source.employee_id)&&s.linked_mobile_id!==m.id)
        throw Error("The SIM is assigned to a different employee.");
      syncLinkedHolder(s,"SIM Card",assigned,source,date);s.linked_mobile_id=m.id;m.sim_id=s.id;
    }
  }
  function saveAssignment(data){
    const row=item(),current=active(row.id),personRow=person(data.employee),actual=data.actual==="__other__"?null:person(data.actual);
    if(!personRow||personRow.status!=="Active"||!data.date)throw Error("Select an active Direct Employee and date.");
    if(actual&&(actual.status!=="Active"||norm(actual.id)===norm(personRow.id)))throw Error("Choose a different active actual user.");
    if(data.actual==="__other__"&&!String(data.actual_text||"").trim())throw Error("Enter the unlisted actual user's name.");
    if(mode==="assign"&&current||mode==="edit-assignment"&&!current)throw Error("Assignment changed. Refresh the page.");
    let record=current;
    if(current){const previous=current.employee_id;Object.assign(current,{employee_id:personRow.id,employee_name:personRow.name,actual_user_id:actual?.id||"",actual_user_text:data.actual==="__other__"?data.actual_text.trim():"",issue_date:data.date});A.history(row,previous===personRow.id?"Assignment updated":"Reassigned",personRow.name,data.date);}
    else {record=A.issue(state,row,page==="mobiles"?"Mobile":"SIM Card",personRow,actual,data.date);if(data.actual==="__other__")record.actual_user_text=data.actual_text.trim();}
    if(page==="mobiles"){
      record.accessory_ids=data.accessories||[];
      record.accessory_names=state.inventory.accessories.filter(a=>record.accessory_ids.includes(a.id)).map(a=>a.name);
      if(data.no_old){
        if(!data.replacement_reason)throw Error("Select a replacement reason.");
        row.no_old_record=true;row.replacement_reason=data.replacement_reason;row.replacement_note=data.replacement_note||"";
        A.history(row,"Replaced old asset (NO OLD RECORD)",row.replacement_reason+(row.replacement_note?" · "+row.replacement_note:""),data.date);
      }else if(mode==="edit-assignment"&&row.no_old_record){
        row.no_old_record=false;row.replacement_reason="";row.replacement_note="";
        A.history(row,"Replacement marker cleared","",data.date);
      }
      const sim=state.inventory.sims.find(s=>s.id===data.sim);
      if(sim){link(row,sim,record,data.date);}
      else {link(row,null,record,data.date);row.sim_id=data.sim==="__personal__"?"__personal__":"";}
    } else {
      const mobile=state.inventory.mobiles.find(m=>m.id===data.mobile);
      if(mobile){const ma=A.assignment(state,mobile.id)[0];
        if(ma&&norm(ma.employee_id)!==norm(personRow.id)&&row.linked_mobile_id!==mobile.id)
          throw Error("The mobile is assigned to a different employee.");
        if(!ma&&mobile.status!=="In Store")throw Error("The mobile is unavailable.");
        syncLinkedHolder(mobile,"Mobile",ma,record,data.date);
        // The SIM is the source of this edit; linking must not overwrite it.
        if(mobile.sim_id&&mobile.sim_id!==row.id&&mobile.sim_id!=="__personal__")throw Error("The mobile already has another SIM.");
        mobile.sim_id=row.id;row.linked_mobile_id=mobile.id;
      }else {const old=state.inventory.mobiles.find(m=>m.id===row.linked_mobile_id);if(old)old.sim_id="";row.linked_mobile_id="";}
    }
    commit(["inventory","people"],"Assignment saved.");
  }
  // Replace an assigned mobile while preserving the responsible and actual holder.
  function replaceMobile(id){
    const row=item(id),current=active(id);if(!row||!current)throw Error("No active mobile assignment.");
    const candidates=state.inventory.mobiles.filter(m=>m.id!==id&&m.status==="In Store"&&!active(m.id)&&!m.sim_id)
      .map(m=>({value:m.id,label:m.id+" · "+m.make+" "+m.model}));
    candidates.push({value:"__no_old__",label:"No old asset record"});
    open("Replace mobile · "+id,field("replacement","Replacement mobile","select",1,candidates)+
      field("date","Replacement date","date",1,[],today())+
      field("reason","Replacement reason","select",1,["Damaged / Faulty","Lost / Stolen","Upgrade","End of Life","Warranty Replacement","Other"])+
      field("notes","Replacement note","textarea"),"replace-mobile",id);
  }
  function saveMobileReplacement(data){
    const row=item(),current=active(row.id),responsible=person(current?.employee_id);
    if(!current||!responsible||responsible.status!=="Active"||!data.date||!data.reason)throw Error("Review the assignment and replacement details.");
    if(data.replacement==="__no_old__"){
      row.no_old_record=true;row.replacement_reason=data.reason;row.replacement_note=data.notes||"";
      A.history(row,"Replaced old asset (NO OLD RECORD)",data.reason+(data.notes?" · "+data.notes:""),data.date);
      commit(["inventory"],"Replacement recorded.");return;
    }
    const next=state.inventory.mobiles.find(m=>m.id===data.replacement);
    if(!next||next.id===row.id||next.status!=="In Store"||active(next.id)||next.sim_id)throw Error("Select an available replacement without a linked SIM.");
    const personal=row.sim_id==="__personal__",sim=state.inventory.sims.find(s=>s.id===row.sim_id),actual=person(current.actual_user_id);
    A.returned(state,row,data.date);row.status="Maintenance";row.sim_id="";
    A.history(row,"Replaced",next.id+" · "+data.reason,data.date);
    const issued=A.issue(state,next,"Mobile",responsible,actual,data.date);
    issued.actual_user_text=current.actual_user_text||"";issued.accessory_ids=current.accessory_ids||[];
    issued.accessory_names=current.accessory_names||[];
    next.replacement_reason=data.reason;next.replacement_note=data.notes||"";
    if(sim){sim.linked_mobile_id="";link(next,sim,issued,data.date);}
    else if(personal)next.sim_id="__personal__";
    A.history(next,"Replacement for "+row.id,data.reason+(data.notes?" · "+data.notes:""),data.date);
    commit(["inventory","people"],"Mobile replaced.");
  }
  function deviceAction(id,operation){
    const row=item(id);if(!row||active(id))throw Error("Return the item before changing its storage status.");
    const fields=operation==="transfer"?field("site","New site","text",1,[],row.site):'<p class="ops-note">Confirm '+esc(operation)+' for '+esc(id)+'.</p>';
    open(operation==="transfer"?"Transfer site":"Update storage status",fields+field("date","Date","date",1,[],today())+field("notes","Remarks","textarea"),"device-status",id);
    form.dataset.deviceAction=operation;
  }
  function saveDeviceAction(data){
    const row=item(),operation=form.dataset.deviceAction;
    if(!row||active(row.id)||!data.date)throw Error("The item is unavailable.");
    if(operation==="transfer"){if(!data.site||norm(data.site)===norm(row.site))throw Error("Choose a different site.");
      const from=row.site;row.site=data.site;A.history(row,"Site transferred",from+" → "+row.site,data.date);
    }else {
      const statuses={"maintenance":"Maintenance","retire":"Retired","scrap":"Scrapped","block":"Blocked"};
      if(!statuses[operation])throw Error("Unknown status.");
      row.status=statuses[operation];A.history(row,row.status,data.notes||"",data.date);
    }
    commit(["inventory"],"Storage record updated.");
  }
  function returnItem(id){
    const row=item(id);if(!row||!active(id))throw Error("No active assignment.");
    let fields=field("date","Return date","date",1,[],today());
    if(page==="mobiles"&&state.inventory.sims.some(s=>s.id===row.sim_id))fields+=field("return_sim","Return linked SIM too","checkbox",0,[],true);
    open("Return "+id,fields,"return",id);
  }
  function saveReturn(data){
    const row=item();if(!row||!data.date)throw Error("Return date is required.");
    A.returned(state,row,data.date);
    if(page==="mobiles"){const sim=state.inventory.sims.find(s=>s.id===row.sim_id);if(sim){if(data.return_sim&&A.assignment(state,sim.id).length)A.returned(state,sim,data.date);sim.linked_mobile_id="";}row.sim_id="";}
    else {const m=state.inventory.mobiles.find(x=>x.id===row.linked_mobile_id);if(m)m.sim_id="";row.linked_mobile_id="";}
    commit(["inventory","people"],"Return recorded.");
  }

  //-------------- Start Code for reports and shared administration -----------------
  function holdings(employee){
    const team=A.descendants(state,employee.id),own=[],shared=[];
    for(const record of state.people.assetRecords.filter(A.active)){
      const responsible=norm(record.employee_id),actual=record.actual_user_id||record.actual_user_text;
      if(responsible===norm(employee.id))(actual?shared:own).push(record);
      else if(team.has(responsible))shared.push(record);
    }
    return {own,shared};
  }
  const holderName=r=>person(r.actual_user_id)?.name||r.actual_user_text||person(r.employee_id)?.name||r.employee_name||r.employee_id||"";
  function distribution(){
    const people=[...state.people.employees].sort((a,b)=>a.name.localeCompare(b.name));
    const reportRows=people.map(p=>({person:p,...holdings(p)}));
    const list=reportRows.map(r=>'<tr><td>'+esc(r.person.id)+'</td><td>'+esc(r.person.name)+'</td><td>'+esc(r.person.department)+'</td><td>'+r.own.length+'</td><td>'+r.shared.length+'</td><td>'+button("Details","distribution-detail",r.person.id)+'</td></tr>').join("");
    q("#ops-content").innerHTML=table(["Employee ID","Employee","Department","Direct","Team","Details"],list);
  }
  function distributionDetail(id){
    const p=person(id);if(!p)throw Error("Employee not found.");
    const h=holdings(p),section=(label,rows)=>'<h3>'+esc(label)+' · '+rows.length+'</h3>'+(rows.length?
      '<ul class="ops-list">'+rows.map(r=>'<li><b>'+esc(r.asset_id||"—")+' · '+esc(r.asset_name||"Item")+'</b><small>'+esc(r.kind||"Asset")+' · Actual holder: '+esc(holderName(r))+' · Issued '+esc(r.issue_date||"—")+'</small></li>').join("")+'</ul>':
      '<p class="ops-note">Nothing assigned.</p>');
    open("Assignments · "+p.name,section("Direct",h.own)+section("Team",h.shared),"view");
    form.querySelector('[type="submit"]').hidden=true;
  }
  function lifecycleRows(){
    const events=[];
    const scan=(items,kind,idOf)=>items.forEach(item=>(item.history||[]).forEach(h=>events.push({
      id:idOf(item),kind,event:h.event||h.action||"Update",date:h.date||String(h.at||"").slice(0,10),at:h.at||"",detail:h.detail||h.notes||"",qty:h.qty
    })));
    scan(state.assets.assets,"Asset",x=>x.asset_id);
    for(const [key,kind] of [["mobiles","Mobile"],["sims","SIM Card"],["consumables","Consumable"],["parts","Spare Part"]])scan(state.inventory[key],kind,x=>x.id);
    const known=new Set([...state.assets.assets.map(x=>norm(x.asset_id)),...state.inventory.mobiles.map(x=>norm(x.id)),...state.inventory.sims.map(x=>norm(x.id))]);
    state.people.assetRecords.filter(r=>!known.has(norm(r.asset_id))).forEach(r=>{
      events.push({id:r.asset_id,kind:r.kind||"Asset",event:"Assigned",date:r.issue_date||"",at:r.assigned_at||"",detail:r.employee_name||r.employee_id});
      if(!A.active(r))events.push({id:r.asset_id,kind:r.kind||"Asset",event:"Returned",date:String(r.returned_at||"").slice(0,10),at:r.returned_at||"",detail:r.employee_name||r.employee_id});
    });
    return events.sort((a,b)=>(b.at||b.date).localeCompare(a.at||a.date));
  }
  function table(head,body){
    return '<div class="ops-table-wrap"><table class="ops-table '+(["Action","Actions","Details"].includes(head.at(-1))?"ops-has-actions":"")+'"><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+(body||'<tr><td colspan="'+head.length+'">No records found.</td></tr>')+'</tbody></table></div>';
  }
  function lifecycle(){
    const all=lifecycleRows(),filtered=all.filter(r=>norm([r.id,r.kind,r.event,r.detail,r.date].join(" ")).includes(norm(search)));
    q("#ops-content").innerHTML='<label class="ops-search">Search lifecycle <input id="ops-search" value="'+esc(search)+'" placeholder="ID, event or date"></label><div id="ops-results">'+
      table(["ID","Type","Event","Date","Details"],filtered.map(r=>'<tr><td>'+esc(r.id)+'</td><td>'+esc(r.kind)+'</td><td>'+esc(r.event)+'</td><td>'+esc(r.date)+'</td><td>'+esc(r.detail)+(r.qty?" · Qty "+esc(r.qty):"")+'</td></tr>').join(""))+'</div>';
    q("#ops-search").addEventListener("input",e=>{search=e.target.value;const pos=e.target.selectionStart;lifecycle();q("#ops-search").focus();q("#ops-search").setSelectionRange(pos,pos);});
  }
  const lookupKinds=["department","designation","site","category","asset_type","make","vendor"];
  function lookupRows(kind){
    const peopleKeys={department:"departments",designation:"designations",site:"sites"};
    const found=new Map(),add=(name,short="",category="",type="")=>{
      if(name&&!found.has(norm(name)+"|"+norm(category)+"|"+norm(type)))found.set(norm(name)+"|"+norm(category)+"|"+norm(type),{name,short,category,asset_type:type});
    };
    if(peopleKeys[kind]){
      const names=state.people[peopleKeys[kind]]||state.people.employees.map(p=>p[kind]);
      const shorts=state.people.lookupShortNames?.[kind]||{};
      [...names,...state.people.employees.map(p=>p[kind])].forEach(n=>add(n,shorts[n]||window.AmsAssetIds.shortFor(kind,n)));
      Object.entries(shorts).forEach(([n,s])=>add(n,s));
      if(kind==="site")state.assets.assets.forEach(a=>{add(a.current_site,window.AmsAssetIds.shortFor("site",a.current_site));add(a.purchase_site,window.AmsAssetIds.shortFor("site",a.purchase_site));});
    }else{
      (state.assets.lookups[kind]||[]).forEach(x=>add(x.name,x.short||"",x.category||"",x.asset_type||""));
      state.assets.assets.forEach(a=>{
        const name=kind==="asset_type"?a.asset_type:kind==="vendor"?a.vendor:a[kind];
        if(name)add(name,window.AmsAssetIds.shortFor(kind,name,state.assets.lookups,a.category),kind==="asset_type"||kind==="make"?a.category:"",kind==="make"?a.asset_type:"");
      });
    }
    return [...found.values()].sort((a,b)=>a.name.localeCompare(b.name));
  }
  let lookupKind="department",lookupRowsShown=[];
  //-------------- Start Code for shared row action menus -----------------
  function actionMenu(id,options){
    return '<div class="portal-menu" data-portal-menu data-menu-action="ops-row" data-row-key="'+esc(id)+'">'+
      '<button type="button" class="portal-menu-trigger" data-menu-trigger aria-label="Actions for '+esc(id)+'" aria-haspopup="menu" aria-expanded="false">Actions &#9662;</button>'+
      '<div class="portal-menu-panel" data-menu-panel role="menu" hidden>'+options.map(([label,op,write])=>
        '<button type="button" role="menuitem" data-menu-value="'+esc(op)+'" '+(write?'data-mutates':'')+'>'+esc(label)+'</button>').join("")+'</div></div>';
  }
  //-------------- End of the code -------------------
  //-------------- Start Code for Office-style administrator tabs -----------------
  const masterLabels={department:"Departments",designation:"Designations",site:"Sites / Locations",
    category:"Asset Categories",asset_type:"Asset Types",make:"Makes",vendor:"Vendors"};
  function administration(){
    q("#ops-tools").innerHTML="";
    lookupRowsShown=lookupRows(lookupKind);
    const tabs=lookupKinds.map(k=>'<button type="button" role="tab" id="ops-tab-'+k+'" data-master-tab="'+k+'" '+
      'aria-controls="ops-master-panel" aria-selected="'+(k===lookupKind)+'" tabindex="'+(k===lookupKind?0:-1)+'">'+esc(masterLabels[k]||k)+'</button>').join("");
    q("#ops-content").innerHTML='<div class="ops-master-ribbon"><div class="ops-master-tabs" role="tablist" aria-label="System Administrator masters">'+tabs+'</div></div>'+
      '<section id="ops-master-panel" role="tabpanel" aria-labelledby="ops-tab-'+lookupKind+'" tabindex="0">'+
      '<div class="ops-master-heading"><h2>'+esc(masterLabels[lookupKind]||lookupKind)+'</h2>'+button("Add "+({department:"Department",designation:"Designation",site:"Site / Location",category:"Asset Category",asset_type:"Asset Type",make:"Make",vendor:"Vendor"}[lookupKind]),"lookup-add","",true)+'</div>'+
      table(["Name","Short name","Category","Asset type","Actions"],lookupRowsShown.map((r,i)=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.short||"—")+'</td><td>'+esc(r.category||"—")+'</td><td>'+esc(r.asset_type||"—")+'</td><td>'+actionMenu(String(i),[["Edit","lookup-edit",true]])+'</td></tr>').join(""))+'</section>';
    const tabList=q(".ops-master-tabs");
    function selectTab(kind){
      lookupKind=kind;administration();
      const selected=q("#ops-tab-"+kind);selected.focus();selected.scrollIntoView({block:"nearest",inline:"nearest"});
    }
    tabList.addEventListener("click",e=>{const tab=e.target.closest("[data-master-tab]");if(tab&&tab.dataset.masterTab!==lookupKind)selectTab(tab.dataset.masterTab);});
    tabList.addEventListener("keydown",e=>{
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();const i=lookupKinds.indexOf(lookupKind),n=lookupKinds.length;
      selectTab(lookupKinds[e.key==="Home"?0:e.key==="End"?n-1:(i+(e.key==="ArrowRight"?1:-1)+n)%n]);
    });
  }
  //-------------- End of the code -------------------
  function lookupForm(index){
    const row=index===""?{}:lookupRowsShown[Number(index)];if(!row)throw Error("Lookup not found.");
    let fields=field("name","Name","text",1,[],row.name||"");
    if(["department","designation","site","category","asset_type"].includes(lookupKind))fields+=field("short","Short name (2–5 characters)","text",1,[],row.short||"");
    if(["asset_type","make"].includes(lookupKind))fields+=field("category","Asset category","text",1,[],row.category||"");
    if(lookupKind==="make")fields+=field("asset_type","Asset type","text",1,[],row.asset_type||"");
    if(index!=="")fields+=button("Delete unused lookup","lookup-delete",index,true);
    open(index===""?"Add lookup":"Edit lookup",fields,"lookup-save",index);
  }
  function lookupUsed(row){
    const name=norm(row.name),kind=lookupKind,eq=v=>norm(v)===name;
    const peopleField={department:"department",designation:"designation",site:"site"}[kind];
    if(peopleField&&state.people.employees.some(p=>eq(p[peopleField])))return true;
    if(kind==="site"&&[...state.inventory.consumables,...state.inventory.parts,...state.inventory.mobiles,...state.inventory.sims].some(r=>eq(r.site)))return true;
    const assetField={site:"current_site",category:"category",asset_type:"asset_type",make:"make",vendor:"vendor"}[kind];
    if(assetField&&state.assets.assets.some(a=>eq(a[assetField])||(kind==="site"&&eq(a.purchase_site))))return true;
    if(kind==="vendor"&&[...state.inventory.consumables,...state.inventory.parts].some(r=>eq(r.vendor)))return true;
    if(kind==="category"&&state.inventory.accessories.some(r=>eq(r.category)))return true;
    if(kind==="asset_type"&&[...state.inventory.accessories,...state.inventory.parts].some(r=>eq(r.asset_type)))return true;
    if(["category","asset_type"].includes(kind)){
      const key=kind==="category"?"category":"asset_type";
      if(Object.values(state.assets.lookups).some(list=>Array.isArray(list)&&list.some(r=>eq(r[key]))))return true;
    }
    return false;
  }
  function removeLookup(row){
    if(["department","designation","site"].includes(lookupKind)){
      const plural={department:"departments",designation:"designations",site:"sites"}[lookupKind];
      state.people[plural]=(state.people[plural]||[]).filter(n=>norm(n)!==norm(row.name));
      const shorts=state.people.lookupShortNames?.[lookupKind]||{};
      Object.keys(shorts).filter(n=>norm(n)===norm(row.name)).forEach(n=>delete shorts[n]);
      return ["people"];
    }
    state.assets.lookups[lookupKind]=(state.assets.lookups[lookupKind]||[]).filter(r=>
      !(norm(r.name)===norm(row.name)&&norm(r.category)===norm(row.category)&&norm(r.asset_type)===norm(row.asset_type)));
    return ["assets"];
  }
  function deleteLookup(index){
    const row=lookupRowsShown[Number(index)];if(!row)throw Error("Lookup not found.");
    if(lookupUsed(row))throw Error("This lookup is in use and cannot be deleted.");
    if(!confirm("Delete unused lookup "+row.name+"?"))return;
    commit(removeLookup(row),"Lookup deleted.");
  }
  function saveLookup(data){
    const name=String(data.name||"").trim(),short=String(data.short||"").trim().toUpperCase(),old=selected===""?null:lookupRowsShown[Number(selected)];
    if(!name)throw Error("Name is required.");
    if(["department","designation","site","category","asset_type"].includes(lookupKind)&&!/^[A-Z0-9]{2,5}$/.test(short))throw Error("Short name must contain 2–5 letters or numbers.");
    const sameScope=r=>norm(r.category)===norm(data.category)&&norm(r.asset_type)===norm(data.asset_type);
    if(lookupRowsShown.some(r=>r!==old&&sameScope(r)&&norm(r.name)===norm(name)))throw Error("This lookup already exists.");
    if(lookupRowsShown.some(r=>r!==old&&sameScope(r)&&short&&norm(r.short)===norm(short)))throw Error("This short name is already in use.");
    if(old&&norm(old.name)===norm(name)&&norm(old.short)===norm(short)&&norm(old.category)===norm(data.category)&&norm(old.asset_type)===norm(data.asset_type)){
      close();msg("Lookup unchanged.");return;
    }
    if(old&&lookupUsed(old))throw Error("This lookup is in use. Add a new value to preserve existing references.");
    if(old)removeLookup(old);
    if(["department","designation","site"].includes(lookupKind)){
      const plural={department:"departments",designation:"designations",site:"sites"}[lookupKind];
      state.people[plural]=[...new Set([...(state.people[plural]||state.people.employees.map(p=>p[lookupKind]).filter(Boolean)),name])];
      state.people.lookupShortNames ||= {};state.people.lookupShortNames[lookupKind] ||= {};state.people.lookupShortNames[lookupKind][name]=short;
      commit(["people"],"Lookup saved.");
    }else{
      (state.assets.lookups[lookupKind] ||= []).push({name,short,category:data.category||"",asset_type:data.asset_type||""});
      commit(["assets"],"Lookup saved.");
    }
  }
  const roleNames=["Admin","Operator","Viewer"];
  const modules=["dashboard","employees","assets","distribution","lifecycle","consumables","spare-parts","accessories","mobiles","sim-cards","administration","access"];
  function accessPage(){
    const rights=state.inventory.rights||{};
    const role=localStorage.getItem("ams-preview-role-v1")||"Admin";
    const matrix=modules.map(m=>'<tr><td>'+esc(m)+'</td>'+roleNames.map(r=>{
      const value=rights[r]?.[m]||A.defaultRight(r,m);
      return '<td><select data-right-role="'+r+'" data-right-page="'+m+'" '+(r==="Admin"?"disabled":"")+'>'+["None","Read","Write"].map(v=>'<option '+(v===value?"selected":"")+'>'+v+'</option>').join("")+'</select></td>';
    }).join("")+'</tr>').join("");
    q("#ops-content").innerHTML='<p class="ops-note">Preview role: '+esc(role)+'. Role switching is available for testing. These controls do not provide authentication.</p>'+
      table(["Module",...roleNames],matrix)+button("Save permissions","save-rights","",true)+'<h2>Activity audit</h2>'+
      table(["Time","Role","Module","Activity"],A.auditRows().map(r=>'<tr><td>'+esc(new Date(r.at).toLocaleString())+'</td><td>'+esc(r.role)+'</td><td>'+esc(r.page)+'</td><td>'+esc(r.action)+'</td></tr>').join(""));
  }
  function saveRights(){
    const rights={};
    document.querySelectorAll("[data-right-role]").forEach(el=>{const r=el.dataset.rightRole,m=el.dataset.rightPage;(rights[r] ||= {})[m]=el.value;});
    state.inventory.rights=rights;commit(["inventory"],"Preview permissions saved.");
  }

  //-------------- Start Code for record actions and spreadsheet exchange -----------------
  function recordView(id){
    const row=item(id);if(!row)throw Error("Record not found.");
    const details=config.fields.map(([key,label])=>'<dt>'+esc(label)+'</dt><dd>'+esc(row[key]===undefined||row[key]===""?"—":String(row[key]))+'</dd>').join("");
    const current=(page==="mobiles"||page==="sim-cards")?active(id):null;
    const history=(row.history||[]).slice().reverse().map(h=>'<li><b>'+esc(h.event)+'</b> · '+esc(h.date||String(h.at||"").slice(0,10))+
      '<small>'+esc(h.detail||h.notes||"")+(h.qty?" · Qty "+esc(h.qty):"")+(h.asset_id?" · Asset "+esc(h.asset_id):"")+'</small></li>').join("");
    open("Record · "+id,'<dl class="ops-details">'+details+'</dl>'+(current?'<p class="ops-note">Direct: '+esc(current.employee_name||current.employee_id)+' · Actual: '+esc(holderName(current))+'</p>':"")+
      '<h3>History</h3>'+(history?'<ul class="ops-list">'+history+'</ul>':'<p class="ops-note">No movements recorded.</p>'),"view",id);
    form.querySelector('[type="submit"]').hidden=true;
  }
  function renderRecords(){
    const stock=["consumables","spare-parts"].includes(page),device=["mobiles","sim-cards"].includes(page);
    const shown=rows().filter(r=>norm([r.id,...config.fields.map(([k])=>r[k])].join(" ")).includes(norm(search)));
    const head=["ID",...config.fields.map(([k,l])=>l),...(device?["Assignment","Holder"]:[]),"Actions"];
    const body=shown.map(r=>{
      const current=device?active(r.id):null;
      const cells=config.fields.map(([key])=>'<td>'+esc(typeof r[key]==="boolean"?(r[key]?"Yes":"No"):r[key]??"—")+'</td>').join("");
      const actions=[["View","view",false],["Edit","edit",true]];
      if(stock)actions.push(["Restock","Restocked",true],["Used / Assign","Used",true]);
      if(device){
        if(current){
          actions.push(["Edit assignment","edit-assignment",true],["Return","return",true]);
          if(page==="mobiles")actions.push(["Replace","replace-mobile",true]);
        }else if(r.status==="In Store"){
          actions.push(["Assign","assign",true],["Transfer site","transfer",true]);
          if(page==="mobiles")actions.push(["Maintenance","maintenance",true],["Scrap","scrap",true]);
          else actions.push(["Block","block",true]);
          actions.push(["Retire","retire",true]);
        }
      }
      return '<tr><td>'+esc(r.id)+'</td>'+cells+(device?'<td>'+esc(status(r))+'</td><td>'+esc(current?holderName(current):"—")+'</td>':"")+
        '<td>'+actionMenu(r.id,actions)+'</td></tr>';
    }).join("");
    q("#ops-results").innerHTML=table(head,body);
  }
  function records(){
    q("#ops-content").innerHTML='<label class="ops-search">Search records <input id="ops-search" value="'+esc(search)+'" placeholder="ID, name or site"></label><div id="ops-results"></div>';
    q("#ops-search").addEventListener("input",e=>{search=e.target.value;renderRecords();});renderRecords();
  }
  function exportMatrix(template=false){
    if(config){
      const device=page==="mobiles"||page==="sim-cards";
      const cols=[["id","Record ID","text"],...config.fields,...(device?[
        ["direct","Direct Employee ID","text"],["actual","Actual User ID","text"],["actual_text","Unlisted Actual User","text"],
        ["issue_date","Assignment Date","text"],["linked","Linked Device ID","text"],["accessory_ids","Accessory IDs","text"]]:[])];
      const headings=cols.map(([k,l,t,req])=>template?l+(req?" *":" (Optional)"):l);
      return [headings,...(template?[]:rows().map(r=>{
        const a=device?active(r.id):null;
        const values={...r,direct:a?.employee_id||"",actual:a?.actual_user_id||"",actual_text:a?.actual_user_text||"",
          issue_date:a?.issue_date||"",linked:r.sim_id||r.linked_mobile_id||"",accessory_ids:(a?.accessory_ids||[]).join("|")};
        return cols.map(([k])=>values[k]??"");
      }))];
    }
    if(page==="lifecycle")return [["ID","Type","Event","Date","Details"],...lifecycleRows().map(r=>[r.id,r.kind,r.event,r.date,r.detail])];
    if(page==="distribution")return [["Employee ID","Employee","Direct","Team"],...state.people.employees.map(p=>{const h=holdings(p);return [p.id,p.name,h.own.length,h.shared.length];})];
    return [["Time","Role","Module","Activity"],...A.auditRows().map(r=>[r.at,r.role,r.page,r.action])];
  }
  function download(format,template=false){
    if(!window.XLSX)throw Error("Spreadsheet support is unavailable.");
    const book=XLSX.utils.book_new(),sheet=XLSX.utils.aoa_to_sheet(exportMatrix(template));
    XLSX.utils.book_append_sheet(book,sheet,"AMS");XLSX.writeFile(book,page+(template?"-template":"-export")+"."+format,{bookType:format==="xls"?"biff8":format});
  }
  async function importFile(event){
    const input=event.target,file=input.files[0];if(!file)return;
    try{
      const wb=XLSX.read(await file.arrayBuffer(),{type:"array"}),matrix=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:"",raw:false});
      const normalize=v=>norm(v).replace(/\s*\*\s*$/,"").replace(/\s*\(optional\)\s*$/,"").replace(/[^a-z0-9]/g,"");
      const headings=matrix[0]?.map(normalize)||[],fields=[["id","Record ID","text"],...config.fields];
      const index=Object.fromEntries(fields.map(([k,l])=>[k,[normalize(l),normalize(k),...(k==="id"?["legacyid"]:[])].map(v=>headings.indexOf(v)).find(i=>i>=0)??-1]));
      if(config.fields.some(([k,l,t,required])=>required&&index[k]<0))throw Error("Required headings are missing. Download the template first.");
      const errors=[];let count=0;const used=new Set();
      for(let i=1;i<matrix.length;i++){
        const cells=matrix[i];if(!cells.some(v=>String(v).trim()))continue;
        const data=Object.fromEntries(fields.map(([k])=>[k,index[k]<0?"":String(cells[index[k]]??"").trim()]));
        try{
          const id=data.id||A.nextId(config.prefix,rows()),existing=rows().find(r=>norm(r.id)===norm(id));
          if(used.has(norm(id)))throw Error("Duplicate ID in file.");
          if(!existing&&(state.assets.assets.some(r=>norm(r.asset_id)===norm(id))||[...state.inventory.mobiles,...state.inventory.sims].some(r=>norm(r.id)===norm(id))))throw Error("ID already in use.");
          const changes={};
          for(const [k,l,t,required,options] of config.fields){
            if(existing&&(k==="qty"||k==="status"&&active(id)))continue;
            if(required&&!data[k])throw Error(l+" is required.");
            if(t==="number"&&(!Number.isSafeInteger(Number(data[k]))||Number(data[k])<0))throw Error("Invalid "+l+".");
            if(t==="select"&&data[k]&&!options.includes(data[k]))throw Error("Invalid "+l+".");
            changes[k]=t==="number"?Number(data[k]):t==="checkbox"?["yes","true","1"].includes(norm(data[k])):data[k];
          }
          if(page==="sim-cards"&&rows().some(r=>r!==existing&&norm(r.number)===norm(changes.number)))throw Error("Mobile number already exists.");
          // Assignment columns in exported files are informational. Use the assignment form to change them.
          if(page==="mobiles"||page==="sim-cards"){
            const a=existing?active(id):null;
            const current={direct:a?.employee_id||"",actual:a?.actual_user_id||"",actual_text:a?.actual_user_text||"",
              issue_date:a?.issue_date||"",linked:existing?.sim_id||existing?.linked_mobile_id||"",accessory_ids:(a?.accessory_ids||[]).join("|")};
            const labels={direct:"Direct Employee ID",actual:"Actual User ID",actual_text:"Unlisted Actual User",issue_date:"Assignment Date",linked:"Linked Device ID",accessory_ids:"Accessory IDs"};
            for(const [k,label] of Object.entries(labels)){
              const col=[normalize(label),normalize(k)].map(v=>headings.indexOf(v)).find(n=>n>=0);
              if(col!==undefined&&String(cells[col]??"").trim()!==String(current[k]||""))
                throw Error("Use the assignment form to change "+label+".");
            }
          }
          const row=existing||{id,history:[]};Object.assign(row,changes);if(!existing)rows().push(row);
          A.history(row,existing?"Updated by import":"Imported");used.add(norm(id));count++;
        }catch(e){errors.push("Row "+(i+1)+": "+e.message);}
      }
      if(count)A.save(state,["inventory"]);reload();close();render();
      msg("Imported "+count+" record(s). "+(errors.length?errors.join(" · "):""),Boolean(errors.length));
    }catch(e){msg(e.message,true);reload();}finally{input.value="";}
  }
  function formatMenu(label,action){
    return '<details class="ops-format"><summary>'+esc(label)+' ▾</summary><div>'+["xlsx","xls","csv","xlsm","xlsb"].map(f=>'<button type="button" data-op="'+action+'" data-format="'+f+'">.'+f+'</button>').join("")+'</div></details>';
  }
  function tools(){
    const target=q("#ops-tools");
    if(page==="administration"||page==="access"){target.innerHTML="";return;}
    target.innerHTML=(config?formatMenu("Template","template")+'<label class="ops-upload" data-mutates>Import<input type="file" id="ops-import" accept=".csv,.xls,.xlsx,.xlsm,.xlsb" hidden></label>':"")+
      formatMenu("Export","export")+(config?button("Add record","add","",true):"");
    q("#ops-import")?.addEventListener("change",importFile);
  }
  function render(){
    if(config)records();
    else if(page==="distribution")distribution();
    else if(page==="lifecycle")lifecycle();
    else if(page==="administration")administration();
    else if(page==="access")accessPage();
  }
  function handleOp(op,id,write){
    if(window.AmsAccess&&!AmsAccess.can(page,write?"Write":"Read")){msg("This preview role cannot perform that action.",true);return;}
    try{
      if(op==="template"||op==="export")download(b.dataset.format,op==="template");
      else if(op==="add"||op==="edit")showEditor(id);
      else if(op==="view")recordView(id);
      else if(op==="Restocked"||op==="Used")movement(id,op);
      else if(op==="assign"||op==="edit-assignment")assignmentForm(id,op==="edit-assignment");
      else if(op==="return")returnItem(id);
      else if(op==="replace-mobile")replaceMobile(id);
      else if(["transfer","maintenance","retire","scrap","block"].includes(op))deviceAction(id,op);
      else if(op==="distribution-detail"){form.querySelector('[type="submit"]').hidden=true;distributionDetail(id);}
      else if(op==="lookup-add")lookupForm("");
      else if(op==="lookup-edit")lookupForm(id);
      else if(op==="lookup-delete")deleteLookup(id);
      else if(op==="save-rights")saveRights();
    }catch(e){msg(e.message,true);}
  }
  document.addEventListener("portal:select",event=>{
    if(event.detail.action!=="ops-row")return;
    const op=event.detail.value,write=op!=="view";
    handleOp(op,event.target.dataset.rowKey||"",write);
  });
  document.addEventListener("click",event=>{
    const b=event.target.closest("[data-op]");if(!b)return;
    b.closest("details")?.removeAttribute("open");
    handleOp(b.dataset.op,b.dataset.id||"",b.hasAttribute("data-mutates"));
  });
  form.addEventListener("submit",event=>{
    event.preventDefault();q("#ops-error").textContent="";
    if(window.AmsAccess&&!AmsAccess.can(page,"Write")){q("#ops-error").textContent="This role is read-only.";return;}
    try{
      const data=formValues();data.accessories=new FormData(form).getAll("accessories");
      if(mode==="edit")saveEditor(data);
      else if(mode==="Restocked"||mode==="Used")saveMovement(data);
      else if(mode==="assign"||mode==="edit-assignment")saveAssignment(data);
      else if(mode==="return")saveReturn(data);
      else if(mode==="replace-mobile")saveMobileReplacement(data);
      else if(mode==="device-status")saveDeviceAction(data);
      else if(mode==="lookup-save")saveLookup(data);
    }catch(e){q("#ops-error").textContent=e.message;try{reload();}catch(_){}}
  });
  try{reload();tools();render();}catch(e){msg(e.message,true);}
  window.addEventListener("storage",event=>{
    if(Object.values(A.keys).includes(event.key)){
      if(dialog.open){msg("Records changed in another tab. Close the form and refresh before saving.",true);return;}
      try{reload();render();}catch(e){msg(e.message,true);}
    }
  });
  //-------------- End of the code -------------------
})();
/*============== End of the code ==============*/
