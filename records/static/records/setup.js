/*-------------- Start Code for explicit browser migration -----------------*/
(() => {
  "use strict";
  const button=document.querySelector("#import-browser"),result=document.querySelector("#result");
  const keys=["ams-employee-master-v3","ams-asset-master-v1","ams-operations-preview-v1"];
  const csrf=()=>decodeURIComponent(document.cookie.split("; ").find(x=>x.startsWith("csrftoken="))?.slice(10)||"");
  async function clean(documents){
    const response=await fetch("/data/clean-browser/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":csrf()},body:JSON.stringify({documents})});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||"Cleanup failed.");
    return data.documents;
  }
  document.querySelector("#clean-browser").addEventListener("click",async()=>{
    if(!confirm("Remove only unchanged known samples from this browser? Your other records and database will be kept."))return;
    try{
      const original={},next={},documents={};
      for(const key of keys){const raw=localStorage.getItem(key);if(raw!==null){original[key]=raw;documents[key]=JSON.parse(raw);}}
      if(Object.keys(documents).length)Object.assign(next,await clean(documents));
      for(const legacy of ["ams-employees-preview-v2","ams-employees-preview-v1"]){
        const raw=localStorage.getItem(legacy);if(raw===null)continue;
        original[legacy]=raw;const value=JSON.parse(raw);
        const wrapped=legacy.endsWith("v1")?{employees:value}:value;
        if(!wrapped||!Array.isArray(wrapped.employees))continue;
        const cleaned=await clean({[keys[0]]:wrapped});
        next[legacy]=legacy.endsWith("v1")?cleaned[keys[0]].employees:cleaned[keys[0]];
      }
      const written=[];
      try{
        for(const [key,value] of Object.entries(next)){
          if(localStorage.getItem(key)!==original[key])throw Error("Browser data changed in another tab. Refresh and retry.");
          localStorage.setItem(key,JSON.stringify(value));written.push(key);
        }
      }catch(error){for(const key of written.reverse()){try{localStorage.setItem(key,original[key]);}catch(_){}}throw error;}
      result.textContent=written.length?"Browser sample cleanup complete.":"No saved browser records found for this address.";
    }catch(error){result.textContent=error.message;}
  });
  button.addEventListener("click",()=>{
    try{
      const documents={};
      for(const key of keys){const raw=localStorage.getItem(key);if(raw!==null)documents[key]=JSON.parse(raw);}
      if(!Object.keys(documents).length){result.textContent="No saved browser records were found for this address.";return;}
      if(!confirm("Import this browser’s records into the empty database? Unchanged known samples will be skipped."))return;
      const csrf=document.cookie.split("; ").find(x=>x.startsWith("csrftoken="))?.slice(10)||"";
      fetch("/data/import-browser/",{method:"POST",headers:{"Content-Type":"application/json","X-CSRFToken":decodeURIComponent(csrf)},body:JSON.stringify({documents})})
        .then(async response=>{const data=await response.json();if(!response.ok)throw Error(data.error||"Import failed.");result.textContent="Import complete. Original browser data was retained.";})
        .catch(error=>{result.textContent=error.message;});
    }catch(error){result.textContent=error.message;}
  });
})();
/*-------------- End of the code ------------------------------*/
