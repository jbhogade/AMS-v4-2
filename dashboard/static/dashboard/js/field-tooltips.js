/*============== Start Code for shared field tooltips ==============*/
(() => {
  "use strict";
  const fields={
    asset:{
      asset_id:"The system generates the Asset ID when you save. Assigned assets also show site and department codes.",
      legacy_id:"Enter an existing company asset ID to retain it. Leave blank to generate the display ID.",
      category:"Choose the broad inventory category for this asset.",
      asset_type:"Choose the type of asset. Its short code is used in the generated ID.",
      make:"Choose the manufacturer or brand for this asset type.",
      name:"Enter a recognizable name for the asset.",
      model:"Enter the model name, if available.",
      model_number:"Enter the manufacturer's model number, if available.",
      product_number:"Enter the manufacturer's product or part number, if available.",
      serial:"Enter the serial number if the asset has one. This field is optional.",
      purchase_site:"Choose the site where the asset was purchased.",
      purchase_date:"Enter the date the asset was purchased, if known.",
      warranty_end:"Enter the warranty expiry date, if known.",
      vendor:"Choose the supplier who sold the asset.",
      cost:"Enter the purchase cost in rupees, if known.",
      invoice:"Enter the supplier's invoice number, if available.",
      current_site:"Choose the site where the asset is currently located.",
      status:"Choose the asset's current lifecycle status. Use Assign or Return to change a holder.",
      condition:"Describe the asset's physical condition.",
      remarks:"Add any notes that help explain the asset record."
    },
    employee:{
      id:"Enter the employee's existing company ID. It must be unique.",
      name:"Enter the employee's full name.",
      department:"Choose the department the employee belongs to.",
      designation:"Choose the employee's job title.",
      site:"Choose the employee's site or location, if applicable.",
      manager_id:"The reporting manager's ID is filled when you select a manager.",
      manager_name:"Choose the employee's reporting manager, if applicable.",
      contact:"Enter the employee's contact number, if available.",
      email:"Enter the employee's email address, if available.",
      status:"Choose the employee's current status. Use Exit or Reactivate to change an exited record."
    },
    entry:{
      asset_name:"Enter a recognizable name for the issued asset.",
      asset_id:"Enter the Asset Master ID if the asset is already recorded.",
      category:"Enter the asset category or type.",
      issue_date:"Choose the date the asset was issued.",
      notes:"Add any notes about this issue."
    },
    exit:{
      exit_date:"Choose the employee's final exit date.",
      reason:"Choose the reason for the employee's exit.",
      team_incharge_id:"Optionally choose a new incharge for the employee's direct reports.",
      remarks:"Add handover or exit notes for future reference.",
      mobile_factory_reset_returned:"Confirm that backup and factory reset are complete and the handset was returned after HR/Admin confirmation."
    },
    action:{
      employee:"Choose the active employee officially responsible for the asset.",
      actual_user_text:"Enter the name of the actual user when they are not in Employee Master.",
      actual_user:"Optionally select the person actually using the asset.",
      date:"Choose the assignment date.",
      site:"Choose the destination site for this asset.",
      replacement:"Choose an in-store replacement or select No Old Record when the previous asset was never recorded.",
      no_old_record:"Select when this asset replaces an older asset that was never recorded.",
      replacement_reason:"Choose why the old asset was replaced. Required when No Old Record is selected.",
      replacement_note:"Add optional details about the previous asset."
    },
    lookup:{
      lookup_name:"Enter the name of the new lookup value.",
      lookup_value:"Enter the name of the new lookup value.",
      short:"Enter a unique short code of 2–5 letters or numbers."
    }
  };
  const ids={
    "theme-select":"Choose the portal's color theme. Your choice is saved in this browser.",
    "employee-search":"Search employees by ID, name, department or email.",
    "manager-search":"Search the reporting manager list by name or employee ID.",
    "manager-picker-toggle":"Open the searchable list of reporting managers.",
    "site-filter":"Filter the employee directory by site.",
    "status-filter":"Filter the employee directory by status.",
    "add-employee":"Open the form to add an employee.",
    "asset-add":"Open the form to add an asset."
  };
  const actions={
    "asset-template":"Download a blank Asset Master template in the selected format.",
    "asset-import":"Choose a file format, then select an Asset Master file to import.",
    "asset-export":"Download the current Asset Master records in the selected format.",
    "employee-template":"Download a blank Employee Master template in the selected format.",
    "employee-import":"Choose a file format, then select an Employee Master file to import.",
    "employee-export":"Download the current Employee Master records in the selected format.",
    "asset-row":"Choose an action for this asset."
  };
  const choices={
    "View":"Show the record details and history.","Edit":"Open the record for editing.",
    "Assign":"Assign the in-store asset to an employee.","Return":"Return the asset to store.",
    "Replace":"Replace the assigned asset with an in-store asset.",
    "Transfer site":"Move the in-store asset to another site.",
    "Mark not working":"Move the asset to maintenance.",
    "Return to store":"Mark the asset available in store.",
    "Retire":"Mark the asset retired.","Scrap":"Mark the asset scrapped.",
    "Reactivate Employee":"Restore an exited employee and their saved assignments.",
    "Exit":"Record the employee's exit and handover decisions.",
    "Asset Report (Asset Issue Form)":"Choose the assignment scope for an Asset Issue printout.",
    "Exit Report (Asset Handover Form)":"Open the printable handover report."
  };
  const formats={
    xlsx:"Excel workbook (.xlsx)",xls:"Legacy Excel workbook (.xls)",csv:"Comma-separated text (.csv)",
    xlsm:"Macro-enabled Excel workbook format (.xlsm)",xlsb:"Excel binary workbook (.xlsb)"
  };
  const scopeByForm={
    "asset-form":"asset","employee-form":"employee","asset-entry-form":"entry",
    "exit-form":"exit","asset-action-form":"action","lookup-form":"lookup"
  };
  const selector="input:not([type=hidden]):not([type=file]),select,textarea,summary[data-tooltip],button[data-menu-trigger],button[data-menu-value],button[role=option],button[data-row-action],button[data-add-lookup],button[data-lookup],#manager-picker-toggle,#asset-add,#add-employee";
  function clean(text){return String(text||"").replace(/\s+/g," ").replace(/[*]/g,"").trim();}
  function label(el) {
    const explicit=el.getAttribute("aria-label");if(explicit)return clean(explicit);
    const lab=el.labels?.[0]||el.closest("label");
    if(lab){const copy=lab.cloneNode(true);copy.querySelectorAll("input,select,textarea,button,option").forEach(n=>n.remove());const text=clean(copy.textContent);if(text)return text;}
    return clean(el.placeholder||el.name||el.id||"this field").replace(/[_-]/g," ");
  }
  function describe(el) {
    if(el.dataset.tooltip)return el.dataset.tooltip;
    if(ids[el.id])return ids[el.id];
    if(el.matches("[data-menu-trigger]")){
      const action=el.closest("[data-portal-menu]")?.dataset.menuAction;
      if(actions[action])return actions[action];
    }
    if(el.matches("[data-menu-value]")){
      const value=el.dataset.menuValue,context=el.closest("[data-menu-panel]")?.dataset.tooltipMenu;
      if(context&&context!=="asset-row"&&formats[value]){
        const verb=context.endsWith("template")?"Download a template in":context.endsWith("import")?"Choose a file in":"Export records in";
        return verb+" "+formats[value]+".";
      }
      return choices[value]||"Choose "+value+" for this action.";
    }
    if(el.matches("[data-row-action]"))return choices[clean(el.textContent)]||"Open "+clean(el.textContent)+" for this employee.";
    if(el.matches("[data-manager-id]"))return el.dataset.managerId?"Set this employee as the reporting manager.":"Leave the reporting manager unassigned.";
    if(el.matches("[data-add-lookup],[data-lookup]"))return "Add a missing "+(el.dataset.addLookup||el.dataset.lookup)+" value without leaving this form.";
    if(el.dataset.facilityAction){
      const options={revoke:"Request that this access be disabled.",return:"Record that this item is being returned.",na:"Mark this facility as not applicable."};
      return options[el.dataset.facilityAction]||"Choose the facility action.";
    }
    if(el.hasAttribute("data-exit-disposition"))return el.value==="give"?"Transfer this holding to another employee.":"Return this holding to store.";
    if(el.hasAttribute("data-exit-recipient"))return "Choose the employee who will receive this holding.";
    if(el.name==="assignment_scope"){
      return ({direct:"Print assets assigned directly to this employee.",team:"Print assets held by reporting team members.",both:"Print both direct and team assignments."})[el.value]||"Choose the print scope.";
    }
    if(el.name==="assignment_na")return "Mark this assignment category as not applicable.";
    const scope=scopeByForm[el.closest("form")?.getAttribute("id")],key=el.name||"";
    const hint=fields[scope]?.[key]||fields.lookup[key]||
      (key.startsWith("exit_disposition_")?(el.value==="give"?"Transfer this holding to another employee.":"Return this holding to store."):null);
    if(hint)return hint;
    const text=label(el);
    if(el.matches("select, [role=option]"))return "Choose "+text+" from the available list.";
    if(el.matches("input[type=checkbox],input[type=radio]"))return "Select "+text+" if applicable.";
    if(el.matches("button"))return "Open "+text+".";
    return "Enter "+text+".";
  }
  const tip=document.createElement("div");
  tip.id="portal-field-tooltip";tip.className="portal-field-tooltip";tip.setAttribute("role","tooltip");tip.hidden=true;
  let current=null,previousDescription=null,focused=null,hovered=null,timer=null;
  function hide(){
    if(current){
      if(previousDescription===null)current.removeAttribute("aria-describedby");
      else current.setAttribute("aria-describedby",previousDescription);
    }
    current=null;previousDescription=null;tip.hidden=true;
  }
  function position(){
    if(!current?.isConnected){hide();return;}
    const r=current.getBoundingClientRect();
    if(r.bottom<0||r.top>window.innerHeight||r.right<0||r.left>window.innerWidth){tip.hidden=true;return;}
    tip.hidden=false;
    const w=tip.offsetWidth,h=tip.offsetHeight;
    tip.style.left=Math.max(8,Math.min(r.left,window.innerWidth-w-8))+"px";
    tip.style.top=(r.top-h-8>=8?r.top-h-8:Math.min(r.bottom+8,window.innerHeight-h-8))+"px";
  }
  function show(el){
    if(!el?.isConnected)return;
    if(current!==el){
      hide();current=el;previousDescription=el.getAttribute("aria-describedby");
      const ids=new Set((previousDescription||"").split(/\s+/).filter(Boolean));ids.add(tip.id);
      el.setAttribute("aria-describedby",[...ids].join(" "));
    }
    const parent=el.closest("dialog[open]")||document.body;
    if(tip.parentElement!==parent)parent.append(tip);
    tip.textContent=describe(el);tip.hidden=false;position();
    requestAnimationFrame(()=>{if(current===el)position();});
  }
  function control(target){return target instanceof Element?target.closest(selector):null;}
  document.addEventListener("focusin",e=>{focused=control(e.target);clearTimeout(timer);if(focused)show(focused);else hide();});
  document.addEventListener("focusout",e=>{if(control(e.target)===focused){focused=null;if(!hovered)hide();}});
  document.addEventListener("pointerover",e=>{
    if(e.pointerType==="touch")return;
    const el=control(e.target);if(!el||el===hovered)return;
    hovered=el;clearTimeout(timer);timer=setTimeout(()=>show(el),300);
  });
  document.addEventListener("pointerout",e=>{
    const el=control(e.target);if(!el||el!==hovered||el.contains(e.relatedTarget))return;
    hovered=null;clearTimeout(timer);
    if(focused?.isConnected)show(focused);else hide();
  });
  document.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"){const el=control(e.target);if(el)show(el);else hide();}});
  document.addEventListener("change",e=>{if(control(e.target)&&current===control(e.target))show(current);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){clearTimeout(timer);hide();}});
  window.addEventListener("scroll",()=>{if(current)position();},true);
  window.addEventListener("resize",()=>{if(current)position();});
  document.addEventListener("close",()=>{if(current&&!current.isConnected)hide();},true);
})();
/*============== End of the code ==============*/
