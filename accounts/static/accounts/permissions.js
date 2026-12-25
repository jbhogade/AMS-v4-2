/*-------------- Start Code for account-aware portal controls -----------------*/
(() => {
  "use strict";
  const writable=document.body.dataset.canWrite==="true";
  window.AmsAccess={can:(_page,level)=>level==="Read"||writable};
  if(writable)return;
  document.documentElement.dataset.previewReadonly="true";
  document.addEventListener("click",event=>{
    const el=event.target.closest("button,label,[data-menu-value]");
    if(!el)return;
    const menu=el.closest("[data-portal-menu]")?.dataset.menuAction||el.closest("[data-tooltip-menu]")?.dataset.tooltipMenu||"";
    const value=el.dataset.menuValue,action=el.dataset.rowAction;
    if(el.hasAttribute("data-mutates")||["asset-add","add-employee"].includes(el.id)||
       (menu.includes("import")&&(el.hasAttribute("data-menu-trigger")||value))||
       (menu==="asset-row"&&value&&value!=="View")||
       (action&&!["view","asset-report","exit-report"].includes(action))){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
  document.addEventListener("submit",event=>{
    if(document.body.dataset.page!=="users"){event.preventDefault();event.stopImmediatePropagation();}
  },true);
})();
/*-------------- End of the code ------------------------------*/
