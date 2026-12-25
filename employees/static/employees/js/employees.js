/*============== Start Code for Employee Master browser preview ==============*/
(() => {
  "use strict";
  // Employee records are kept in this browser only; this script makes no network or database requests.
  const STORAGE_KEY = "ams-employee-master-v3";
  //-------------- Start Code for removing the retired email remark -----------------
  // Remove only the specified sentence while keeping other handover remarks.
  function cleanHandoverRemarks(value){
    const original=String(value??"");
    const cleaned=original.replace(/(?:Exit\s*\/\s*Handover\s+Remarks:\s*)?Back up the employee[’']s email for safety and security\.\s+Once the backup is complete and the HOD confirms, reset the email password and two-step authentication, then revoke email access\./gi,"");
    return cleaned===original?original:cleaned.trim();
  }
  function cleanSavedHandoverRemarks(reports){
    let changed=false;
    function clean(report){
      if(!report||typeof report!=="object")return;
      if(typeof report.remarks==="string"){
        const cleaned=cleanHandoverRemarks(report.remarks);
        if(cleaned!==report.remarks){report.remarks=cleaned;changed=true;}
      }
      if(Array.isArray(report.prior_exit_snapshots))report.prior_exit_snapshots.forEach(clean);
    }
    if(reports&&typeof reports==="object")Object.values(reports).forEach(clean);
    return changed;
  }
  //-------------- End of the code -------------------


  const seed = JSON.parse(document.querySelector("#employee-preview-data").textContent);
  const fields = ["id", "name", "department", "designation", "site", "manager_name", "manager_id", "contact", "email", "status"];
  const labels = ["Employee ID (Legacy)", "Employee Name", "Department", "Designation", "Site/Location", "Reports To Manager Name", "Manager Id", "Contact", "Email", "Status"];
  // Add a visible marker to required columns in downloadable templates; the importer normalizes punctuation.
  const templateLabels = labels.map((label, index) => index < 4 ? `${label} *` : label);
  //-------------- Start Code for DOM selector helpers -----------------
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  //-------------- End Code for DOM selector helpers -------------------
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[char]));
  const normalize = record => ({id:String(record.id ?? record.emp_id ?? ""),name:String(record.name ?? ""),department:String(record.department ?? ""),designation:String(record.designation ?? ""),site:String(record.site ?? ""),manager_name:String(record.manager_name ?? record.manager ?? record.reportsTo ?? ""),manager_id:String(record.manager_id ?? record.managerId ?? ""),contact:String(record.contact ?? ""),email:String(record.email ?? ""),status:String(record.status || "Active"),facility_assignments:Array.isArray(record.facility_assignments)?record.facility_assignments.map(item=>typeof item==="string"?{name:item,status:"Active"}:{...item}):[]});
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
    const storedEmployeeData=localStorage.getItem(STORAGE_KEY);
    const current=JSON.parse(storedEmployeeData||"null");
    if(current&&cleanSavedHandoverRemarks(current.exitReports)){
      try{
        if(localStorage.getItem(STORAGE_KEY)===storedEmployeeData)
          localStorage.setItem(STORAGE_KEY,JSON.stringify(current));
      }catch(error){console.warn("The updated handover remarks could not be saved.",error);}
    }
    const previous = JSON.parse(localStorage.getItem("ams-employees-preview-v2") || "null");
    if (current && Array.isArray(current.employees)) { employees = current.employees.map(normalize); departmentOptions = Array.isArray(current.departments) ? current.departments : [...new Set(employees.map(row => row.department).filter(Boolean))]; designationOptions = Array.isArray(current.designations) ? current.designations : [...new Set(employees.map(row => row.designation).filter(Boolean))]; siteOptions = Array.isArray(current.sites) ? current.sites : [...new Set(employees.map(row => row.site).filter(Boolean))]; lookupShortNames = current.lookupShortNames && typeof current.lookupShortNames === "object" ? current.lookupShortNames : lookupShortNames; assetRecords = Array.isArray(current.assetRecords) ? current.assetRecords : []; exitReports = current.exitReports && typeof current.exitReports === "object" ? current.exitReports : {}; }
    else if (previous && Array.isArray(previous.employees)) employees = previous.employees.map(normalize);
    else { const legacy = JSON.parse(localStorage.getItem("ams-employees-preview-v1") || "null"); if (Array.isArray(legacy)) employees = legacy.map(normalize); }
  } catch (_) { /* Keep the Django supplied illustrative records if local browser data cannot be read. */ }
  departmentOptions = [...new Set([...departmentOptions, ...employees.map(row => row.department).filter(Boolean)])];
  designationOptions = [...new Set([...designationOptions, ...employees.map(row => row.designation).filter(Boolean)])];
  siteOptions = [...new Set([...siteOptions, ...employees.map(row => row.site).filter(Boolean)])];
  // Persist and repaint the browser-only Employee Master records.
  function save({silent=false}={}) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({employees, departments:departmentOptions, designations:designationOptions, sites:siteOptions, lookupShortNames, assetRecords, exitReports}));
    } catch (error) {
      console.error("Employee data could not be saved.", error);
      // Restore the last successfully loaded database state after a failed save.
      try {
        const stored=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null")||{};
        employees=(stored.employees||seed.employees).map(normalize);
        departmentOptions=stored.departments||[];
        designationOptions=stored.designations||[];
        siteOptions=stored.sites||[];
        lookupShortNames=stored.lookupShortNames||{department:{},designation:{},site:{}};
        assetRecords=stored.assetRecords||[];exitReports=stored.exitReports||{};
        render();
      } catch (_) {}
      if (!silent) alert(error.message||"Employee data could not be saved.");
      return false;
    }
    render();
    return true;
  }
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
  // Resolve the current display suffix without changing the permanent assignment link.
  function formatAssetRecordId(record) {
    const person=employees.find(p=>String(p.id).toLowerCase()===String(record.employee_id||"").toLowerCase());
    return AmsAssetIds.recordDisplayId(record,person,lookupShortNames);
  }
  function categoryCounts(records){
    const counts={Assets:0,Mobile:0,"SIM Card":0,Other:0};
    records.forEach(r=>{const kind=String(r.kind||"Asset").toLowerCase();counts[kind==="mobile"?"Mobile":kind==="sim card"?"SIM Card":kind==="asset"?"Assets":"Other"]++;});
    return counts;
  }
  function getAssignmentCounts(employee, responsibility=false) {
    const ownId = employee.id.toLowerCase();
    const active=record=>String(record.assignment_status||"Assigned").toLowerCase()!=="returned";
    const hasActualUser=record=>Boolean(record.actual_user_id||record.actual_user_text);
    // Exit decisions follow the responsible employee even when a team member uses the item.
    const ownAssets=assetRecords.filter(record=>active(record)&&String(record.employee_id||"").toLowerCase()===ownId&&(responsibility||!hasActualUser(record)));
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
    const teamAssets=assetRecords.filter(record=>{
      const responsible=String(record.employee_id||"").toLowerCase();
      return active(record)&&(teamIds.has(responsible)||(!responsibility&&responsible===ownId&&hasActualUser(record)));
    });
    return {
      owns:ownAssets.length,
      team:teamAssets.length,
      ownAssets,
      teamAssets,
      ownCategories:categoryCounts(ownAssets),
      teamCategories:categoryCounts(teamAssets)
    };
  }
  // Treat any populated Own or Team category as an assignment for report availability.
  function hasAnyAssignments(counts) {
    return Object.values(counts.ownCategories).some(count => count > 0) || Object.values(counts.teamCategories).some(count => count > 0);
  }
  // Build the profile view from employee fields and available preview assignment records.
  function openEmployeeProfile(employee) {
    const counts = getAssignmentCounts(employee);
    profileDialog.dataset.employeeId = employee.id;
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
    const countGroup = (title, categoryCounts) => {
      const assigned = Object.entries(categoryCounts).filter(([, count]) => count > 0);
      return assigned.length ? `<section class="emp-profile-count-group"><h4>${escapeHtml(title)}</h4><div class="emp-profile-count-grid">${assigned.map(([label, count]) => `<article><span>${escapeHtml(label)}</span><b>${count}</b></article>`).join("")}</div></section>` : "";
    };
    const ownSummary = countGroup("OWN", counts.ownCategories), teamSummary = countGroup("TEAM", counts.teamCategories);
    const activeFacilities=(employee.facility_assignments||[]).filter(item=>item.status==="Active");
    const facilitySummary=countGroup("OWN FACILITIES",{Access:activeFacilities.length});
    $("#profile-assignment-summary").innerHTML = ownSummary || teamSummary || facilitySummary ? `<h3>Assignment Summary</h3>${ownSummary}${teamSummary}${facilitySummary}` : `<h3>Assignment Summary</h3><p class="emp-profile-empty">Nothing is assigned directly to this employee or their team.</p>`;
    const renderAssetList = (title, records, showOwner) => `<section class="emp-profile-asset-group"><h4>${escapeHtml(title)} <span>${records.length}</span></h4>${records.length ? `<ul>${records.map(record => {
      const owner = employees.find(person => person.id.toLowerCase() === String(record.employee_id || "").toLowerCase());
      const title = [formatAssetRecordId(record), record.asset_name].filter(Boolean).join(" · ") || "Asset details not provided";
      const actual=employees.find(person=>person.id.toLowerCase()===String(record.actual_user_id||"").toLowerCase());
      const details = [record.category, record.issue_date ? `Issued ${record.issue_date}` : "", record.actual_user_id||record.actual_user_text ? `Actual user: ${actual?.name||record.actual_user_text||record.actual_user_id}` : "", record.notes].filter(Boolean).join(" · ");
      return `<li><div><b>${escapeHtml(title)}</b>${showOwner ? `<small>Assigned to ${escapeHtml(owner?.name || record.employee_name || "Team member")}</small>` : ""}${details ? `<small>${escapeHtml(details)}</small>` : ""}</div><span class="emp-profile-assigned">Assigned</span></li>`;
    }).join("")}</ul>` : `<p class="emp-profile-empty">No asset entries are available in this browser preview.</p>`}</section>`;
    const ownDetails = counts.ownAssets.length ? renderAssetList("Assets Owned", counts.ownAssets, false) : "";
    const teamDetails = counts.teamAssets.length ? renderAssetList("Assets Owned by Team", counts.teamAssets, true) : "";
    const facilityDetails=activeFacilities.length?`<section class="emp-profile-asset-group"><h4>Facilities / Access Assigned <span>${activeFacilities.length}</span></h4><ul>${activeFacilities.map(item=>`<li><div><b>${escapeHtml(item.name||"Facility")}</b><small>Restored as Active${item.reactivated_at?` · ${escapeHtml(formatReportDateTime(item.reactivated_at))}`:""}</small></div><span class="emp-profile-assigned">Active</span></li>`).join("")}</ul></section>`:"";
    $("#profile-assignment-details").innerHTML = ownDetails || teamDetails || facilityDetails ? `<h3>Assignment Details</h3>${ownDetails}${teamDetails}${facilityDetails}` : "";
    profileDialog.showModal();
  }
  //============== Start Code for downloading the Employee Profile report ==============
  // Build a self-contained HTML report so users can save, open, print, or convert it to PDF without a server.
  function buildEmployeeProfileReport(employee) {
    const counts = getAssignmentCounts(employee);
    const generated = new Date().toLocaleString();
    const summary = (title, categories) => {
      const assigned = Object.entries(categories).filter(([, count]) => count > 0);
      return assigned.length ? `<section><h2>${escapeHtml(title)}</h2><table><thead><tr><th>Category</th><th>Count</th></tr></thead><tbody>${assigned.map(([name, count]) => `<tr><td>${escapeHtml(name)}</td><td>${count}</td></tr>`).join("")}</tbody></table></section>` : "";
    };
    const assetRows = (records, includeOwner) => records.length ? `<table><thead><tr>${includeOwner ? "<th>Assigned To</th>" : ""}<th>Asset ID</th><th>Asset / Type</th><th>Site</th><th>Issue Date</th><th>Notes</th></tr></thead><tbody>${records.map(record => {
      const owner = employees.find(person => person.id.toLowerCase() === String(record.employee_id || "").toLowerCase());
      return `<tr>${includeOwner ? `<td>${escapeHtml(owner?.name || record.employee_name || "Team member")}</td>` : ""}<td>${escapeHtml(formatAssetRecordId(record) || "—")}</td><td>${escapeHtml(record.asset_name || "—")}${record.category ? `<small>${escapeHtml(record.category)}</small>` : ""}</td><td>${escapeHtml(owner?.site || employee.site || "—")}</td><td>${escapeHtml(formatReportDate(record.issue_date))}</td><td>${escapeHtml(record.notes || "—")}</td></tr>`;
    }).join("")}</tbody></table>` : `<p class="empty">No asset issue entries are available in this browser preview.</p>`;
    const details = [["Employee ID",employee.id],["Employee Name",employee.name],["Department",employee.department],["Designation",employee.designation],["Site / Location",employee.site],["Reports To",employee.manager_name],["Manager ID",employee.manager_id],["Contact Number",employee.contact],["Email ID",employee.email],["Status",employee.status]];
    const ownSection = counts.ownAssets.length ? `${summary("Own Assignments",counts.ownCategories)}<section><h2>Assets Assigned Directly</h2>${assetRows(counts.ownAssets,false)}</section>` : "";
    const teamSection = counts.teamAssets.length ? `${summary("Team Assignments",counts.teamCategories)}<section><h2>Assets Assigned to Reporting Employees</h2>${assetRows(counts.teamAssets,true)}</section>` : "";
    const activeFacilities=(employee.facility_assignments||[]).filter(item=>item.status==="Active");
    const facilitySection=activeFacilities.length?`<section><h2>Facilities / Access Assigned</h2><table><thead><tr><th>Facility</th><th>Status</th></tr></thead><tbody>${activeFacilities.map(item=>`<tr><td>${escapeHtml(item.name||"Facility")}</td><td>Active</td></tr>`).join("")}</tbody></table></section>`:"";
    const assignments = ownSection || teamSection || facilitySection ? `${ownSection}${teamSection}${facilitySection}` : `<p class="empty">Nothing is assigned directly to this employee or their team.</p>`;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Employee Assignment Report - ${escapeHtml(employee.id)}</title><style>*{box-sizing:border-box}body{margin:0;padding:28px;background:#f2f3f5;color:#20242c;font:14px/1.45 Arial,sans-serif}.sheet{max-width:1000px;margin:0 auto;background:#fff;padding:32px;border:1px solid #d6d9df}.brand{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:15px;border-bottom:3px solid #292d34}.brand h1{margin:0;color:#36215f;font-size:24px}.brand p{margin:4px 0;color:#666}.brand .generated{text-align:right;color:#555}h2{margin:20px 0 8px;padding:7px 10px;background:#202124;color:#fff;font-size:15px;text-transform:uppercase;letter-spacing:.04em}h3{margin:15px 0 7px;color:#3e2b67;font-size:14px}table{width:100%;border-collapse:collapse;margin:6px 0 14px}th,td{border:1px solid #aeb3bc;padding:7px 8px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eceef2;font-size:11px;text-transform:uppercase}td small{display:block;color:#626872}.empty{padding:12px;border:1px solid #d6d9df;color:#666}.signatures{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:54px}.signatures div{border-top:1px solid #555;padding-top:8px;text-align:center;color:#555}.note{margin-top:18px;color:#666;font-size:11px}@media print{body{padding:0;background:#fff}.sheet{max-width:none;border:0;padding:0}section,table{break-inside:avoid}h2{print-color-adjust:exact;-webkit-print-color-adjust:exact}}@media(max-width:640px){body{padding:8px}.sheet{padding:14px}.brand{gap:12px;flex-direction:column}.brand .generated{text-align:left}table{font-size:12px}.signatures{gap:8px;font-size:10px}}</style></head><body><main class="sheet"><header class="brand"><div><h1>Employee Assignment Report</h1><p>AMS Employee Master · Browser Preview</p></div><div class="generated"><b>Generated</b><br>${escapeHtml(generated)}</div></header><section><h2>Employee Details</h2><table><tbody>${details.map(([label,value])=>`<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value||"—")}</td></tr>`).join("")}</tbody></table></section>${assignments}<p class="note">This report uses assignment data saved in this browser preview only.</p></main></body></html>`;
  }
  // Download the formatted Employee Profile report as a standalone HTML file.
  function downloadEmployeeProfileReport(employeeId) {
    const employee = employees.find(row => row.id === employeeId);
    if (!employee) return;
    const safeId = employee.id.replace(/[^A-Za-z0-9_-]/g, "_");
    const blob = new Blob([buildEmployeeProfileReport(employee)], {type:"text/html;charset=utf-8"});
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url; link.download = `employee-assignment-report-${safeId}.html`;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  $("#profile-download-report").addEventListener("click", () => downloadEmployeeProfileReport(profileDialog.dataset.employeeId));
  //============== End Code for downloading the Employee Profile report ==============
  //============== End Code for Own and Team assignment counts ==============
  // Render the employee master table with text search, field filters, and column sorting.
  function render() {
    renderStats(); renderLookups(); renderManagerOptions($("#manager-search").value, selectedManagerId);
    const query = $("#employee-search").value.trim().toLowerCase(), site = $("#site-filter").value, status = $("#status-filter").value;
    const visible = employees.filter(row => (!query || fields.map(key => row[key]).join(" ").toLowerCase().includes(query)) && (!site || row.site === site) && (!status || row.status === status));
    visible.sort((a,b) => a[sort.field].localeCompare(b[sort.field], undefined, {numeric:true,sensitivity:"base"}) * sort.direction);
    $("#employee-results").textContent = `Showing ${visible.length} of ${employees.length}`;
    $("#employee-rows").innerHTML = visible.length ? visible.map(row => {
      const counts = getAssignmentCounts(row), hasAssignments = hasAnyAssignments(counts);
      return `<tr><td>${escapeHtml(row.id)}</td><td><b>${escapeHtml(row.name)}</b></td><td>${escapeHtml(row.department)}</td><td>${escapeHtml(row.designation)}</td><td>${escapeHtml(row.site || "—")}</td><td>${escapeHtml(row.manager_name || "—")}</td><td>${escapeHtml(row.manager_id || "—")}</td><td>${escapeHtml(row.contact || "—")}</td><td>${escapeHtml(row.email || "—")}</td><td class="emp-assignment-count" title="Current browser-preview asset records assigned directly to this employee">${counts.owns}</td><td class="emp-assignment-count" title="Current browser-preview asset records assigned to this employee's reporting team">${counts.team}</td><td><span class="emp-status ${row.status === "Active" ? "" : "exited"}">${escapeHtml(row.status)}</span></td><td><div class="emp-row-actions"><button type="button" class="emp-action-toggle" data-action-toggle="${escapeHtml(row.id)}" aria-haspopup="menu" aria-expanded="false">Actions <span aria-hidden="true">⌄</span></button><div class="emp-action-menu" data-action-menu="${escapeHtml(row.id)}" role="menu" hidden><button type="button" role="menuitem" data-row-action="view" data-employee-id="${escapeHtml(row.id)}">View</button><button type="button" role="menuitem" data-row-action="edit" data-employee-id="${escapeHtml(row.id)}">Edit</button>${row.status === "Exited" ? `<button type="button" role="menuitem" data-row-action="exit-report" data-employee-id="${escapeHtml(row.id)}">Exit Report (Asset Handover Form)</button><button type="button" role="menuitem" class="success" data-row-action="reactivate" data-employee-id="${escapeHtml(row.id)}">Reactivate Employee</button>` : row.status === "Active" ? `<button type="button" role="menuitem" data-row-action="asset-report" data-employee-id="${escapeHtml(row.id)}" ${hasAssignments ? "" : "disabled aria-disabled=\"true\" title=\"No assignments are recorded for this employee or their team.\""}>Asset Report (Asset Issue Form)${hasAssignments ? "" : " — No assignments available"}</button><button type="button" role="menuitem" class="danger" data-row-action="exit" data-employee-id="${escapeHtml(row.id)}">Exit</button>` : `<button type="button" role="menuitem" class="danger" data-row-action="exit" data-employee-id="${escapeHtml(row.id)}">Exit</button>`}</div></div></td></tr>`;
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
    const existingRecord=editingId?employees.find(row=>row.id===editingId):null;
    // Linked assignments and historical snapshots use the Employee ID as their key.
    if(existingRecord&&values.id!==editingId){
      const id=editingId.toLowerCase(), sameId=value=>String(value||"").toLowerCase()===id;
      const historyReferences=value=>value&&typeof value==="object"&&Object.entries(value).some(([key,entry])=>
        (["employee_id","manager_id","after_manager_id","exit_recipient_id","exit_employee_id"].includes(key)&&sameId(entry))||historyReferences(entry));
      const linked=assetRecords.some(item=>sameId(item.employee_id)||sameId(item.exit_employee_id))||
        employees.some(item=>sameId(item.manager_id))||Object.keys(exitReports).some(sameId)||historyReferences(exitReports);
      if(linked){
        error.textContent="This Employee ID is linked to assignments, reporting lines, or Exit history. Keep the ID unchanged to preserve those records.";
        error.classList.add("visible");return;
      }
    }
    if(existingRecord&&((existingRecord.status==="Exited")!==(values.status==="Exited"))){
      error.textContent="Use Exit or Reactivate Employee in Actions to change the Exited status and preserve assignments.";
      error.classList.add("visible");return;
    }
    if (fields.slice(0,4).some(key => !values[key]) || (editingId && !values.status)) { error.textContent = "Employee ID (Legacy), Employee Name, Department, and Designation are required."; error.classList.add("visible"); return; }
    if (employees.some(row => row.id.toLowerCase() === values.id.toLowerCase() && row.id !== editingId)) { error.textContent = "This Employee ID (Legacy) is already in the master."; error.classList.add("visible"); return; }
    if (!departmentOptions.some(value => value.toLowerCase() === values.department.toLowerCase())) departmentOptions.push(values.department);
    if (!designationOptions.some(value => value.toLowerCase() === values.designation.toLowerCase())) designationOptions.push(values.designation);
    if (values.site && !siteOptions.some(value => value.toLowerCase() === values.site.toLowerCase())) siteOptions.push(values.site);
    if (editingId) { const index = employees.findIndex(row => row.id === editingId); values.facility_assignments=employees[index].facility_assignments||[]; employees[index] = values; }
    else employees.unshift(values);
    sort = {field:"id", direction:1}; if(save()) formDialog.close();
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
      const existingRecord=employees.find(item=>item.id.toLowerCase()===record.id.toLowerCase());
      if(existingRecord&&!record.status)record.status=existingRecord.status;
      if(!["active","inactive","exited"].includes(record.status.toLowerCase()))record.status="Active";
      else record.status=record.status[0].toUpperCase()+record.status.slice(1).toLowerCase();
      if(existingRecord&&((existingRecord.status==="Exited")!==(record.status==="Exited"))){
        errors.push(`Row ${rowNumber}: use Exit or Reactivate Employee to change the Exited status.`);return;
      }
      incoming.push(record);
    });
    // Upsert the whole batch before resolving references so a manager can appear after their direct reports.
    incoming.forEach(record=>{
      const existing=employees.findIndex(row=>row.id.toLowerCase()===record.id.toLowerCase());
      if(existing>=0){record.facility_assignments=employees[existing].facility_assignments||[];employees[existing]=record;} else employees.push(record);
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
    if(!save())return;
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
    if(!save()){editor.hidden=false;input.value=value;shortInput.value=shortName;return;}
    form.elements[kind].focus();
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
    if(action==="asset-report"){if(!hasAnyAssignments(getAssignmentCounts(row)))return;openAssetReportScope(row);return;}
    if(action==="exit"){openExitForm(row);return;}
    if(action==="exit-report"){openExitReport(row);return;}
    if(action==="reactivate"){
      const message=exitReports[row.id]
        ? `Reactivate ${row.name} (${row.id})? Saved assignments and reporting lines will be restored where recorded.`
        : `Reactivate ${row.name} (${row.id})? No Exit snapshot exists. Existing assignments will be kept, but prior assignments and reporting lines cannot be recovered automatically.`;
      if(window.confirm(message))reactivateEmployee(row);return;
    }
  });
  //-------------- Start Code for safely restoring a mistaken Employee Exit -----------------
  // Restore direct assignment records, facility assignments, and the saved team reporting structure.
  function reactivateEmployee(employee){
    const savedReport=exitReports[employee.id];
    const report=savedReport||{employee_id:employee.id,employee_name:employee.name,snapshot_missing:true};
    const previousEmployees=employees.map(item=>({...item,facility_assignments:[...(item.facility_assignments||[])]}));
    const previousAssetRecords=assetRecords.map(item=>({...item})), previousExitReports={...exitReports};
    try{
      const now=new Date().toISOString(), direct=report.own_assets||report.assets||[];
      // Check the current holder before restoring any record. Later assignments must remain intact.
      const restorePlan=direct.map(snapshot=>{
        const recordId=String(snapshot.record_id||""), assetId=String(snapshot.asset_id||"");
        const matches=assetRecords.map((item,index)=>({item,index})).filter(({item})=>recordId
          ? String(item.record_id||"")===recordId
          : assetId&&String(item.asset_id||"")===assetId&&String(item.asset_name||"")===String(snapshot.asset_name||""));
        const label=assetId||snapshot.asset_name||"unnamed assignment";
        if(matches.length>1||(!recordId&&!assetId))throw new Error(`Cannot uniquely identify ${label}. Review its assignment first.`);
        const match=matches[0], current=match?.item;
        const active=item=>String(item.assignment_status||"Assigned").toLowerCase()!=="returned";
        const otherActive=assetId&&assetRecords.some((item,index)=>index!==match?.index&&String(item.asset_id||"")===assetId&&active(item));
        if(otherActive)throw new Error(`${label} has another active assignment. Review its current holder before reactivating.`);
        if(!current)return {snapshot,index:-1,skip:false};
        const owner=String(current.employee_id||"").toLowerCase();
        if(active(current)&&owner===employee.id.toLowerCase())return {snapshot,index:match.index,skip:true};
        const returned=!active(current)&&String(current.exit_employee_id||current.employee_id||"").toLowerCase()===employee.id.toLowerCase();
        const transferred=snapshot.exit_disposition==="give"&&active(current)&&String(snapshot.exit_recipient_id||"")&&owner===String(snapshot.exit_recipient_id).toLowerCase();
        if(!returned&&!transferred)throw new Error(`${label} changed after Exit. Review its current assignment before reactivating.`);
        return {snapshot,index:match.index,skip:false};
      });
      let restoredAssets=0;
      restorePlan.forEach(({snapshot,index,skip})=>{
        if(skip)return;
        const restored={...snapshot};
        delete restored.exit_disposition; delete restored.exit_recipient_id; delete restored.exit_recipient_name;
        delete restored.returned_at; delete restored.exit_employee_id;
        if(!restored.assignment_status||restored.assignment_status==="Returned")restored.assignment_status="Assigned";
        if(index>=0)assetRecords[index]=restored;else assetRecords.push(restored);
        restoredAssets++;
      });
      let restoredTeamMembers=0, legacyTeamNote="";
      if(Array.isArray(report.team_reporting_snapshot)&&report.team_incharge?.employee_id){
        report.team_reporting_snapshot.forEach(snapshot=>{
          const member=employees.find(item=>item.id===snapshot.employee_id);
          if(!member)throw new Error(`Team member ${snapshot.employee_id} is missing. Review the reporting lines first.`);
          const matchesManager=(id,name)=>id
            ? String(member.manager_id||"").toLowerCase()===String(id).toLowerCase()
            : !member.manager_id&&String(member.manager_name||"").toLowerCase()===String(name||"").toLowerCase();
          if(matchesManager(snapshot.manager_id,snapshot.manager_name))return;
          const expectedId=Object.hasOwn(snapshot,"after_manager_id")?snapshot.after_manager_id:report.team_incharge.employee_id;
          const expectedName=Object.hasOwn(snapshot,"after_manager_name")?snapshot.after_manager_name:report.team_incharge.employee_name;
          if(!matchesManager(expectedId,expectedName))throw new Error(`The reporting line for ${member.name} changed after Exit. Review it first.`);
          member.manager_id=String(snapshot.manager_id||"");member.manager_name=String(snapshot.manager_name||"");restoredTeamMembers++;
        });
      }else if(!Array.isArray(report.team_reporting_snapshot)&&report.team_incharge?.employee_id){
        const savedTeamHolders=new Set((report.team_assets||[]).map(item=>String(item.employee_id||"")).filter(Boolean));
        employees.filter(member=>savedTeamHolders.has(member.id)&&member.manager_id===report.team_incharge.employee_id).forEach(member=>{member.manager_id=employee.id;member.manager_name=employee.name;restoredTeamMembers++;});
        legacyTeamNote=" Older Exit snapshots do not include every prior reporting line; team members with saved team asset records were restored where identifiable.";
      }
      const facilitySnapshot=Array.isArray(report.facilities_before_exit)?report.facilities_before_exit:[
        ...(report.facilities_returned||[]),...(report.facilities_to_disable||[])
      ].map(name=>({name,status:"Active"}));
      if(savedReport)employee.facility_assignments=facilitySnapshot.map(item=>({...item,status:"Active",reactivated_at:now}));
      employee.status="Active";
      exitReports={...exitReports,[employee.id]:{...report,reactivation_history:[...(report.reactivation_history||[]),{reactivated_at:now,snapshot_missing:!savedReport,restored_assets:restoredAssets,restored_facilities:(employee.facility_assignments||[]).map(item=>item.name),restored_team_members:restoredTeamMembers}]}};
      if(!save({silent:true}))throw new Error("Browser storage blocked the save. Check this site's local storage settings, then retry.");
      alert(savedReport
        ? `${employee.name} is Active again. Restored ${restoredAssets} direct assignment record(s), ${(employee.facility_assignments||[]).length} facility assignment(s), and ${restoredTeamMembers} team reporting line(s).${legacyTeamNote}`
        : `${employee.name} is Active again. Existing assignments were kept. No Exit snapshot was available to recover earlier assignments.`);
    }catch(error){
      employees=previousEmployees;assetRecords=previousAssetRecords;exitReports=previousExitReports;
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify({employees,departments:departmentOptions,designations:designationOptions,sites:siteOptions,lookupShortNames,assetRecords,exitReports}));}catch(rollbackError){console.error("Could not restore browser preview state after reactivation failure.",rollbackError);}
      try{render();}catch(renderError){console.error("Employee list refresh failed after reactivation failure.",renderError);}
      alert(`Employee reactivation could not be saved: ${error.message||"Unexpected error. Check the browser console for details."}`);
    }
  }
  //-------------- End Code for safely restoring a mistaken Employee Exit -------------------
  // Close any row menu and keep its trigger's accessible state in sync.
  function closeActionMenus(){document.querySelectorAll("[data-action-menu]").forEach(menu=>{menu.hidden=true;menu.style.position="";menu.style.left="";menu.style.top="";menu.style.width="";menu.style.zIndex="";const trigger=document.querySelector(`[data-action-toggle="${CSS.escape(menu.dataset.actionMenu)}"]`);if(trigger){trigger.setAttribute("aria-expanded","false");trigger.closest(".emp-row-actions").appendChild(menu);}});}
  // Toggle a single employee row menu while closing any other open menu.
  function toggleActionMenu(trigger){const menu=document.querySelector(`[data-action-menu="${CSS.escape(trigger.dataset.actionToggle)}"]`);if(!menu)return;const opening=menu.hidden;closeActionMenus();menu.hidden=!opening;trigger.setAttribute("aria-expanded",String(opening));if(opening){document.body.appendChild(menu);const box=trigger.getBoundingClientRect();const width=Math.min(menu.offsetWidth||210,window.innerWidth-16);menu.style.position="fixed";menu.style.width=`${width}px`;menu.style.zIndex="1000";const height=menu.offsetHeight||150;const left=Math.max(8,Math.min(box.right-width,window.innerWidth-width-8));let top=box.bottom+5;if(top+height>window.innerHeight-8)top=Math.max(8,box.top-height-5);menu.style.left=`${left}px`;menu.style.top=`${top}px`;}}
  // Format stored ISO dates for the human-readable Asset Issue Form and downloaded reports.
  function formatReportDate(value){if(!value)return "Not Specified";const date=new Date(`${value}T00:00:00`);return Number.isNaN(date.getTime())?String(value):date.toLocaleDateString("en-GB");}
  // Format a hidden assignment or handover timestamp for the printable form metadata.
  function formatReportDateTime(value){const date=value instanceof Date?value:new Date(value);if(Number.isNaN(date.getTime()))return "Not Available";const pad=part=>String(part).padStart(2,"0");return `${pad(date.getDate())}/${pad(date.getMonth()+1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;}
  // Read the saved assignment timestamp, falling back to the date-only legacy preview value.
  function getAssetAssignmentTimestamp(record){if(record.assigned_at){const saved=new Date(record.assigned_at);if(!Number.isNaN(saved.getTime()))return saved;}const legacyRecordId=String(record.record_id||"").match(/^AR-(\d{10,16})$/);if(legacyRecordId){const savedIdTime=new Date(Number(legacyRecordId[1]));if(!Number.isNaN(savedIdTime.getTime()))return savedIdTime;}if(record.issue_date){const legacy=new Date(`${record.issue_date}T00:00:00`);if(!Number.isNaN(legacy.getTime()))return legacy;}return null;}
  // Create a date-input value in local time so it matches the hidden event timestamp.
  function localDateInputValue(date=new Date()){const pad=part=>String(part).padStart(2,"0");return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;}
  // Open the print-scope selector before generating any Asset Issue Form output.
  function openAssetReportScope(employee){if(employee.status!=="Active"){alert("Asset Report (Asset Issue Form) is available for Active employees only.");return;}const scopeForm=$("#asset-report-scope-form");scopeForm.dataset.employeeId=employee.id;scopeForm.elements.assignment_scope.value="direct";$("#asset-report-scope-employee").textContent=`${employee.name} · ${employee.id}`;$("#asset-report-scope-dialog").showModal();}
  // Create a printable table of assets assigned directly to the selected employee.
  function directAssetPrintTable(records,employee){return records.length?`<table><thead><tr><th>#</th><th>Asset ID</th><th>Asset Name / Type</th><th>Site</th><th>Date of Issue</th><th>Physical Condition at Issue</th></tr></thead><tbody>${records.map((item,index)=>`<tr><td>${index+1}</td><td>${escapeHtml(formatAssetRecordId(item)||"—")}</td><td>${escapeHtml(item.asset_name||"—")}${item.category?`<small>${escapeHtml(item.category)}</small>`:""}</td><td>${escapeHtml(item.site||employee.site||"—")}</td><td>${escapeHtml(formatReportDate(item.issue_date))}</td><td>${escapeHtml(item.condition||"Not captured in preview")}</td></tr>`).join("")}</tbody></table>`:`<p class="empty">Nothing is assigned directly to this employee.</p>`;}
  // Create a printable reference table of assets assigned to the employee's direct and nested reports.
  function teamAssetPrintTable(records){return records.length?`<table><thead><tr><th>#</th><th>Asset ID</th><th>Type / Name</th><th>Held By</th><th>Employee ID</th><th>Site</th><th>Date of Issue</th></tr></thead><tbody>${records.map((item,index)=>{const owner=employees.find(person=>person.id.toLowerCase()===String(item.employee_id||"").toLowerCase());return `<tr><td>${index+1}</td><td>${escapeHtml(formatAssetRecordId(item)||"—")}</td><td>${escapeHtml(item.category||item.asset_name||"Asset")}</td><td>${escapeHtml(owner?.name||item.employee_name||"Team member")}</td><td>${escapeHtml(item.employee_id||"—")}</td><td>${escapeHtml(owner?.site||"—")}</td><td>${escapeHtml(formatReportDate(item.issue_date))}</td></tr>`;}).join("")}</tbody></table>`:`<p class="empty">Nothing is assigned to this employee’s team.</p>`;}
  // Build a new-tab print document following the supplied Direct, Team, and Both form samples.
  function buildAssetIssuePrintHtml(employee,scope){
    const counts=getAssignmentCounts(employee),includeDirect=scope!=="team",includeTeam=scope!=="direct";
    const ownAssets=includeDirect?counts.ownAssets:[],teamAssets=includeTeam?counts.teamAssets:[];
    const type=scope==="direct"?"Direct (Personal Use)":scope==="team"?"Subordinate/Team Use":"Both (Direct + Team Use)";
    const generatedAt=new Date(),pad=value=>String(value).padStart(2,"0"),scopedAssets=ownAssets.concat(teamAssets);
    const issueMoments=scopedAssets.map(getAssetAssignmentTimestamp).filter(Boolean).sort((a,b)=>b.getTime()-a.getTime());
    const issueAt=issueMoments[0]||null;
    const datePart=issueAt?`${pad(issueAt.getDate())}${pad(issueAt.getMonth()+1)}${issueAt.getFullYear()}`:"";
    const timePart=issueAt?`${pad(issueAt.getHours())}${pad(issueAt.getMinutes())}${pad(issueAt.getSeconds())}`:"";
    const formNo=issueAt?`AIF-${datePart}${timePart}`:"AIF-NOASSIGNMENT";
    const issueDateTime=issueAt?formatReportDateTime(issueAt):"Not Applicable";
    const printDateTime=formatReportDateTime(generatedAt);
    const assignmentParts=[];if(ownAssets.length)assignmentParts.push(`${ownAssets.length} direct asset(s)`);if(teamAssets.length)assignmentParts.push(`${teamAssets.length} team asset(s)`);
    const assignmentCount=assignmentParts.length?assignmentParts.join(", "):"Nothing is assigned in the selected scope";
    const assignmentFooter=assignmentParts.length?` · ${escapeHtml(assignmentCount)}`:"";
    const section=(title,content)=>`<section><h2>${escapeHtml(title)}</h2>${content}</section>`;
    const details=`<table class="issued-to"><tbody><tr><td><small>EMPLOYEE ID</small><b>${escapeHtml(employee.id)}</b></td><td><small>FULL NAME</small><b>${escapeHtml(employee.name)}</b></td></tr><tr><td><small>DEPARTMENT</small><b>${escapeHtml(employee.department)}</b></td><td><small>DESIGNATION</small><b>${escapeHtml(employee.designation)}</b></td></tr><tr><td><small>REPORTING MANAGER</small><b>${escapeHtml(employee.manager_name||"—")}${employee.manager_id?` · ${escapeHtml(employee.manager_id)}`:""}</b></td><td><small>ASSIGNMENT TYPE</small><b>${escapeHtml(type)}</b></td></tr><tr><td><small>EXPECTED RETURN</small><b>Not Specified</b></td><td><small>ISSUED BY</small><b>IT / Admin</b></td></tr></tbody></table>`;
    const ownSection=includeDirect&&ownAssets.length?section("Assets Issued",directAssetPrintTable(ownAssets,employee)):"";
    const teamSection=includeTeam&&teamAssets.length?section("Assets Currently Assigned to Subordinates (For Reference)",teamAssetPrintTable(teamAssets)):"";
    const assignmentSections=ownSection+teamSection||(includeDirect&&includeTeam?`<p class="empty">Nothing is assigned directly to this employee or their team.</p>`:`<p class="empty">Nothing is assigned in the selected scope.</p>`);
    const scopedNotes=ownAssets.concat(teamAssets).filter(item=>item.notes);
    const remarksSection=scopedNotes.length?section("Remarks / Notes",`<div class="remarks">${scopedNotes.map(item=>`<p><b>${escapeHtml(formatAssetRecordId(item)||item.asset_name)}:</b> ${escapeHtml(item.notes)}</p>`).join("")}</div>`):"";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asset Issue Form · ${escapeHtml(employee.id)}</title><style>*{box-sizing:border-box}body{margin:0;padding:18px;background:#e8e9eb;color:#202124;font:12px/1.4 Arial,sans-serif}.sheet{max-width:900px;margin:auto;padding:28px;background:#fff;box-shadow:0 4px 18px #0002}.print-header{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;padding-bottom:14px;border-bottom:3px solid #242424}.brand strong{display:block;font-size:21px}.brand em{color:#60646d}.doc-meta{text-align:right}.doc-meta h1{margin:0;color:#203d68;font-size:19px}.doc-meta p{margin:4px 0}.issued-to{margin-top:16px}.issued-to td{width:50%;padding:8px 10px}.issued-to small,.issued-to b{display:block}.issued-to small{margin-bottom:3px;color:#656971;font-size:9px}.issued-to b{font-size:12px}h2{margin:16px 0 0;padding:7px 9px;background:#171717;color:#fff;font-size:12px;letter-spacing:.04em;text-transform:uppercase;print-color-adjust:exact;-webkit-print-color-adjust:exact}table{width:100%;border-collapse:collapse}th,td{border:1px solid #9da1a8;padding:6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eef0f2;font-size:9px;text-transform:uppercase}.print-subrow td{background:#fafafa;font-size:10px}.print-subrow small{display:block}.empty{margin:0;padding:10px;border:1px solid #c9ccd1;color:#62666d}.remarks{min-height:50px;padding:9px;border:1px solid #9da1a8}.additional{min-height:70px;padding:10px;border:1px solid #b9a292;border-left:4px solid #b73a2d;background:#fffaf4}.terms{margin-top:14px;padding:10px;border:1px solid #c7c9cd;font-size:10px}.terms ol{margin:0;padding-left:20px}.terms li{padding:2px 0}.signatures{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:55px;text-align:center}.signatures div{padding-top:7px;border-top:1px solid #555;color:#555}.footer{display:flex;justify-content:space-between;margin-top:17px;padding-top:7px;border-top:1px solid #bbb;color:#73777e;font-size:9px}.print-actions{position:sticky;top:0;display:flex;justify-content:flex-end;gap:8px;padding:10px;background:#252832}.print-actions button{padding:8px 13px;border:0;border-radius:6px;background:#8467d9;color:#fff;font-weight:700;cursor:pointer}.print-actions button:last-child{background:#555}.print-subtitle{margin:8px 0;color:#656971;font-size:10px}@page{size:A4;margin:12mm}@media print{body{padding:0;background:#fff;font-size:10px}.sheet{max-width:none;padding:0;box-shadow:none}.print-actions{display:none}section,table{break-inside:avoid}.print-header{break-inside:avoid}.signatures{break-inside:avoid}}@media(max-width:620px){body{padding:6px}.sheet{padding:12px}.print-header{flex-direction:column}.doc-meta{text-align:left}.signatures{gap:8px;font-size:10px}}</style></head><body><nav class="print-actions"><button onclick="window.print()">Print Report</button><button onclick="window.close()">Close Tab</button></nav><main class="sheet"><header class="print-header"><div class="brand"><strong>YOUR COMPANY NAME HERE</strong></div><div class="doc-meta"><h1>ASSET ISSUE FORM</h1><p><b>Form No:</b> ${escapeHtml(formNo)}</p><p><b>Issue Date / Time:</b> ${escapeHtml(issueDateTime)}</p><p><b>Print Date / Time:</b> ${escapeHtml(printDateTime)}</p></div></header><section><h2>Issued To</h2>${details}</section>${assignmentParts.length?`<p class="print-subtitle">${escapeHtml(assignmentCount)}</p>`:""}${assignmentSections}${remarksSection}<section><h2>Additional Remarks / Notes (IT / HR / Admin)</h2><div class="additional"><i>(Blank - to be completed in writing by IT / HR / Admin, if applicable)</i><p>_______________________________________________________________________________________</p>Name &amp; Signature (IT / HR / Admin): ______________________________ &nbsp; Date: ______________</div></section><section class="terms"><ol><li>The employee acknowledges receipt of the above asset(s) in the condition noted, unless otherwise stated.</li><li>The asset(s) remain company property and must be returned upon request, transfer, or exit.</li><li>The employee is responsible for the safekeeping and proper use of the asset(s).</li><li>Any loss, theft, or damage must be reported to IT / Admin immediately.</li><li>This form must be retained for company records and produced upon asset return or audit.</li></ol></section><section class="signatures"><div>Authorised By<br>Signature &amp; Date</div><div>Issued By (IT / Admin)<br>Signature &amp; Date</div><div>Employee<br>Signature &amp; Date</div></section><footer class="footer"><span>AMS · Generated electronically</span><span>Internal Ref: ${escapeHtml(formNo)}${assignmentFooter}</span></footer></main></body></html>`;
  }
  // Open the generated Asset Issue Form in a new tab and invoke the browser print dialog.
  $("#asset-report-scope-form").addEventListener("submit",event=>{event.preventDefault();const employee=employees.find(row=>row.id===event.currentTarget.dataset.employeeId);if(!employee)return;const scope=event.currentTarget.elements.assignment_scope.value;const printTab=window.open("about:blank","_blank");if(!printTab){alert("The print tab was blocked. Allow pop-ups for this local portal and try again.");return;}printTab.document.open();printTab.document.write(buildAssetIssuePrintHtml(employee,scope));printTab.document.close();$("#asset-report-scope-dialog").close();window.setTimeout(()=>{try{printTab.focus();printTab.print();}catch(_){/* The Print Report button remains available in the opened tab. */}},500);});
  // Keep browser-local asset entry capture available from the scope dialog for preview testing.
  $("#open-asset-entry").addEventListener("click",()=>{const employee=employees.find(row=>row.id===$("#asset-report-scope-form").dataset.employeeId);if(!employee)return;$("#asset-report-scope-dialog").close();openAssetEntryForm(employee);});
  // Open the browser-only asset entry form and show existing local entries for this employee.
  function openAssetEntryForm(row){const assetForm=$("#asset-entry-form");assetForm.reset();assetForm.elements.issue_date.value=localDateInputValue();assetForm.dataset.employeeId=row.id;$("#asset-entry-employee").textContent=`${row.name} · ${row.id}`;const records=assetRecords.filter(item=>item.employee_id===row.id);$("#asset-entry-history").innerHTML=records.length?`<h3>Previously recorded assets</h3><ul class="emp-hold-list">${records.map(item=>`<li><b>${escapeHtml(item.asset_name)}</b>${item.asset_id?` · ${escapeHtml(formatAssetRecordId(item))}`:""}<small>Issued ${escapeHtml(item.issue_date||"—")}</small></li>`).join("")}</ul>`:"<p class=\"emp-action-note\">No asset entries have been recorded for this employee yet.</p>";$("#asset-entry-dialog").showModal();}
  // Save an issued asset in browser-local preview data; this does not contact a database.
  $("#asset-entry-form").addEventListener("submit",event=>{
    event.preventDefault();
    const person=employees.find(item=>item.id===event.currentTarget.dataset.employeeId);
    if(!person)return;
    try {
      const data=Object.fromEntries([...new FormData(event.currentTarget)].map(([k,v])=>[k,String(v).trim()]));
      const id=String(data.asset_id||"").toLowerCase();
      const master=JSON.parse(localStorage.getItem("ams-asset-master-v1")||"null");
      const asset=id&&master?.assets?.find(a=>String(a.asset_id).toLowerCase()===id);
      if(id&&assetRecords.some(r=>String(r.asset_id||"").toLowerCase()===id&&String(r.assignment_status||"Assigned").toLowerCase()!=="returned"))
        throw new Error("This asset already has an active assignment.");
      if(asset&&asset.status!=="In Store")throw new Error("This asset is not available for assignment.");
      const metadata=asset?{
        is_legacy_id:asset.is_legacy_id!==false,ams_asset_id:asset.ams_asset_id||"",
        site:asset.current_site,site_short:AmsAssetIds.shortFor("site",asset.current_site,master.lookups||{})
      }:{is_legacy_id:true};
      assetRecords.push({record_id:"AR-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),assigned_at:new Date().toISOString(),employee_id:person.id,employee_name:person.name,...data,...metadata});
      if(!save())throw new Error("Browser storage could not be updated. Refresh before retrying.");
      $("#asset-entry-dialog").close();
    } catch(error){alert(error.message||"Asset entry could not be saved.");}
  });
  //-------------- Start Code for employee exit details and Own/Team assignment review -----------------
  // Render assignment records separately for the employee and their reporting team in the exit form.
  function exitAssignmentGroup(title,records,team=false){const body=records.length?`<ul class="emp-hold-list">${records.map(item=>{const owner=team?employees.find(person=>person.id.toLowerCase()===String(item.employee_id||"").toLowerCase()):null,disposition=item.exit_disposition==="give"?` · Transferred to ${escapeHtml(item.exit_recipient_name||item.employee_name||"another employee")}`:item.exit_disposition==="return"?" · Return (In Store)":"";return `<li><b>${escapeHtml(item.asset_name||"Asset")}</b>${item.asset_id?` · ${escapeHtml(formatAssetRecordId(item))}`:""}<small>${escapeHtml(item.category||"Asset")}${team?` · Held by ${escapeHtml(owner?.name||item.employee_name||"Team member")} (${escapeHtml(item.employee_id||"—")})`:""} · issued ${escapeHtml(item.issue_date||"—")}${disposition}</small>${item.notes?`<small>${escapeHtml(item.notes)}</small>`:""}</li>`;}).join("")}</ul>`:`<p class="emp-action-note">Nothing is assigned ${team?"to this employee’s team":"directly to this employee"}.</p>`;return `<section class="emp-exit-assignment-group"><h4>${escapeHtml(title)}</h4>${body}</section>`;}
  // Open exit review and show the employee identity and current assignment snapshot before confirmation.
  function openExitForm(row){if(row.status==="Exited"){openExitReport(row);return;}const exitForm=$("#exit-form"),counts=getAssignmentCounts(row,true);exitForm.reset();exitForm.dataset.employeeId=row.id;exitForm.elements.exit_date.value=localDateInputValue();$("#exit-employee").textContent=`${row.name} · ${row.id}`;$("#exit-employee-details").innerHTML=`<div><dt>Employee Name</dt><dd>${escapeHtml(row.name)}</dd></div><div><dt>Employee ID</dt><dd>${escapeHtml(row.id)}</dd></div><div><dt>Designation</dt><dd>${escapeHtml(row.designation)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(row.department)}</dd></div>`;const activeChoices=employees.filter(item=>item.status==="Active"&&item.id!==row.id).slice().sort((a,b)=>a.name.localeCompare(b.name)).map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)} (${escapeHtml(item.department)})</option>`).join("");$("#exit-own-holdings").innerHTML=counts.ownAssets.length?counts.ownAssets.map((item,index)=>`<li class="emp-exit-holding-row" data-asset-record-id="${escapeHtml(item.record_id||String(index))}"><div class="emp-exit-holding-name"><b>${escapeHtml(item.asset_name||"Asset")}</b><small>${escapeHtml(formatAssetRecordId(item)||item.category||"Asset")}${item.issue_date?` · issued ${escapeHtml(item.issue_date)}`:""}</small></div><div class="emp-exit-holding-action"><label><input type="radio" name="exit_disposition_${index}" value="return" data-exit-disposition checked> Return (In Store)</label><label><input type="radio" name="exit_disposition_${index}" value="give" data-exit-disposition> Transfer to another employee</label><select data-exit-recipient aria-label="Select receiving employee" disabled><option value="">Select employee...</option>${activeChoices}</select></div></li>`).join(""):`<li class="emp-exit-empty">No assets, mobiles, or SIM cards are recorded directly for this employee. Mark Mobile or SIM as N/A below if shared or held under another employee.</li>`;$("#exit-team-holdings").innerHTML=counts.teamAssets.length?counts.teamAssets.map(item=>{const owner=employees.find(person=>person.id.toLowerCase()===String(item.employee_id||"").toLowerCase());return `<li class="emp-exit-holding-row"><div class="emp-exit-holding-name"><b>${escapeHtml(item.asset_name||"Asset")}</b><small>${escapeHtml(formatAssetRecordId(item)||item.category||"Asset")} · Held by ${escapeHtml(owner?.name||item.employee_name||"Team member")} (${escapeHtml(item.employee_id||"—")})</small></div><span class="emp-exit-team-state">Continues with holder</span></li>`;}).join(""):`<li class="emp-exit-empty">No assets, mobiles, or SIM cards are recorded for this employee’s team. Shared or manager-held Mobile/SIM can be marked N/A below.</li>`;$("#exit-incharge").innerHTML=`<option value="">(Optional) Keep current reporting lines</option>${activeChoices}`;const facilities=["Email Login","ERP/Remote & Tally Access","VPN/Mobile & Laptop Internet Access","Building Access Card","Phone / Extension","Mobile","SIM Card","Shared Drive / Mail Group"];$("#exit-facility-list").innerHTML=`<legend>Facilities to Disable <span>(revoke access or return company items)</span></legend>${facilities.map((name,index)=>{const returned=name==="Mobile"||name==="SIM Card",action=returned?"return":"revoke",label=returned?"Return":"Revoke",inputName=returned?"facilities_returned":"facilities_disabled";return `<div class="emp-facility-row"><b>${escapeHtml(name)}</b><label><input type="checkbox" name="${inputName}" value="${escapeHtml(name)}" data-facility-action="${action}"> ${label}</label><label><input type="checkbox" name="facilities_na" value="${escapeHtml(name)}" data-facility-action="na"> N/A</label><span class="emp-facility-state" data-facility-state="${index}">Active</span></div>`;}).join("")}`;$("#exit-dialog").showModal();}
  //-------------- Start Code for Mobile policy follow-up and facility status controls -----------------
  // Add the reusable factory-reset checklist to the exit form without duplicating it in the template.
  $("#exit-facility-list").after($("#mobile-reset-followup-template").content.cloneNode(true));
  // Keep disposition and facility N/A/revoke choices mutually exclusive and update row state.
  $("#exit-form").addEventListener("change",event=>{const control=event.target;if(control.matches("[data-exit-disposition]")){const row=control.closest(".emp-exit-holding-row"),recipient=row?.querySelector("[data-exit-recipient]"),giving=control.value==="give"&&control.checked;if(recipient){recipient.disabled=!giving;if(!giving)recipient.value="";}}if(control.matches("[data-facility-action]")){const row=control.closest(".emp-facility-row"),action=control.dataset.facilityAction,other=row?.querySelector(action==="na"?'[data-facility-action="revoke"],[data-facility-action="return"]':'[data-facility-action="na"]'),state=row?.querySelector("[data-facility-state]");if(control.checked&&other)other.checked=false;if(state){const na=row.querySelector('[data-facility-action="na"]')?.checked,revoke=row.querySelector('[data-facility-action="revoke"]')?.checked,returned=row.querySelector('[data-facility-action="return"]')?.checked;state.textContent=na?"N/A":revoke?"Disabled":returned?"Returned":"Active";state.className=`emp-facility-state ${na?"na":revoke?"off":returned?"returned":"on"}`;}if(row?.querySelector("b")?.textContent.trim()==="Mobile"){const resetFollowup=$("#mobile-reset-followup"),mobileReturned=row.querySelector('[data-facility-action="return"]')?.checked===true;resetFollowup.hidden=!mobileReturned;if(!mobileReturned)resetFollowup.querySelector('[name="mobile_factory_reset_returned"]').checked=false;}}});
  // Reset the optional Mobile follow-up visibility and selection each time an Exit form is opened.
  $("#exit-form").addEventListener("reset",()=>{const resetFollowup=$("#mobile-reset-followup");if(resetFollowup){resetFollowup.hidden=true;resetFollowup.querySelector('[name="mobile_factory_reset_returned"]').checked=false;}});
  //-------------- End Code for Mobile policy follow-up and facility status controls -------------------
  // Save required exit details, selected facility revocations, and separate Own/Team assignment snapshots.
  // Route the Exit confirmation button through explicit validation and a native form submission.
  const confirmExitButton = $("#exit-form button[type=submit]");
  confirmExitButton.type = "button";
  confirmExitButton.id = "confirm-exit";
  confirmExitButton.addEventListener("click", () => {
    const exitForm = $("#exit-form");
    try {
      if (!exitForm.reportValidity()) return;
      if (typeof exitForm.requestSubmit === "function") {
        exitForm.requestSubmit();
      } else {
        exitForm.dispatchEvent(new Event("submit", {bubbles:true, cancelable:true}));
      }
    } catch (error) {
      console.error("Employee Exit submission could not be started.", error);
      alert(`Exit submission could not be started: ${error.message || "Please reload the Employee page and try again."}`);
    }
  });
  //-------------- End Code for explicit Employee Exit validation and submission -----------------
  $("#exit-form").addEventListener("submit", event => {
    event.preventDefault();
    const exitForm = event.currentTarget;
    const previousEmployees = employees.map(item => ({...item}));
    const previousAssetRecords = assetRecords.map(item => ({...item}));
    const previousExitReports = {...exitReports};
    try {
      const employee = employees.find(item => item.id === exitForm.dataset.employeeId);
      if (!employee) {
        alert("This employee record could not be found. Close and reopen the Exit form, then try again.");
        return;
      }
      const formData = new FormData(exitForm);
      const data = Object.fromEntries(formData);
      const counts = getAssignmentCounts(employee,true);
      const handoverAt = new Date().toISOString();
      const dispositions = [];
      // Validate every choice before changing any assignment.
      const dispositionPlan=$$("#exit-own-holdings .emp-exit-holding-row").map(row=>{
        const assetRecordId = row.dataset.assetRecordId;
        const selected = row.querySelector("[data-exit-disposition]:checked");
        const action = selected?.value || "return";
        const recipientId = action === "give" ? row.querySelector("[data-exit-recipient]")?.value || "" : "";
        const record = assetRecords.find(item => String(item.record_id || "") === assetRecordId);
        const recipient=action==="give"?employees.find(item=>item.id===recipientId&&item.status==="Active"&&item.id!==employee.id):null;
        if(!record)throw new Error("An assignment is missing. Close and reopen the Exit form.");
        if(action==="give"&&!recipient)throw new Error("Select an active receiving employee for each holding marked for transfer.");
        return {record,action,recipientId,recipient};
      });
      for (const {record,action,recipientId,recipient} of dispositionPlan) {
          const snapshot = {...record, exit_disposition:action, exit_recipient_id:recipientId, exit_recipient_name:recipient?.name || ""};
          dispositions.push(snapshot);
          if (action === "give") {
            record.employee_id = recipient.id;
            record.employee_name = recipient.name;
            record.assignment_status = "Assigned";
          } else {
            record.assignment_status = "Returned";
            record.returned_at = handoverAt;
            record.exit_employee_id = employee.id;
          }
      }
      const directReports = employees.filter(item => item.id !== employee.id && (
        String(item.manager_id || "").toLowerCase() === employee.id.toLowerCase() ||
        (!item.manager_id && String(item.manager_name || "").trim().toLowerCase() === employee.name.toLowerCase())
      ));
      const newIncharge = employees.find(item => item.id === String(data.team_incharge_id || ""));
      if(data.team_incharge_id&&(!newIncharge||newIncharge.status!=="Active"||newIncharge.id===employee.id))throw new Error("Select an active new Incharge / HOD.");
      // If a team member becomes the new incharge, lift them out of the old reporting chain first.
      const managerOf=member=>{
        const byId=employees.find(item=>item.id.toLowerCase()===String(member.manager_id||"").toLowerCase());
        if(byId)return byId;
        const byName=employees.filter(item=>item.name.toLowerCase()===String(member.manager_name||"").trim().toLowerCase());
        return byName.length===1?byName[0]:null;
      };
      const isInTeam=member=>{
        const visited=new Set();
        for(let current=member;current&&!visited.has(current.id);current=managerOf(current)){
          if(current.id===employee.id)return true;
          visited.add(current.id);
        }
        return false;
      };
      const promote=Boolean(newIncharge&&isInTeam(newIncharge));
      const affected=[...directReports];
      if(promote&&!affected.some(item=>item.id===newIncharge.id))affected.push(newIncharge);
      const teamReportingSnapshot=affected.map(item=>({employee_id:item.id,manager_id:item.manager_id,manager_name:item.manager_name}));
      if(newIncharge){
        directReports.filter(item=>item.id!==newIncharge.id).forEach(item=>{item.manager_id=newIncharge.id;item.manager_name=newIncharge.name;});
        if(promote){newIncharge.manager_id=employee.manager_id;newIncharge.manager_name=employee.manager_name;}
      }
      teamReportingSnapshot.forEach(snapshot=>{
        const member=employees.find(item=>item.id===snapshot.employee_id);
        snapshot.after_manager_id=member.manager_id;snapshot.after_manager_name=member.manager_name;
      });
      const facilitiesBeforeExit=employee.facility_assignments?.length?employee.facility_assignments.map(item=>({...item})):[...formData.getAll("facilities_returned"),...formData.getAll("facilities_disabled")].map(name=>({name:String(name),status:"Active"}));
      const previousExit=exitReports[employee.id], priorExitSnapshots=[...(previousExit?.prior_exit_snapshots||[])];
      if(previousExit){const {prior_exit_snapshots,...previousSnapshot}=previousExit;priorExitSnapshots.push(previousSnapshot);}
      exitReports[employee.id] = {
        employee_id:employee.id, employee_name:employee.name, department:employee.department,
        designation:employee.designation, site:employee.site, manager_name:employee.manager_name, manager_id:employee.manager_id, exit_date:String(data.exit_date),
        reason:String(data.reason).trim(), remarks:String(data.remarks || "").trim(),
        facilities_to_disable:formData.getAll("facilities_disabled").map(String),
        facilities_returned:formData.getAll("facilities_returned").map(String),
        facilities_not_applicable:formData.getAll("facilities_na").map(String),
        assignment_categories_not_applicable:formData.getAll("assignment_na").map(String),
        mobile_factory_reset_returned:formData.has("mobile_factory_reset_returned"),
        own_assets:dispositions, team_assets:counts.teamAssets.map(item => ({...item})),
        assets:dispositions,
        team_incharge:newIncharge ? {employee_id:newIncharge.id, employee_name:newIncharge.name} : null,
        team_reporting_snapshot:teamReportingSnapshot, facilities_before_exit:facilitiesBeforeExit,
        prior_exit_snapshots:priorExitSnapshots,
        handover_at:handoverAt, recorded_at:handoverAt
      };
      employee.status = "Exited";
      employee.facility_assignments=[];
      if (!save({silent:true})) throw new Error("Browser storage blocked the save. Check this site’s local storage settings, then retry.");
      $("#exit-dialog").close();
      alert(`Exit details saved for ${employee.name}. Employee status is now Exited.`);
    } catch (error) {
      console.error("Employee Exit save failed.", error);
      employees = previousEmployees;
      assetRecords = previousAssetRecords;
      exitReports = previousExitReports;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({employees, departments:departmentOptions, designations:designationOptions, sites:siteOptions, lookupShortNames, assetRecords, exitReports}));
      } catch (rollbackError) {
        console.error("Could not restore browser preview state after Exit save failure.", rollbackError);
      }
      try { render(); } catch (renderError) { console.error("Employee list refresh failed after Exit save failure.", renderError); }
      alert(`Exit details could not be saved: ${error.message || "Unexpected error. Check the browser console for details."}`);
    }
  });
  // Scroll a missing required value into view so browser validation feedback is visible in the dialog.
  $("#exit-form").addEventListener("invalid", event => event.target.scrollIntoView({block:"center", behavior:"smooth"}), true);
  // Render the saved exit snapshot as the post-exit Asset Handover Form report.
  function openExitReport(employee){const report=exitReports[employee.id];$("#exit-report-title").textContent=`Exit Report · ${employee.name}`;$("#exit-report-content").innerHTML=report?`<dl class="emp-profile-grid"><div><dt>Employee ID</dt><dd>${escapeHtml(report.employee_id)}</dd></div><div><dt>Employee Name</dt><dd>${escapeHtml(report.employee_name)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(report.department)}</dd></div><div><dt>Designation</dt><dd>${escapeHtml(report.designation)}</dd></div><div><dt>Site / Location</dt><dd>${escapeHtml(report.site||"—")}</dd></div><div><dt>Exit Date</dt><dd>${escapeHtml(report.exit_date)}</dd></div><div><dt>Exit Reason</dt><dd>${escapeHtml(report.reason||"—")}</dd></div><div><dt>Handover Remarks</dt><dd>${escapeHtml(report.remarks||"—")}</dd></div></dl><h3>Asset handover snapshot</h3>${report.assets.length?`<ul class="emp-hold-list">${report.assets.map(item=>`<li><b>${escapeHtml(item.asset_name)}</b>${item.asset_id?` · ${escapeHtml(formatAssetRecordId(item))}`:""}<small>${escapeHtml(item.category||"Asset")} · issued ${escapeHtml(item.issue_date||"—")}</small>${item.notes?`<small>${escapeHtml(item.notes)}</small>`:""}</li>`).join("")}</ul>`:"<p>No issued asset records were saved at the time of exit.</p>"}`:`<p class="emp-action-note">This employee is marked Exited, but no exit snapshot was captured. Use the Exit action before changing status to Exited to create a complete report.</p>`;$("#exit-report-dialog").showModal();}
  //-------------- Start Code for Employee Exit Handover hardcopy print form -----------------
  // Build an A4 handover report from the immutable browser-local exit snapshot (never live asset data).
  function buildExitHandoverPrintHtml(report){
    const printAt=new Date(), stamped=report.handover_at?new Date(report.handover_at):null;
    const pad=value=>String(value).padStart(2,"0"), dateTime=value=>value&&!Number.isNaN(value.getTime())?`${pad(value.getDate())}-${pad(value.getMonth()+1)}-${value.getFullYear()} ${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`:"—";
    const issueStamp=stamped?`${pad(stamped.getDate())}${pad(stamped.getMonth()+1)}${stamped.getFullYear()}${pad(stamped.getHours())}${pad(stamped.getMinutes())}${pad(stamped.getSeconds())}`:"NO-TIMESTAMP";
    const formNo=`AHF-${issueStamp}`, esc=escapeHtml;
    const row=(item,index,team=false)=>{
      const holder=team?`<td>${esc(item.employee_name||item.employee_id||"Team member")}${item.employee_id?`<small>${esc(item.employee_id)}</small>`:""}</td>`:"";
      const disposition=team?"Continues with holder":item.exit_disposition==="give"?`Transferred to ${item.exit_recipient_name||"another employee"}`:"Returned to store";
      return `<tr><td>${index+1}</td><td>${esc(formatAssetRecordId(item)||"—")}</td><td>${esc(item.asset_name||"Asset")}${item.category?`<small>${esc(item.category)}</small>`:""}</td>${holder}<td>${esc(item.issue_date||"—")}</td><td>${esc(disposition)}</td><td>${esc(item.notes||"")}</td></tr>`;
    };
    const table=(title,items,team=false)=>`<section><h2>${esc(title)}</h2>${items?.length?`<table><thead><tr><th>#</th><th>Asset ID</th><th>Asset / Category</th>${team?"<th>Current Holder</th>":""}<th>Issue Date</th><th>Handover / Disposition</th><th>Notes</th></tr></thead><tbody>${items.map((item,index)=>row(item,index,team)).join("")}</tbody></table>`:`<p class="empty">No items were recorded in this section at exit.</p>`}</section>`;
    const list=(title,items,status)=>items?.length?`<section><h2>${esc(title)}</h2><table><thead><tr><th>Facility / Item</th><th>Status</th></tr></thead><tbody>${items.map(item=>`<tr><td>${esc(item)}</td><td>${esc(status)}</td></tr>`).join("")}</tbody></table></section>`:"";
    const summary=`<table class="summary"><tbody><tr><td><small>EMPLOYEE ID</small><b>${esc(report.employee_id)}</b></td><td><small>EMPLOYEE NAME</small><b>${esc(report.employee_name)}</b></td><td><small>DEPARTMENT</small><b>${esc(report.department)}</b></td></tr><tr><td><small>DESIGNATION</small><b>${esc(report.designation)}</b></td><td><small>SITE / LOCATION</small><b>${esc(report.site||"—")}</b></td><td><small>EXIT DATE / REASON</small><b>${esc(formatReportDate(report.exit_date))} · ${esc(report.reason||"—")}</b></td></tr>${report.team_incharge?`<tr><td colspan="3"><small>NEW INCHARGE / HOD</small><b>${esc(report.team_incharge.employee_name)} (${esc(report.team_incharge.employee_id)})</b></td></tr>`:""}</tbody></table>`;
    const remark=report.remarks?`<section><h2>Exit Remarks / Notes</h2><div class="remarks">${esc(report.remarks)}</div></section>`:"";
    const reset=report.mobile_factory_reset_returned?`<section><h2>Mobile Backup &amp; Reset</h2><p>Backup completed; factory reset completed; handset returned to employee after HR/Admin confirmation email.</p></section>`:"";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asset Handover Form · ${esc(report.employee_id)}</title><style>*{box-sizing:border-box}body{margin:0;padding:18px;background:#e8e9eb;color:#202124;font:12px/1.4 Arial,sans-serif}.sheet{max-width:1000px;margin:auto;padding:28px;background:#fff;box-shadow:0 4px 18px #0002}.head{display:flex;justify-content:space-between;gap:20px;padding-bottom:14px;border-bottom:3px solid #242424}.brand b{display:block;font-size:20px}.meta{text-align:right}.meta h1{margin:0;color:#203d68;font-size:19px}.meta p{margin:4px 0}.summary{margin:12px 0}.summary td{width:33.3%;padding:8px}.summary small,.summary b{display:block}.summary small{font-size:9px;color:#656971}.summary b{margin-top:3px}h2{margin:16px 0 0;padding:7px 9px;background:#171717;color:#fff;font-size:12px;text-transform:uppercase;print-color-adjust:exact;-webkit-print-color-adjust:exact}table{width:100%;border-collapse:collapse}th,td{border:1px solid #9da1a8;padding:6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eef0f2;font-size:9px;text-transform:uppercase}td small{display:block;color:#62666d}.empty,.remarks{margin:0;padding:10px;border:1px solid #c9ccd1;color:#62666d}.signatures{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:58px;text-align:center}.signatures div{padding-top:7px;border-top:1px solid #555}.footer{display:flex;justify-content:space-between;margin-top:18px;padding-top:7px;border-top:1px solid #bbb;color:#73777e;font-size:9px}.actions{position:sticky;top:0;display:flex;justify-content:flex-end;gap:8px;padding:10px;background:#252832}.actions button{padding:8px 13px;border:0;border-radius:6px;background:#8467d9;color:#fff;font-weight:bold;cursor:pointer}.actions button+button{background:#555}@page{size:A4 landscape;margin:12mm}@media print{body{padding:0;background:#fff;font-size:10px}.sheet{max-width:none;padding:0;box-shadow:none}.actions{display:none}section,table,.head,.signatures{break-inside:avoid}}</style></head><body><nav class="actions"><button onclick="window.print()">Print Report</button><button onclick="window.close()">Close Tab</button></nav><main class="sheet"><header class="head"><div class="brand"><b>YOUR COMPANY NAME HERE</b></div><div class="meta"><h1>ASSET HANDOVER FORM</h1><p><b>Form No:</b> ${esc(formNo)}</p><p><b>Handover Date / Time:</b> ${esc(dateTime(stamped))}</p><p><b>Print Date / Time:</b> ${esc(dateTime(printAt))}</p></div></header><section><h2>Employee Details (Exiting)</h2>${summary}</section>${table("Direct Assignments — Handover / Disposition",report.own_assets||report.assets||[])}${table("Team Assignments — For Reference",report.team_assets||[],true)}${list("Facilities / Items Returned",report.facilities_returned,"Returned")}${reset}${list("Facilities Disabled / Revoked",report.facilities_to_disable,"Revoked")}${list("Facilities Marked Not Applicable",report.facilities_not_applicable,"N/A")}${list("Assignment Categories Marked Not Applicable",report.assignment_categories_not_applicable,"N/A")}${remark}<section><h2>Additional Remarks / Notes (IT / HR / Admin)</h2><div class="remarks" style="min-height:60px">&nbsp;</div></section><section class="signatures"><div>Employee<br>Signature &amp; Date</div><div>Received By (IT / Admin)<br>Signature &amp; Date</div><div>Authorised By / HR<br>Signature &amp; Date</div></section><footer class="footer"><span>AMS · Generated electronically</span><span>Internal Ref: ${esc(formNo)}</span></footer></main></body></html>`;
  }
  // Display the saved exit snapshot and connect its employee ID to the print action.
  /*
  function openExitReport(employee){const report=exitReports[employee.id],dialog=$("#exit-report-dialog");dialog.dataset.employeeId=employee.id;$("#print-exit-report").hidden=!report;$("#exit-report-title").textContent=`Exit Report · ${employee.name}`;$("#exit-report-content").innerHTML=report?`<dl class="emp-profile-grid"><div><dt>Employee ID</dt><dd>${escapeHtml(report.employee_id)}</dd></div><div><dt>Employee Name</dt><dd>${escapeHtml(report.employee_name)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(report.department)}</dd></div><div><dt>Designation</dt><dd>${escapeHtml(report.designation)}</dd></div><div><dt>Exit Date</dt><dd>${escapeHtml(formatReportDate(report.exit_date))}</dd></div><div><dt>Reason of Exit</dt><dd>${escapeHtml(report.reason||"—")}</dd></div>${report.team_incharge?`<div><dt>New Incharge / HOD</dt><dd>${escapeHtml(report.team_incharge.employee_name)} (${escapeHtml(report.team_incharge.employee_id)})</dd></div>`:""}</dl><h3>Assignment snapshot</h3>${exitAssignmentGroup("Direct assignments",report.own_assets||report.assets||[])}${exitAssignmentGroup("Team assignments",report.team_assets||[],true)}${report.assignment_categories_not_applicable?.length?`<h3>Assignment categories marked N/A</h3><ul class="emp-hold-list">${report.assignment_categories_not_applicable.map(value=>`<li>${escapeHtml(value)} — N/A</li>`).join("")}</ul>`:""}${report.facilities_returned?.length?`<h3>Facilities / items returned</h3><ul class="emp-hold-list">${report.facilities_returned.map(value=>`<li>${escapeHtml(value)} — Returned</li>`).join("")}</ul>`:""}${report.mobile_factory_reset_returned?`<p class="emp-action-note">Mobile backup and factory reset completed; handset returned to the employee after HR/Admin confirmation email.</p>`:""}<h3>Facilities to Disable</h3>${report.facilities_to_disable?.length?`<ul class="emp-hold-list">${report.facilities_to_disable.map(value=>`<li>${escapeHtml(value)} — Revoked</li>`).join("")}</ul>`:"<p class="emp-action-note">No facilities were selected for revocation.</p>"}${report.facilities_not_applicable?.length?`<h4>Facilities marked N/A</h4><ul class="emp-hold-list">${report.facilities_not_applicable.map(value=>`<li>${escapeHtml(value)} — N/A</li>`).join("")}</ul>`:""}`:`<p class="emp-action-note">This employee is marked Exited, but no exit snapshot was captured. Use the Exit action before changing status to Exited to create a complete report.</p>`;$("#exit-report-dialog").showModal();}
  */
  //-------------- Start Code for AMS-Test style Asset Handover hardcopy -----------------
  // Compose the handover sheet with AMS-Test sections while preserving this app's saved Exit snapshot.
  function buildHandoverPrintDocument(report,employee){
    const esc=escapeHtml, handedAt=new Date(report.handover_at), printedAt=new Date();
    const pad=value=>String(value).padStart(2,"0");
    const formNo=Number.isNaN(handedAt.getTime())?"AHF-NO-TIMESTAMP":`AHF-${pad(handedAt.getDate())}${pad(handedAt.getMonth()+1)}${handedAt.getFullYear()}${pad(handedAt.getHours())}${pad(handedAt.getMinutes())}${pad(handedAt.getSeconds())}`;
    const formatTime=value=>Number.isNaN(value.getTime())?"Not Available":`${pad(value.getDate())}-${pad(value.getMonth()+1)}-${value.getFullYear()} ${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`;
    const direct=report.own_assets||report.assets||[], team=report.team_assets||[];
    const returned=direct.filter(item=>item.exit_disposition!=="give"), given=direct.filter(item=>item.exit_disposition==="give");
    const managerName=report.manager_name||employee.manager_name||"-", managerId=report.manager_id||employee.manager_id||"";
    const manager=managerId?`${managerName} (${managerId})`:managerName;
    const incharge=report.team_incharge?`${report.team_incharge.employee_name} (${report.team_incharge.employee_id})`:"N/A - No team transferred";
    const cell=(label,value)=>`<td><small>${esc(label)}</small><b>${esc(value||"—")}</b></td>`;
    const condition=()=>`<span class="condition"><label><input type="checkbox" disabled> Good</label><label><input type="checkbox" disabled> Needs Repair / Service</label><label><input type="checkbox" disabled> Damaged</label></span>`;
    const returnedRows=returned.length?returned.map((item,index)=>`<tr><td>${index+1}</td><td class="mono">${esc(formatAssetRecordId(item)||"—")}</td><td>${esc(item.asset_name||"Asset")}${item.category?` (${esc(item.category)})`:""}</td><td>${esc(item.site||item.currentSite||report.site||"—")}</td><td>${condition()}</td></tr>`).join(""):`<tr><td colspan="5" class="empty">No assets, mobiles, or SIM cards are recorded directly for this employee.</td></tr>`;
    const givenHtml=given.length?`<section><h2 class="accent">Assets Given to Other Employee</h2><table><thead><tr><th>#</th><th>Asset ID</th><th>Asset Name / Type</th><th>Site</th><th>Given To</th><th>Status</th></tr></thead><tbody>${given.map((item,index)=>`<tr><td>${index+1}</td><td class="mono">${esc(formatAssetRecordId(item)||"—")}</td><td>${esc(item.asset_name||"Asset")}${item.category?` (${esc(item.category)})`:""}</td><td>${esc(item.site||item.currentSite||report.site||"—")}</td><td>${esc(item.exit_recipient_name||"—")}${item.exit_recipient_id?` (${esc(item.exit_recipient_id)})`:""}</td><td>Transferred</td></tr>`).join("")}</tbody></table></section>`:"";
    const teamRows=team.length?team.map((item,index)=>`<tr><td>${index+1}</td><td class="mono">${esc(formatAssetRecordId(item)||"—")}</td><td>${esc(item.asset_name||"Asset")}${item.category?` (${esc(item.category)})`:""}</td><td>${esc(item.employee_name||"Team member")}</td><td class="mono">${esc(item.employee_id||"—")}</td><td>${esc(item.site||item.currentSite||"—")}</td><td>Continues with holder</td></tr>`).join(""):`<tr><td colspan="7" class="empty">No subordinate or team assets are recorded for this employee.</td></tr>`;
    const facilityItems=[...(report.facilities_returned||[]).map(item=>({name:item,status:"Return"})),...(report.facilities_to_disable||[]).map(item=>({name:item,status:"Revoke"})),...(report.facilities_not_applicable||[]).map(item=>({name:item,status:"N/A"})),...(report.assignment_categories_not_applicable||[]).map(item=>({name:item,status:"N/A"}))];
    const checklist=[{label:"All listed assets physically returned"},{label:"Asset condition verified by IT/Admin"},...facilityItems.map(item=>({label:item.name,status:item.status}))];
    if(report.mobile_factory_reset_returned)checklist.push({label:"Mobile backup and factory reset completed; handset returned after HR/Admin confirmation email",status:"Completed"});
    if(team.length)checklist.push({label:"Subordinate assets flagged for reassignment (if applicable)"});
    const statusStyles={Revoke:"color:#9d241b;background:#fde9e7;border:1px solid #d9958f",Return:"color:#815000;background:#fff1c9;border:1px solid #e4c86c","N/A":"color:#414750;background:#e9ebee;border:1px solid #b8bdc5",Completed:"color:#126b3c;background:#e2f5e9;border:1px solid #83c39a"};
    //-------------- Start Code for printed facility check marks -----------------
    // Draw a static tick so the selected state survives browser printing and PDF export.
    const checkMark=selected=>`<span class="print-check${selected?" is-checked":""}" aria-label="${selected?"Selected":"Unchecked"}">${selected?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8l3 3 7-8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>':""}</span>`;
    const checklistHtml=checklist.map(item=>`<label>${checkMark(Boolean(item.status))} <span>${esc(item.label)}${item.status?` <strong style="display:inline-block;margin-left:4px;padding:1px 6px;border-radius:10px;font-size:10.5px;font-weight:800;letter-spacing:.02em;${statusStyles[item.status]}">${esc(item.status)}</strong>`:""}</span></label>`).join("");
    //-------------- End of the code -------------------
    const noteRows=[];
    direct.concat(team).forEach(item=>{const tag=formatAssetRecordId(item)||item.asset_name||"Asset";if(item.notes)noteRows.push(`<p><b>${esc(tag)} - Remarks (on record):</b> ${esc(item.notes)}</p>`);});
    direct.forEach(item=>{const tag=formatAssetRecordId(item)||item.asset_name||"Asset",status=item.exit_disposition==="give"?`Transferred to ${item.exit_recipient_name||"another employee"}`:"Returned to store";noteRows.push(`<p><b>${esc(tag)} - Exit / Return / Give:</b> ${esc(status)}${item.issue_date?` · Issue date: ${esc(item.issue_date)}`:""}</p>`);});
    const printableRemarks=cleanHandoverRemarks(report.remarks);
    if(printableRemarks)noteRows.push(`<p><b>Exit / Handover Remarks:</b> ${esc(printableRemarks)}</p>`);
    //-------------- Start Code for the email handover review note on print -----------------
    const emailSelected=(report.facilities_to_disable||[]).some(name=>["email login","email access"].includes(String(name).trim().toLowerCase()));
    const emailReviewText="Email Password and Two Step Authorisation reset for email backup, once done and confirm by HOD than we will Revoke.";
    if(emailSelected&&emailReviewText&&!String(report.remarks||"").includes(emailReviewText))
      noteRows.push(`<p><b>Email Login note for review:</b> ${esc(emailReviewText)}<br><em>Wording and process to be decided later.</em></p>`);
    //-------------- End of the code -------------------
    if(!noteRows.length)noteRows.push(`<p class="muted">No remarks recorded against the asset(s) in the system.</p>`);
    const details=`<table class="details"><tbody><tr>${cell("Employee ID",report.employee_id)}${cell("Full Name",report.employee_name)}</tr><tr>${cell("Department",report.department)}${cell("Designation",report.designation)}</tr><tr>${cell("Site / Location",report.site||employee.site)}${cell("Reporting Manager",manager)}</tr><tr>${cell("New Incharge / HOD",incharge)}<td></td></tr><tr><td colspan="2" class="reason"><small>Exit Reason</small><b>${esc(report.reason||"—")}</b><div class="write-line"></div></td></tr><tr>${cell("Date of Exit",formatReportDate(report.exit_date))}${cell("Form Generated",formatReportDate(localDateInputValue(printedAt)))}</tr><tr>${cell("Handover Date / Time",formatTime(handedAt))}${cell("Print Date / Time",formatTime(printedAt))}</tr><tr>${cell("Assets Returned",String(returned.length))}${cell("Assets Given to Other Employee",given.length?String(given.length):"N/A")}</tr></tbody></table>`;
    const terms=["The exiting employee confirms that all company asset(s) listed above have been returned in the condition stated.","The IT/Admin representative confirms physical verification of all returned asset(s).","Any asset(s) lost or found damaged beyond normal wear may be subject to recovery as per company policy.","This form serves as the official record of asset handover and must be retained for audit purposes."];
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asset Handover Form - ${esc(report.employee_id)}</title><style>*{box-sizing:border-box}body{margin:0;padding:18px;background:#e5e6e8;color:#202124;font:11px/1.4 Arial,sans-serif}.sheet{max-width:1000px;margin:auto;padding:24px 30px;background:#fff;box-shadow:0 3px 16px #0002}.actions{position:sticky;top:0;z-index:2;display:flex;justify-content:flex-end;gap:8px;padding:9px;background:#252832}.actions button{padding:8px 13px;border:0;border-radius:5px;background:#8467d9;color:#fff;font-weight:700;cursor:pointer}.actions button:last-child{background:#555}.head{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:4px 0 13px;border-bottom:3px solid #202020}.brand b{display:block;font-size:20px}.brand em{font-size:10px;color:#555}.meta{text-align:right}.meta h1{margin:0 0 4px;color:#c0392b;font-size:16px}.meta p{margin:2px 0}.section{margin-top:13px}h2{margin:0;padding:6px 9px;background:#171717;color:#fff;font-size:10px;letter-spacing:.04em;text-transform:uppercase;print-color-adjust:exact;-webkit-print-color-adjust:exact}h2.accent{background:#c0392b}table{width:100%;border-collapse:collapse}th,td{border:1px solid #aeb0b3;padding:5px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eceef0;font-size:8px;text-transform:uppercase}.details td{width:50%;height:32px}.details small,.details b{display:block}.details small{margin-bottom:2px;color:#64666a;font-size:8px;text-transform:uppercase}.details b{font-size:10px}.details .reason{height:54px}.write-line{height:19px;border-bottom:1px solid #444}.returned-table td:first-child,.returned-table th:first-child{width:26px}.mono{font-family:Consolas,monospace}.condition{display:flex;gap:7px;align-items:center;white-space:nowrap}.condition label{font-size:8px}.checkgrid{display:grid;grid-template-columns:1fr 1fr;gap:0 18px;padding:8px 12px;border:1px solid #aaa}.checkgrid label{display:flex;align-items:flex-start;gap:5px;margin:2px 0;font-size:9px}.print-check{display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;flex:0 0 12px;margin-top:1px;border:1px solid #555;border-radius:2px;color:#111;vertical-align:middle}.print-check svg{display:block;width:11px;height:11px}.print-check.is-checked{border:1.5px solid #111}.empty{text-align:center;color:#666}.remarks{padding:8px 10px;border:1px solid #aaa;font-size:9px}.remarks p{margin:3px 0;white-space:pre-wrap}.muted{color:#777;font-style:italic}.additional{min-height:64px;padding:9px 10px;border:1px solid #c8b6aa;border-left:4px solid #c0392b;background:#fffaf4}.additional em{color:#777}.additional .line{margin-top:26px;border-bottom:1px dotted #777}.additional .sign{display:flex;justify-content:space-between;margin-top:6px;font-size:8px}.terms{margin-top:12px;padding:8px 10px;border:1px solid #ccc;background:#fafafa;font-size:8px}.terms ol{margin:0;padding-left:18px}.terms li{padding:2px 0}.signatures{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:48px;text-align:center}.signatures div{padding-top:6px;border-top:1px solid #555;font-size:9px}.footer{display:flex;justify-content:space-between;margin-top:15px;padding-top:6px;border-top:1px solid #bbb;color:#777;font-size:8px}@page{margin:10mm 12mm}@media print{body{padding:0;background:#fff;font-size:9px}.sheet{max-width:none;padding:0;box-shadow:none}.actions{display:none}.section,table,.head,.terms,.signatures{break-inside:avoid}h2{break-after:avoid}}@media(max-width:700px){body{padding:6px}.sheet{padding:12px}.head{align-items:flex-start;flex-direction:column}.meta{text-align:left}.checkgrid{grid-template-columns:1fr}.signatures{gap:8px;font-size:8px}.condition{flex-wrap:wrap;white-space:normal}}</style></head><body><nav class="actions"><button onclick="window.print()">Print Report</button><button onclick="window.close()">Close Tab</button></nav><main class="sheet"><header class="head"><div class="brand"><b>YOUR COMPANY NAME HERE</b></div><div class="meta"><h1>ASSET HANDOVER FORM</h1><p><b>Form No:</b> ${esc(formNo)}</p><p><b>Date Generated:</b> ${esc(formatReportDate(localDateInputValue(printedAt)))}</p></div></header><section class="section"><h2>Employee Details (Exiting)</h2>${details}</section><section class="section"><h2 class="accent">Assets Returned (Direct Assignment Only)</h2><table class="returned-table"><thead><tr><th>#</th><th>Asset ID</th><th>Asset Name / Type</th><th>Site</th><th>Condition at Return</th></tr></thead><tbody>${returnedRows}</tbody></table></section>${givenHtml}<section class="section"><h2 class="accent">Subordinate / Team Assets (For Reference)</h2><table><thead><tr><th>#</th><th>Asset ID</th><th>Asset Name / Type</th><th>Held By</th><th>Employee ID</th><th>Site</th><th>Status</th></tr></thead><tbody>${teamRows}</tbody></table></section><section class="section"><h2 class="accent">Clearance Checklist</h2><div class="checkgrid">${checklistHtml}</div></section><section class="section"><h2>Remarks / Notes</h2><div class="remarks">${noteRows.join("")}</div></section><section class="section"><h2 class="accent">Additional Remarks / Notes (IT/HR/Admin)</h2><div class="additional"><em>(Blank - to be filled in writing by IT / HR / Admin, if applicable)</em><div class="line"></div><div class="sign"><span>Name &amp; Signature (IT / HR / Admin): ____________________</span><span>Date: __________</span></div></div></section><section class="terms"><ol>${terms.map(term=>`<li>${esc(term)}</li>`).join("")}</ol></section><section class="signatures"><div>Employee<br>Signature &amp; Date</div><div>Received By (IT / Admin)<br>Signature &amp; Date</div><div>Authorised By<br>Signature &amp; Date</div></section><footer class="footer"><span>AMS v4 - Generated electronically</span><span>Internal Ref: ${esc(formNo)} · ${returned.length} asset(s) returned</span></footer></main></body></html>`;
  }
  //-------------- End Code for AMS-Test style Asset Handover hardcopy -------------------
  //-------------- Start Code for opening the Exit Handover print page -----------------
  // Open the printable handover page directly from the employee Actions menu.
  function openExitReport(employee){
    const report=exitReports[employee.id];
    if(!report){alert("No saved Exit snapshot is available to print. Mark this employee as Exited using the Exit action first.");return;}
    const printTab=window.open("about:blank","_blank");
    if(!printTab){alert("The print tab was blocked. Allow pop-ups for this local portal and try again.");return;}
    printTab.document.open();
    printTab.document.write(buildHandoverPrintDocument(report,employee));
    printTab.document.close();
    // Match AMS-Test print behavior; margin-only @page CSS keeps browser Layout and Paper size options enabled.
    window.setTimeout(()=>{try{printTab.focus();printTab.print();}catch(_){/* The Print Report button remains available in the opened page. */}},500);
  }
  //-------------- End Code for opening the Exit Handover print page -------------------
  //-------------- End Code for Employee Exit Handover hardcopy print form -------------------
  // Close the lifecycle dialogs from their close and cancel controls.
  document.querySelectorAll("[data-close-action]").forEach(button=>button.addEventListener("click",()=>button.closest("dialog").close()));
  // Allow keyboard users to dismiss the floating employee row menu.
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeActionMenus();});
  //============== End Code for Employee row Actions menu and browser-local lifecycle records ==============
  document.querySelectorAll("[data-close-dialog]").forEach(button=>button.addEventListener("click",()=>formDialog.close()));document.querySelectorAll("[data-close-profile]").forEach(button=>button.addEventListener("click",()=>profileDialog.close()));document.querySelectorAll("[data-close-import-report]").forEach(button=>button.addEventListener("click",()=>$("#import-report-dialog").close()));
  // Template and export formats are chosen directly from the shared menu.
  document.addEventListener("portal:select",event=>{
    const {action,value:extension}=event.detail;
    if(action==="employee-template"){
      if(extension==="csv"){downloadCsv([templateLabels],"employee-master-template.csv");return;}
      const guide=[["Employee Master template guide"],["Asterisk (*) marks a required column."],["Prepare records on the Employee Master sheet."],["Required: Employee ID (Legacy), Employee Name, Department and Designation."],["Other fields are optional. Blank Status defaults to Active."],["Records are stored in this browser only."]];
      downloadWorkbook([{name:"Employee Master",rows:[templateLabels]},{name:"Read Me",rows:guide}],"employee-master-template."+extension,extension);
    }
    if(action==="employee-export"){
      if(extension==="csv"){downloadCsv(exportRows(),"employee-master-export.csv");return;}
      downloadWorkbook([{name:"Employee Master",rows:exportRows()}],"employee-master-export."+extension,extension);
    }
  });
  $("#import-employees").addEventListener("change",async event=>{const file=event.target.files[0];if(!file)return;try{let matrix;if(/\.csv$/i.test(file.name))matrix=parseCsv(await file.text());else if(window.XLSX){const workbook=XLSX.read(await file.arrayBuffer(),{type:"array",cellText:true,cellDates:false});const firstSheet=workbook.Sheets[workbook.SheetNames[0]];matrix=XLSX.utils.sheet_to_json(firstSheet,{header:1,defval:"",raw:false});}else throw new Error("Excel support is unavailable. Please import CSV.");importRows(matrix);}catch(error){alert(error.message);}finally{event.target.value="";}});
  // Render records after setup and establish the current employee totals.
  render();
})();
/*============== End of the code ==============*/





