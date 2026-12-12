/*============== Start Code for Employee Master browser preview ==============*/
(() => {
  "use strict";
  // Employee records are kept in this browser only; this script makes no network or database requests.
  const STORAGE_KEY = "ams-employee-master-v3";
  const seed = JSON.parse(document.querySelector("#employee-preview-data").textContent);
  const fields = ["id", "name", "department", "designation", "site", "manager_name", "manager_id", "contact", "email", "status"];
  const labels = ["Employee ID (Legacy)", "Employee Name", "Department", "Designation", "Site/Location", "Reports To Manager Name", "Manager Id", "Contact", "Email", "Status"];
  // Add a visible marker to required columns in downloadable templates; the importer normalizes punctuation.
  const templateLabels = labels.map((label, index) => index < 4 ? `${label} *` : label);
  const $ = selector => document.querySelector(selector);
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char]));
  const normalize = record => ({id:String(record.id ?? record.emp_id ?? ""),name:String(record.name ?? ""),department:String(record.department ?? ""),designation:String(record.designation ?? ""),site:String(record.site ?? ""),manager_name:String(record.manager_name ?? record.manager ?? record.reportsTo ?? ""),manager_id:String(record.manager_id ?? record.managerId ?? ""),contact:String(record.contact ?? ""),email:String(record.email ?? ""),status:String(record.status || "Active")});
  let employees = seed.employees.map(normalize), editingId = null, selectedManagerId = "", sort = {field:"id", direction:1};
  // Browser-local lifecycle records support the Employee Actions menu without a database.
  let assetRecords = [], exitReports = {};
  let departmentOptions = [...new Set(employees.map(row => row.department).filter(Boolean))];
  let designationOptions = [...new Set(employees.map(row => row.designation).filter(Boolean))];
  let siteOptions = [...new Set(employees.map(row => row.site).filter(Boolean))];
  let lookupShortNames = {department:{}, designation:{}, site:{}};
  const form = $("#employee-form"), formDialog = $("#employee-dialog"), profileDialog = $("#profile-dialog");
  // Load this version of browser data, or migrate records from the previous Employee preview key.
  try {
    const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const previous = JSON.parse(localStorage.getItem("ams-employees-preview-v2") || "null");
    if (current && Array.isArray(current.employees)) { employees = current.employees.map(normalize); departmentOptions = Array.isArray(current.departments) ? current.departments : [...new Set(employees.map(row => row.department).filter(Boolean))]; designationOptions = Array.isArray(current.designations) ? current.designations : [...new Set(employees.map(row => row.designation).filter(Boolean))]; siteOptions = Array.isArray(current.sites) ? current.sites : [...new Set(employees.map(row => row.site).filter(Boolean))]; lookupShortNames = current.lookupShortNames && typeof current.lookupShortNames === "object" ? current.lookupShortNames : lookupShortNames; assetRecords = Array.isArray(current.assetRecords) ? current.assetRecords : []; exitReports = current.exitReports && typeof current.exitReports === "object" ? current.exitReports : {}; }
    else if (previous && Array.isArray(previous.employees)) employees = previous.employees.map(normalize);
    else { const legacy = JSON.parse(localStorage.getItem("ams-employees-preview-v1") || "null"); if (Array.isArray(legacy)) employees = legacy.map(normalize); }
  } catch (_) { /* Keep the Django supplied illustrative records if local browser data cannot be read. */ }
  departmentOptions = [...new Set([...departmentOptions, ...employees.map(row => row.department).filter(Boolean)])];
  designationOptions = [...new Set([...designationOptions, ...employees.map(row => row.designation).filter(Boolean)])];
  siteOptions = [...new Set([...siteOptions, ...employees.map(row => row.site).filter(Boolean)])];
  // Persist and repaint the browser-only Employee Master records.
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({employees, departments:departmentOptions, designations:designationOptions, sites:siteOptions, lookupShortNames, assetRecords, exitReports})); } catch (_) { alert("Browser storage is unavailable; changes may not survive refresh."); } render(); }
  // Recalculate the page summary values from current employee records.
  function renderStats() {
    $("#count-total").textContent = employees.length;
    $("#count-active").textContent = employees.filter(row => row.status === "Active").length;
    $("#count-other").textContent = employees.filter(row => row.status !== "Active").length;
    $("#count-sites").textContent = new Set(employees.map(row => row.site.trim()).filter(Boolean)).size;
  }
  // Populate editable list suggestions from employee preview values.
  function renderLookups() {
    const options = (values) => [...new Set(values.map(value => value.trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)).map(value => `<option value="${escapeHtml(value)}"></option>`).join("");
    $("#department-options").innerHTML = options(departmentOptions);
    $("#designation-options").innerHTML = options(designationOptions);
    $("#site-options").innerHTML = options(siteOptions);
  }
  // Render the manager search and alphabetized results inside the single reporting-manager dropdown.
  function renderManagerOptions(searchText="", selectedId=selectedManagerId) {
    const query = searchText.trim().toLowerCase();
    const nameMatches = employees.filter(row => row.name.toLowerCase() === String(form.elements.manager_name.value).toLowerCase());
    const current = employees.find(row => row.id.toLowerCase() === String(selectedId).toLowerCase()) || (nameMatches.length === 1 ? nameMatches[0] : null);
    const candidates = employees.filter(row => row.id !== editingId && (row.status === "Active" || row.id === current?.id)).sort((a,b) => a.name.localeCompare(b.name, undefined, {sensitivity:"base"}) || a.id.localeCompare(b.id, undefined, {numeric:true}));
    const matches = candidates.filter(row => !query || `${row.name} ${row.id}`.toLowerCase().includes(query));
    const selected = candidates.find(row => row.id === selectedId);
    const visible = selected && !matches.some(row => row.id === selected.id) ? [...matches, selected].sort((a,b) => a.name.localeCompare(b.name, undefined, {sensitivity:"base"}) || a.id.localeCompare(b.id, undefined, {numeric:true})) : matches;
    selectedManagerId = selected?.id || selectedId || "";
    $("#manager-options").innerHTML = `<button type="button" class="emp-manager-option ${selected?"":"selected"}" role="option" aria-selected="${selected?"false":"true"}" data-manager-id="">(None - top level)</button>` + visible.map(row => `<button type="button" class="emp-manager-option ${row.id===selected?.id?"selected":""}" role="option" aria-selected="${row.id===selected?.id}" data-manager-id="${escapeHtml(row.id)}">${escapeHtml(row.name)} <small>${escapeHtml(row.id)}</small></button>`).join("");
    $("#manager-picker-toggle").textContent = selected ? `${selected.name} · ${selected.id}` : (form.elements.manager_name.value || "Choose reporting manager");
  }
  $("#manager-picker-toggle").addEventListener("click", () => {
    const menu = $("#manager-picker-menu"), opening = menu.hidden;
    menu.hidden = !opening; $("#manager-picker-toggle").setAttribute("aria-expanded", String(opening));
    if (opening) { $("#manager-search").value = ""; renderManagerOptions("", selectedManagerId); $("#manager-search").focus(); }
  });
  $("#manager-search").addEventListener("input", event => renderManagerOptions(event.target.value, selectedManagerId));
  $("#manager-options").addEventListener("click", event => {
    const option = event.target.closest("[data-manager-id]"); if (!option) return;
    selectedManagerId = option.dataset.managerId;
    const manager = employees.find(row => row.id === selectedManagerId);
    form.elements.manager_name.value = manager?.name || "";
    form.elements.manager_id.value = manager?.id || "";
    $("#manager-picker-menu").hidden = true; $("#manager-picker-toggle").setAttribute("aria-expanded", "false");
    $("#manager-search").value = ""; renderManagerOptions("", selectedManagerId);
  });
  $("#manager-picker").addEventListener("keydown", event => {
    if (event.key === "Escape") { $("#manager-picker-menu").hidden = true; $("#manager-picker-toggle").setAttribute("aria-expanded", "false"); $("#manager-picker-toggle").focus(); }
  });
  document.addEventListener("click", event => {
    if (!$("#manager-picker").contains(event.target)) { $("#manager-picker-menu").hidden = true; $("#manager-picker-toggle").setAttribute("aria-expanded", "false"); }
  });  // Render the employee master table with text search, field filters, and column sorting.
  //============== Start Code for Own and Team assignment counts ==============
  // Count direct asset records now; extend this array with mobile, SIM, and other assignment stores when those pages are built.
  function getAssignmentCounts(employee) {
    const ownId = employee.id.toLowerCase();
    const ownAssets = assetRecords.filter(record => String(record.employee_id || "").toLowerCase() === ownId);
    const teamIds = new Set();
    const managerIdFor = report => {
      const byId = employees.find(candidate => candidate.id.toLowerCase() === String(report.manager_id || "").toLowerCase());
      if (byId) return byId.id.toLowerCase();
      const byName = employees.filter(candidate => candidate.name.toLowerCase() === String(report.manager_name || "").trim().toLowerCase());
      return byName.length === 1 ? byName[0].id.toLowerCase() : "";
    };
    const visitReports = managerId => employees.forEach(report => {
      const reportId = report.id.toLowerCase();
      if (reportId !== ownId && !teamIds.has(reportId) && managerIdFor(report) === managerId) {
        teamIds.add(reportId);
        visitReports(reportId);
      }
    });
    visitReports(ownId);
    const teamAssets = assetRecords.filter(record => teamIds.has(String(record.employee_id || "").toLowerCase()));
    return {
      owns:ownAssets.length,
      team:teamAssets.length,
      ownAssets,
      teamAssets,
      ownCategories:{Assets:ownAssets.length, Mobile:0, "SIM Card":0, Other:0},
      teamCategories:{Assets:teamAssets.length, Mobile:0, "SIM Card":0, Other:0}
    };
  }
  // Build the profile view from employee fields and available preview assignment records.
  function openEmployeeProfile(employee) {
    const counts = getAssignmentCounts(employee);
    const initials = employee.name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "EM";
    $("#profile-avatar").textContent = initials;
    $("#profile-name").textContent = employee.name;
    $("#profile-subtitle").textContent = [employee.designation, employee.department].filter(Boolean).join(" · ") || "Employee";
    $("#profile-status").textContent = employee.status;
    $("#profile-status").className = `emp-status ${employee.status === "Active" ? "" : "exited"}`;
    const profileFields = [
      ["Employee ID", employee.id], ["Department", employee.department], ["Site / Location", employee.site],
      ["Designation", employee.designation], ["Reports To", employee.manager_name], ["Manager ID", employee.manager_id],
      ["Contact Number", employee.contact], ["Email ID", employee.email]
    ];
    $("#profile-details").innerHTML = profileFields.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "—")}</dd></div>`).join("");
    const countGroup = (title, categoryCounts) => `<section class="emp-profile-count-group"><h4>${escapeHtml(title)}</h4><div class="emp-profile-count-grid">${Object.entries(categoryCounts).map(([label, count]) => `<article><span>${escapeHtml(label)}</span><b>${count}</b></article>`).join("")}</div></section>`;
    $("#profile-assignment-summary").innerHTML = `<h3>Assignment Summary</h3>${countGroup("OWN", counts.ownCategories)}${countGroup("TEAM", counts.teamCategories)}<p class="emp-profile-future-note">Mobile, SIM Card, and Other counts will populate when those assignment workflows are added.</p>`;
    const renderAssetList = (title, records, showOwner) => `<section class="emp-profile-asset-group"><h4>${escapeHtml(title)} <span>${records.length}</span></h4>${records.length ? `<ul>${records.map(record => {
      const owner = employees.find(person => person.id.toLowerCase() === String(record.employee_id || "").toLowerCase());
      const title = [record.asset_id, record.asset_name].filter(Boolean).join(" · ") || "Asset details not provided";
      const details = [record.category, record.issue_date ? `Issued ${record.issue_date}` : "", record.accessories ? `Includes ${record.accessories}` : "", record.notes].filter(Boolean).join(" · ");
      return `<li><div><b>${escapeHtml(title)}</b>${showOwner ? `<small>Assigned to ${escapeHtml(owner?.name || record.employee_name || "Team member")}</small>` : ""}${details ? `<small>${escapeHtml(details)}</small>` : ""}</div><span class="emp-profile-assigned">Assigned</span></li>`;
    }).join("")}</ul>` : `<p class="emp-profile-empty">No asset entries are available in this browser preview.</p>`}</section>`;
    $("#profile-assignment-details").innerHTML = `<h3>Assignment Details</h3>${renderAssetList("Assets Owned", counts.ownAssets, false)}${renderAssetList("Assets Owned by Team", counts.teamAssets, true)}`;
    profileDialog.showModal();
  }
  //============== End Code for Own and Team assignment counts ==============
  // Render the employee master table with text search, field filters, and column sorting.
  function render() {
    renderStats(); renderLookups(); renderManagerOptions($("#manager-search").value, selectedManagerId);
    const query = $("#employee-search").value.trim().toLowerCase(), site = $("#site-filter").value, status = $("#status-filter").value;
    const visible = employees.filter(row => (!query || fields.map(key => row[key]).join(" ").toLowerCase().includes(query)) && (!site || row.site === site) && (!status || row.status === status));
    visible.sort((a,b) => a[sort.field].localeCompare(b[sort.field], undefined, {numeric:true,sensitivity:"base"}) * sort.direction);
    $("#employee-results").textContent = `Showing ${visible.length} of ${employees.length}`;
    $("#employee-rows").innerHTML = visible.length ? visible.map(row => {
      const counts = getAssignmentCounts(row);
      return `<tr><td>${escapeHtml(row.id)}</td><td><b>${escapeHtml(row.name)}</b></td><td>${escapeHtml(row.department)}</td><td>${escapeHtml(row.designation)}</td><td>${escapeHtml(row.site || "—")}</td><td>${escapeHtml(row.manager_name || "—")}</td><td>${escapeHtml(row.manager_id || "—")}</td><td>${escapeHtml(row.contact || "—")}</td><td>${escapeHtml(row.email || "—")}</td><td class="emp-assignment-count" title="Current browser-preview asset records assigned directly to this employee">${counts.owns}</td><td class="emp-assignment-count" title="Current browser-preview asset records assigned to this employee's reporting team">${counts.team}</td><td><span class="emp-status ${row.status === "Active" ? "" : "exited"}">${escapeHtml(row.status)}</span></td><td><div class="emp-row-actions"><button type="button" class="emp-action-toggle" data-action-toggle="${escapeHtml(row.id)}" aria-haspopup="menu" aria-expanded="false">Actions <span aria-hidden="true">⌄</span></button><div class="emp-action-menu" data-action-menu="${escapeHtml(row.id)}" role="menu" hidden><button type="button" role="menuitem" data-row-action="view" data-employee-id="${escapeHtml(row.id)}">View</button><button type="button" role="menuitem" data-row-action="edit" data-employee-id="${escapeHtml(row.id)}">Edit</button>${row.status === "Exited" ? `<button type="button" role="menuitem" data-row-action="exit-report" data-employee-id="${escapeHtml(row.id)}">Exit Report (Asset Handover Form)</button>` : row.status === "Active" ? `<button type="button" role="menuitem" data-row-action="asset-report" data-employee-id="${escapeHtml(row.id)}">Asset Report (Asset Issue Form)</button><button type="button" role="menuitem" class="danger" data-row-action="exit" data-employee-id="${escapeHtml(row.id)}">Exit</button>` : `<button type="button" role="menuitem" class="danger" data-row-action="exit" data-employee-id="${escapeHtml(row.id)}">Exit</button>`}</div></div></td></tr>`;
    }).join("") : '<tr><td colspan="13" class="emp-empty">No employee records match these filters.</td></tr>';
    // Size the inner scroller to the table heading plus five rendered records.
    const tableWrap = $(".emp-table-wrap"), tableHead = $(".emp-master-table thead");
    const firstFiveRows = Array.from($("#employee-rows").rows).slice(0, 5);
    const scrollChrome = tableWrap.offsetHeight - tableWrap.clientHeight;
    const fiveRowHeight = tableHead.getBoundingClientRect().height + firstFiveRows.reduce((total, row) => total + row.getBoundingClientRect().height, 0) + scrollChrome + 2;
    tableWrap.style.maxHeight = `${Math.ceil(fiveRowHeight)}px`;
    tableWrap.scrollTop = 0;
  }
  // Open the master form with either blank fields or the selected employee record.
  function openForm(id=null) {
    editingId = id; form.reset(); $("#form-error").classList.remove("visible"); document.querySelectorAll("[data-lookup-editor]").forEach(editor => editor.hidden = true); document.querySelectorAll("[data-lookup-value], [data-lookup-short]").forEach(input => input.value = ""); document.querySelectorAll("[data-lookup-error]").forEach(error => error.textContent = "");
    const record = id ? employees.find(row => row.id === id) : null;
    $("#dialog-title").textContent = record ? "Edit employee" : "Add employee";
    $("#emp-status-section").hidden = !record;
    form.elements.status.required = Boolean(record);
    fields.forEach(key => { if (key !== "id" && key !== "manager_name" && key !== "manager_id") form.elements[key].value = record?.[key] ?? (key === "status" ? "Active" : ""); else if (key === "id") form.elements[key].value = record?.id || ""; });
    $("#manager-search").value = "";
    $("#manager-picker-menu").hidden = true; $("#manager-picker-toggle").setAttribute("aria-expanded", "false");
    selectedManagerId = "";
    const managerNameMatches = record ? employees.filter(row => row.name.toLowerCase() === String(record.manager_name || "").toLowerCase()) : [];
    const linkedManager = record ? employees.find(row => row.id.toLowerCase() === String(record.manager_id || "").toLowerCase()) || (managerNameMatches.length === 1 ? managerNameMatches[0] : null) : null;
    form.elements.manager_name.value = linkedManager?.name || record?.manager_name || "";
    form.elements.manager_id.value = linkedManager?.id || record?.manager_id || "";
    selectedManagerId = linkedManager?.id || record?.manager_id || "";
    renderManagerOptions("", selectedManagerId);
    form.elements.id.disabled = false; formDialog.showModal();
  }
  // Save a complete, validated record; Employee ID stays user-editable and unique.
  form.addEventListener("submit", event => {
    event.preventDefault();
    const values = Object.fromEntries(fields.map(key => [key, String(new FormData(form).get(key) ?? "").trim()]));
    const selectedManager = employees.find(row => row.id === selectedManagerId);
    if (selectedManager) { values.manager_name = selectedManager.name; values.manager_id = selectedManager.id; }
    const error = $("#form-error");
    values.status = editingId ? values.status : "Active";
    if (fields.slice(0,4).some(key => !values[key]) || (editingId && !values.status)) { error.textContent = "Employee ID (Legacy), Employee Name, Department, and Designation are required."; error.classList.add("visible"); return; }
    if (employees.some(row => row.id.toLowerCase() === values.id.toLowerCase() && row.id !== editingId)) { error.textContent = "This Employee ID (Legacy) is already in the master."; error.classList.add("visible"); return; }
    if (!departmentOptions.some(value => value.toLowerCase() === values.department.toLowerCase())) departmentOptions.push(values.department);
    if (!designationOptions.some(value => value.toLowerCase() === values.designation.toLowerCase())) designationOptions.push(values.designation);
    if (values.site && !siteOptions.some(value => value.toLowerCase() === values.site.toLowerCase())) siteOptions.push(values.site);
    if (editingId) { const index = employees.findIndex(row => row.id === editingId); employees[index] = values; }
    else employees.unshift(values);
    sort = {field:"id", direction:1}; save(); formDialog.close();
  });
  // Register the employee form and inline lookup controls.
  function downloadCsv(rows, filename) {
    const csv = rows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff", csv], {type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
  }
  // Build and download an Excel workbook using the local SheetJS library.
  function downloadWorkbook(sheets, filename, extension) {
    if (!window.XLSX) { alert("Excel support is unavailable. Use the CSV option."); return; }
    const workbook = XLSX.utils.book_new();
    sheets.forEach(({name, rows}) => XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), name));
    XLSX.writeFile(workbook, filename, {bookType:workbookType(extension)});
  }  const exportRows = () => [labels, ...employees.map(row => fields.map(key => row[key]))];
  // Convert a selected Excel extension to the workbook type understood by the bundled SheetJS library.
  const workbookType = extension => extension === "xls" ? "biff8" : extension;
  // Parse CSV including quoted commas and escaped quote characters.
  function parseCsv(text) {
    const rows=[]; let row=[], cell="", quoted=false;
    for(let i=0;i<text.length;i++){const char=text[i];if(char==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++;}else if(char==='"')quoted=!quoted;else if(char===","&&!quoted){row.push(cell);cell="";}else if((char==="\n"||char==="\r")&&!quoted){row.push(cell);if(row.some(value=>value.trim()))rows.push(row);row=[];cell="";if(char==="\r"&&text[i+1]==="\n")i++;}else cell+=char;}
    row.push(cell);if(row.some(value=>value.trim()))rows.push(row);return rows;
  }
  // Import CSV or Excel rows by matching the new Employee Master field labels.
  function importRows(matrix) {
    if (!matrix.length) return;
    const keyOf = value => String(value || "").replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const heading = matrix[0].map(keyOf);
    const aliases = {id:["Employee ID","employeeId","empId","emp_id"],name:["Full Name","fullName"],department:["dept"],manager_name:["Reports To","Reports To Manager","Manager Name","reportsTo","managerName","reports_to"],manager_id:["Manager ID","Manager Employee ID","managerId","manager_id","managerID"]};
    const indices = fields.map((key,index) => { const names=[labels[index],key,...(aliases[key]||[])]; return names.map(keyOf).map(name=>heading.indexOf(name)).find(position=>position>=0) ?? -1; });
    if (indices.slice(0,4).some(position=>position<0)) { alert("Template columns required: Employee ID (Legacy), Employee Name, Department, and Designation."); return; }
    const seen=new Set(), errors=[], incoming=[];
    matrix.slice(1).forEach((values,index)=>{
      const record={}; fields.forEach((key,i)=>record[key]=indices[i]<0?"":String(values[indices[i]]??"").trim());
      const rowNumber=index+2;
      if(fields.slice(0,4).some(key=>!record[key])){errors.push(`Row ${rowNumber}: a required field is missing.`);return;}
      if(seen.has(record.id.toLowerCase())){errors.push(`Row ${rowNumber}: duplicate Employee ID in this file.`);return;}
      seen.add(record.id.toLowerCase());
      if(!["active","inactive","exited"].includes(record.status.toLowerCase()))record.status="Active";
      else record.status=record.status[0].toUpperCase()+record.status.slice(1).toLowerCase();
      incoming.push(record);
    });
    // Upsert the whole batch before resolving references so a manager can appear after their direct reports.
    incoming.forEach(record=>{
      const existing=employees.findIndex(row=>row.id.toLowerCase()===record.id.toLowerCase());
      if(existing>=0)employees[existing]=record; else employees.push(record);
      if(!departmentOptions.some(value=>value.toLowerCase()===record.department.toLowerCase()))departmentOptions.push(record.department);
      if(!designationOptions.some(value=>value.toLowerCase()===record.designation.toLowerCase()))designationOptions.push(record.designation);
      if(record.site&&!siteOptions.some(value=>value.toLowerCase()===record.site.toLowerCase()))siteOptions.push(record.site);
    });
    // Resolve manager IDs first, then names, against the complete directory; unresolved values remain for later imports.
    employees.forEach(person=>{
      const referenceId=String(person.manager_id||"").trim(), referenceName=String(person.manager_name||"").trim();
      const managerById=(referenceId&&employees.find(row=>row.id.toLowerCase()===referenceId.toLowerCase()&&row.id.toLowerCase()!==person.id.toLowerCase()))||(referenceName&&employees.find(row=>row.id.toLowerCase()===referenceName.toLowerCase()&&row.id.toLowerCase()!==person.id.toLowerCase()));
      const managerNameMatches=referenceName?employees.filter(row=>row.name.toLowerCase()===referenceName.toLowerCase()&&row.id.toLowerCase()!==person.id.toLowerCase()):[];
      const manager=managerById||(managerNameMatches.length===1?managerNameMatches[0]:null);
      if(manager){person.manager_name=manager.name;person.manager_id=manager.id;}
    });
    // Return the directory to ascending Employee ID order after import.
    sort = {field:"id", direction:1};
    save();
    $("#import-report-content").innerHTML=`<p>Imported or updated ${incoming.length} employee record(s).</p>${errors.length?`<ul>${errors.map(message=>`<li>${escapeHtml(message)}</li>`).join("")}</ul>`:"<p>No row errors.</p>"}`;
    $("#import-report-dialog").showModal();
  }  // Wire search, filters, sorting, employee actions, template downloads, and imports/exports.
  $("#add-employee").addEventListener("click",()=>openForm());
  // Add reusable department, designation, or site suggestions from the employee form.
  function saveLookup(kind) {
    const input = document.querySelector(`[data-lookup-value="${kind}"]`);
    const editor = document.querySelector(`[data-lookup-editor="${kind}"]`);
    const error = document.querySelector(`[data-lookup-error="${kind}"]`);
    const shortInput = document.querySelector(`[data-lookup-short="${kind}"]`);
    const values = kind === "department" ? departmentOptions : kind === "designation" ? designationOptions : siteOptions;
    const value = input.value.trim();
    const shortName = shortInput.value.trim().toUpperCase();
    if (!value) { error.textContent = "Enter the full name."; input.focus(); return; }
    if (!/^[A-Z0-9]{2,5}$/.test(shortName)) { error.textContent = "Short Name must be 2–5 letters or numbers."; shortInput.focus(); return; }
    const existing = values.find(item => item.toLowerCase() === value.toLowerCase());
    const selected = existing || value;
    const codeOwner = Object.entries(lookupShortNames[kind] || {}).find(([name, code]) => code.toUpperCase() === shortName && name.toLowerCase() !== selected.toLowerCase());
    if (codeOwner) { error.textContent = "This Short Name is already used for another entry."; shortInput.focus(); return; }
    if (!existing) values.push(value);
    lookupShortNames[kind][selected] = shortName;
    form.elements[kind].value = selected;
    editor.hidden = true; input.value = ""; shortInput.value = ""; error.textContent = "";
    save(); form.elements[kind].focus();
  }  document.querySelectorAll("[data-add-lookup]").forEach(button => button.addEventListener("click", () => {
    const kind = button.dataset.addLookup;
    const editor = document.querySelector(`[data-lookup-editor="${kind}"]`);
    editor.hidden = false;
    editor.querySelector("input").focus();
  }));
  document.querySelectorAll("[data-save-lookup]").forEach(button => button.addEventListener("click", () => saveLookup(button.dataset.saveLookup)));
  document.querySelectorAll("[data-cancel-lookup]").forEach(button => button.addEventListener("click", () => {
    const kind = button.dataset.cancelLookup;
    document.querySelector(`[data-lookup-editor="${kind}"]`).hidden = true;
    document.querySelector(`[data-lookup-value="${kind}"]`).value = "";
    document.querySelector(`[data-lookup-error="${kind}"]`).textContent = "";
  }));
  form.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches("[data-lookup-value], [data-lookup-short]")) {
      event.preventDefault(); saveLookup(event.target.dataset.lookupValue || event.target.dataset.lookupShort);
    }
  });  $("#employee-search").addEventListener("input",render); $("#site-filter").addEventListener("change",render); $("#status-filter").addEventListener("change",render);
  
  document.querySelectorAll("[data-sort]").forEach(button=>button.addEventListener("click",()=>{const field=button.dataset.sort;sort={field,direction:sort.field===field?-sort.direction:1};render();}));
  $("#clear-filters").addEventListener("click",()=>{$("#employee-search").value="";$("#site-filter").value="";$("#status-filter").value="";render();});
  //============== Start Code for Employee row Actions menu and browser-local lifecycle records ==============
  // Close open row menus when users click outside the Actions control.
  document.addEventListener("click", event => { if (!event.target.closest(".emp-row-actions, .emp-action-menu")) closeActionMenus(); });
  // Handle all row actions through one event listener so regenerated rows keep working.
  document.addEventListener("click",event=>{
    const button=event.target.closest("button"); if(!button)return;
    if(button.dataset.actionToggle){toggleActionMenu(button);return;}
    const action=button.dataset.rowAction, id=button.dataset.employeeId; if(!action||!id)return;
    closeActionMenus();
    const row=employees.find(item=>item.id===id); if(!row)return;
    if(action==="edit"){openForm(id);return;}
    if(action==="view"){openEmployeeProfile(row);return;}
    if(action==="asset-report"){openAssetReport(row);return;}
    if(action==="exit"){openExitForm(row);return;}
    if(action==="exit-report"){openExitReport(row);return;}
  });
  // Close any row menu and keep its trigger's accessible state in sync.
  function closeActionMenus(){document.querySelectorAll("[data-action-menu]").forEach(menu=>{menu.hidden=true;menu.style.position="";menu.style.left="";menu.style.top="";menu.style.width="";menu.style.zIndex="";const trigger=document.querySelector(`[data-action-toggle="${CSS.escape(menu.dataset.actionMenu)}"]`);if(trigger){trigger.setAttribute("aria-expanded","false");trigger.closest(".emp-row-actions").appendChild(menu);}});}
  // Toggle a single employee row menu while closing any other open menu.
  function toggleActionMenu(trigger){const menu=document.querySelector(`[data-action-menu="${CSS.escape(trigger.dataset.actionToggle)}"]`);if(!menu)return;const opening=menu.hidden;closeActionMenus();menu.hidden=!opening;trigger.setAttribute("aria-expanded",String(opening));if(opening){document.body.appendChild(menu);const box=trigger.getBoundingClientRect();const width=Math.min(menu.offsetWidth||210,window.innerWidth-16);menu.style.position="fixed";menu.style.width=`${width}px`;menu.style.zIndex="1000";const height=menu.offsetHeight||150;const left=Math.max(8,Math.min(box.right-width,window.innerWidth-width-8));let top=box.bottom+5;if(top+height>window.innerHeight-8)top=Math.max(8,box.top-height-5);menu.style.left=`${left}px`;menu.style.top=`${top}px`;}}
  // Open the local Asset Issue form and show the existing asset entries for this employee.
  function openAssetReport(row){if(row.status!=="Active"){alert("Asset Report (Asset Issue Form) is available for Active employees only.");return;}const assetForm=$("#asset-report-form");assetForm.reset();assetForm.elements.issue_date.value=new Date().toISOString().slice(0,10);assetForm.dataset.employeeId=row.id;$("#asset-report-employee").textContent=`${row.name} · ${row.id}`;const records=assetRecords.filter(item=>item.employee_id===row.id);$("#asset-report-history").innerHTML=records.length?`<h3>Previously recorded assets</h3><ul class="emp-hold-list">${records.map(item=>`<li><b>${escapeHtml(item.asset_name)}</b>${item.asset_id?` · ${escapeHtml(item.asset_id)}`:""}<small>Issued ${escapeHtml(item.issue_date||"—")}</small></li>`).join("")}</ul>`:"<p class=\"emp-action-note\">No asset entries have been recorded for this employee yet.</p>";$("#asset-report-dialog").showModal();}
  // Save an issued asset in browser-local preview data; this does not contact a database.
  $("#asset-report-form").addEventListener("submit",event=>{event.preventDefault();const record=employees.find(item=>item.id===event.currentTarget.dataset.employeeId);if(!record)return;const data=Object.fromEntries(new FormData(event.currentTarget));assetRecords.push({record_id:`AR-${Date.now()}`,employee_id:record.id,employee_name:record.name,...Object.fromEntries(Object.entries(data).map(([key,value])=>[key,String(value).trim()]))});save();$("#asset-report-dialog").close();});
  // Open exit confirmation with a current date and the selected employee context.
  function openExitForm(row){if(row.status==="Exited"){openExitReport(row);return;}const exitForm=$("#exit-form");exitForm.reset();exitForm.dataset.employeeId=row.id;exitForm.elements.exit_date.value=new Date().toISOString().slice(0,10);$("#exit-employee").textContent=`${row.name} · ${row.id}`;$("#exit-dialog").showModal();}
  // Mark an employee exited and preserve a snapshot of the asset records for handover reporting.
  $("#exit-form").addEventListener("submit",event=>{event.preventDefault();const employee=employees.find(item=>item.id===event.currentTarget.dataset.employeeId);if(!employee)return;const data=Object.fromEntries(new FormData(event.currentTarget));const holdings=assetRecords.filter(item=>item.employee_id===employee.id).map(item=>({...item}));exitReports[employee.id]={employee_id:employee.id,employee_name:employee.name,department:employee.department,designation:employee.designation,site:employee.site,exit_date:String(data.exit_date),reason:String(data.reason).trim(),remarks:String(data.remarks).trim(),assets:holdings,recorded_at:new Date().toISOString()};employee.status="Exited";save();$("#exit-dialog").close();});
  // Render the saved exit snapshot as the post-exit Asset Handover Form report.
  function openExitReport(employee){const report=exitReports[employee.id];$("#exit-report-title").textContent=`Exit Report · ${employee.name}`;$("#exit-report-content").innerHTML=report?`<dl class="emp-profile-grid"><div><dt>Employee ID</dt><dd>${escapeHtml(report.employee_id)}</dd></div><div><dt>Employee Name</dt><dd>${escapeHtml(report.employee_name)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(report.department)}</dd></div><div><dt>Designation</dt><dd>${escapeHtml(report.designation)}</dd></div><div><dt>Site / Location</dt><dd>${escapeHtml(report.site||"—")}</dd></div><div><dt>Exit Date</dt><dd>${escapeHtml(report.exit_date)}</dd></div><div><dt>Exit Reason</dt><dd>${escapeHtml(report.reason||"—")}</dd></div><div><dt>Handover Remarks</dt><dd>${escapeHtml(report.remarks||"—")}</dd></div></dl><h3>Asset handover snapshot</h3>${report.assets.length?`<ul class="emp-hold-list">${report.assets.map(item=>`<li><b>${escapeHtml(item.asset_name)}</b>${item.asset_id?` · ${escapeHtml(item.asset_id)}`:""}<small>${escapeHtml(item.category||"Asset")} · issued ${escapeHtml(item.issue_date||"—")}${item.accessories?` · Includes: ${escapeHtml(item.accessories)}`:""}</small>${item.notes?`<small>${escapeHtml(item.notes)}</small>`:""}</li>`).join("")}</ul>`:"<p>No issued asset records were saved at the time of exit.</p>"}`:`<p class="emp-action-note">This employee is marked Exited, but no exit snapshot was captured. Use the Exit action before changing status to Exited to create a complete report.</p>`;$("#exit-report-dialog").showModal();}
  // Close the lifecycle dialogs from their close and cancel controls.
  document.querySelectorAll("[data-close-action]").forEach(button=>button.addEventListener("click",()=>button.closest("dialog").close()));
  // Allow keyboard users to dismiss the floating employee row menu.
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeActionMenus();});
  //============== End Code for Employee row Actions menu and browser-local lifecycle records ==============
  document.querySelectorAll("[data-close-dialog]").forEach(button=>button.addEventListener("click",()=>formDialog.close()));document.querySelectorAll("[data-close-profile]").forEach(button=>button.addEventListener("click",()=>profileDialog.close()));document.querySelectorAll("[data-close-import-report]").forEach(button=>button.addEventListener("click",()=>$("#import-report-dialog").close()));
  // Download an import-ready template; Excel files include a second sheet with field guidance.
  $("#template-employees").addEventListener("click",()=>{
    const extension=$("#template-format").value;
    if(extension==="csv"){downloadCsv([templateLabels],"employee-master-template.csv");return;}
    const guide=[["Employee Master template guide"],["Asterisk (*) marks a required column; fill these fields first."],["Prepare employee records on the first sheet named Employee Master."],["Required: Employee ID (Legacy), Employee Name, Department, and Designation."],["Optional: Site / Location, Reports To Manager Name, Manager Id, Contact, Email, and Status."],["Leave optional cells blank when unknown. Missing or blank Status is set to Active."],["Do not rename the first row's column headings or add extra heading rows."],["This portal currently stores imported data in this browser only."]];
    downloadWorkbook([{name:"Employee Master",rows:[templateLabels]},{name:"Read Me",rows:guide}],`employee-master-template.${extension}`,extension);
  });
  // Export every employee currently in this browser's preview data in the selected format.
  $("#export-employees").addEventListener("click",()=>{
    const extension=$("#export-format").value;
    if(extension==="csv"){downloadCsv(exportRows(),"employee-master-export.csv");return;}
    downloadWorkbook([{name:"Employee Master",rows:exportRows()}],`employee-master-export.${extension}`,extension);
  });  $("#import-employees").addEventListener("change",async event=>{const file=event.target.files[0];if(!file)return;try{let matrix;if(/\.csv$/i.test(file.name))matrix=parseCsv(await file.text());else if(window.XLSX){const workbook=XLSX.read(await file.arrayBuffer(),{type:"array",cellText:true,cellDates:false});const firstSheet=workbook.Sheets[workbook.SheetNames[0]];matrix=XLSX.utils.sheet_to_json(firstSheet,{header:1,defval:"",raw:false});}else throw new Error("Excel support is unavailable. Please import CSV.");importRows(matrix);}catch(error){alert(error.message);}finally{event.target.value="";}});
  // Render records after setup and establish the current employee totals.
  render();
})();
/*============== End of the code ==============*/






