/*============== Start Code for browser inventory storage ==============*/
(() => {
  "use strict";
  const keys={inventory:"ams-operations-preview-v1",people:"ams-employee-master-v3",assets:"ams-asset-master-v1",audit:"ams-preview-audit-v1"};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const uid=()=>window.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
  const today=()=>{const d=new Date(),pad=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
  const norm=x=>String(x??"").trim().toLowerCase();
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const initial=()=>({
    consumables:[
      {id:"CON-00001",name:"Safety gloves",category:"Safety",unit:"Pair",site:"Pune",qty:40,reorder:10,vendor:"Sample Supplier",history:[]},
      {id:"CON-00002",name:"Printer paper A4",category:"Stationery",unit:"Ream",site:"Mumbai",qty:8,reorder:10,vendor:"Sample Supplier",history:[]}],
    parts:[{id:"SPR-00001",name:"Laptop battery",asset_type:"Laptop",unit:"Piece",site:"Pune",qty:5,reorder:2,vendor:"Sample Supplier",history:[]}],
    accessories:[{id:"ACC-00001",name:"Laptop charger",category:"IT Hardware",asset_type:"Laptop",required:false,notes:""},{id:"ACC-00002",name:"Mobile charger",category:"IT Hardware",asset_type:"Mobile",required:false,notes:""}],
    mobiles:[{id:"MOB-00001",make:"Samsung",model:"Galaxy A55",model_number:"",product_number:"",serial:"",site:"Pune",status:"In Store",condition:"Good",history:[]}],
    sims:[{id:"SIM-00001",number:"9000000101",operator:"Sample operator",plan:"Corporate",site:"Pune",status:"In Store",linked_mobile_id:"",history:[]}],
    lookups:{},rights:{},version:1
  });
  function load(seed) {
    const raw=Object.fromEntries(["inventory","people","assets"].map(k=>[k,localStorage.getItem(keys[k])]));
    const parse=(k,fallback)=>{if(raw[k]===null)return clone(fallback);try{return JSON.parse(raw[k]);}catch(_){throw Error("Saved "+k+" data could not be read. Preserve browser storage and review it first.");}};
    const inventory=parse("inventory",initial()),people=parse("people",{employees:seed.employees,assetRecords:[],exitReports:{}});
    const assets=parse("assets",{assets:seed.assets.map(a=>({...a,history:a.history||[]})),lookups:{}});
    if(!Array.isArray(people.employees)||!Array.isArray(assets.assets)||!Array.isArray(inventory.mobiles))throw Error("Saved preview data has an unexpected format.");
    people.assetRecords ||= [];assets.lookups ||= {};inventory.lookups ||= {};inventory.rights ||= {};
    return {raw,inventory,people,assets};
  }
  // Check all snapshots before writing and roll back completed writes if storage fails.
  function save(state,changed) {
    for(const k of ["inventory","people","assets"])if(localStorage.getItem(keys[k])!==state.raw[k])
      throw Error("Preview data changed in another tab. Close this form and refresh before saving.");
    const written=[];
    try {
      for(const k of changed){localStorage.setItem(keys[k],JSON.stringify(state[k]));written.push(k);}
    } catch(error) {
      for(const k of written.reverse()){try{state.raw[k]===null?localStorage.removeItem(keys[k]):localStorage.setItem(keys[k],state.raw[k]);}catch(_){}}
      throw Error("Browser storage could not be saved. Check available storage before retrying.");
    }
    for(const k of changed)state.raw[k]=localStorage.getItem(keys[k]);
  }
  function nextId(prefix,rows) {
    let max=0;
    rows.forEach(row=>{const id=String(row.id||"");if(id.startsWith(prefix+"-")&&/^\d+$/.test(id.slice(prefix.length+1)))max=Math.max(max,Number(id.slice(prefix.length+1)));});
    let id;do{id=prefix+"-"+String(++max).padStart(5,"0");}while(rows.some(r=>norm(r.id)===norm(id)));
    return id;
  }
  const active=r=>norm(r.assignment_status||"Assigned")!=="returned";
  const assignment=(state,id)=>state.people.assetRecords.filter(r=>norm(r.asset_id)===norm(id)&&active(r));
  const history=(item,event,detail="",date=today())=>(item.history ||= []).push({event,detail,date,at:new Date().toISOString()});
  function issue(state,item,kind,person,actual,date) {
    if(assignment(state,item.id).length)throw Error("This item already has an active assignment.");
    const row={record_id:"AR-"+uid(),assigned_at:new Date().toISOString(),employee_id:person.id,employee_name:person.name,
      asset_id:item.id,asset_name:item.make?[item.make,item.model].filter(Boolean).join(" "):item.id,kind,category:kind,
      issue_date:date,site:item.site,condition:item.condition||"Good",assignment_status:"Assigned",
      is_legacy_id:true,actual_user_id:actual?.id||"",actual_user_text:""};
    state.people.assetRecords.push(row);history(item,"Assigned",person.name+(actual?" · "+actual.name:""),date);return row;
  }
  function returned(state,item,date) {
    const rows=assignment(state,item.id);
    if(rows.length!==1)throw Error("Expected one active assignment for "+item.id+".");
    rows[0].assignment_status="Returned";rows[0].returned_at=new Date().toISOString();rows[0].exit_employee_id=rows[0].employee_id;
    history(item,"Returned",rows[0].employee_name||rows[0].employee_id,date);
  }
  function activePeople(state){return state.people.employees.filter(p=>p.status==="Active").sort((a,b)=>a.name.localeCompare(b.name));}
  function descendants(state,id) {
    const seen=new Set([norm(id)]),result=new Set();
    function visit(parent){state.people.employees.forEach(p=>{const matches=norm(p.manager_id)===parent;if(matches&&!seen.has(norm(p.id))){seen.add(norm(p.id));result.add(norm(p.id));visit(norm(p.id));}});}
    visit(norm(id));return result;
  }
  const defaultRight=(role,page)=>role==="Admin"?"Write":["administration","access"].includes(page)?"None":role==="Operator"?"Write":"Read";
  const auditRows=()=>{try{return JSON.parse(localStorage.getItem(keys.audit)||"[]");}catch(_){return [];}};
  window.AmsOps={keys,load,save,nextId,active,assignment,history,issue,returned,activePeople,descendants,uid,today,norm,esc,defaultRight,auditRows};
})();
/*============== End of the code ==============*/
