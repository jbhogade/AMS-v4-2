/*============== Start Code for preview roles and audit ==============*/
(() => {
  "use strict";
  const roles=["Admin","Operator","Viewer"],inventoryKey="ams-operations-preview-v1",roleKey="ams-preview-role-v1",auditKey="ams-preview-audit-v1";
  const page=document.body.dataset.page||"dashboard";
  const role=()=>{const value=localStorage.getItem(roleKey);return roles.includes(value)?value:"Admin";};
  const defaultRight=(r,p)=>r==="Admin"?"Write":["administration","access"].includes(p)?"None":r==="Operator"?"Write":"Read";
  function can(p,level){
    const r=role();let right=defaultRight(r,p);
    try{const custom=JSON.parse(localStorage.getItem(inventoryKey)||"{}").rights?.[r]?.[p];if(r!=="Admin"&&["None","Read","Write"].includes(custom))right=custom;}catch(_){}
    return level==="Write"?right==="Write":right!=="None";
  }
  // Log only the module and action, never employee or inventory field values.
  const nativeSet=Storage.prototype.setItem;
  function audit(action){
    try{
      const rows=JSON.parse(localStorage.getItem(auditKey)||"[]");
      rows.unshift({at:new Date().toISOString(),role:role(),page,action});
      nativeSet.call(localStorage,auditKey,JSON.stringify(rows.slice(0,500)));
    }catch(_){/* Audit is best effort in this browser-only preview. */}
  }
  const tracked={"ams-asset-master-v1":"Asset Master updated","ams-employee-master-v3":"Employee records updated","ams-operations-preview-v1":"Inventory settings or records updated"};
  Storage.prototype.setItem=function(key,value){
    const previous=this===localStorage?this.getItem(key):null;
    const result=nativeSet.call(this,key,value);
    if(this===localStorage&&tracked[key]&&previous!==String(value))audit(tracked[key]);
    return result;
  };
  window.AmsAccess={can,role};
  const selector=document.querySelector("#preview-role");
  if(selector){selector.value=role();selector.addEventListener("change",()=>{nativeSet.call(localStorage,roleKey,selector.value);audit("Preview role changed");location.reload();});}
  document.querySelectorAll("[data-nav-page]").forEach(link=>{link.hidden=link.dataset.underProcess!=="true"&&!can(link.dataset.navPage,"Read");});
  // The availability message is visible for every preview role.
  if(document.body.dataset.underProcess==="true")return;
  if(!can(page,"Read")){
    const content=document.querySelector(".content");
    if(content)content.innerHTML='<div class="notice"><b>Access unavailable</b> · Select a permitted preview role to view this page.</div>';
    return;
  }
  if(!can(page,"Write")){
    document.documentElement.dataset.previewReadonly="true";
    // Existing page actions use their own menu conventions.
    document.addEventListener("click",event=>{
      const el=event.target.closest("button,label,[data-menu-value]");
      if(!el)return;
      const menu=el.closest("[data-portal-menu]")?.dataset.menuAction||"";
      const value=el.dataset.menuValue,action=el.dataset.rowAction;
      const blocked=el.hasAttribute("data-mutates")||["asset-add","add-employee"].includes(el.id)||
        (menu.includes("import")&&el.hasAttribute("data-menu-trigger"))||
        (menu==="asset-row"&&value&&value!=="View")||
        (action&&!["view","asset-report","exit-report"].includes(action));
      if(blocked){event.preventDefault();event.stopImmediatePropagation();}
    },true);
    document.addEventListener("submit",event=>{if(!event.target.closest("#ops-dialog")){event.preventDefault();event.stopImmediatePropagation();}},true);
  }
})();
/*============== End of the code ==============*/
