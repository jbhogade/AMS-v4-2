/*-------------- Start Code for database-backed portal storage -----------------*/
(() => {
  "use strict";
  const keys=["ams-employee-master-v3","ams-asset-master-v1","ams-operations-preview-v1"];
  const nativeGet=Storage.prototype.getItem, nativeSet=Storage.prototype.setItem, nativeRemove=Storage.prototype.removeItem;
  let documents={}, available=false;
  const csrf=()=>document.cookie.split("; ").find(x=>x.startsWith("csrftoken="))?.slice(10)||"";
  function request(method,url,data) {
    const xhr=new XMLHttpRequest();
    xhr.open(method,url,false);
    if(data){xhr.setRequestHeader("Content-Type","application/json");xhr.setRequestHeader("X-CSRFToken",decodeURIComponent(csrf()));}
    xhr.send(data?JSON.stringify(data):null);
    if(xhr.status===401||xhr.responseURL.includes("/accounts/login/"))throw Error("Sign in again to continue.");
    let result;try{result=JSON.parse(xhr.responseText);}catch(_){throw Error("The database service is unavailable.");}
    if(xhr.status<200||xhr.status>=300)throw Error(result.error||"Database request failed.");
    return result;
  }
  function warn(message) {
    const show=()=>{const banner=document.createElement("div");banner.className="notice";banner.setAttribute("role","alert");
      banner.textContent=message;document.querySelector(".content")?.prepend(banner);};
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",show);else show();
  }
  try{documents=request("GET","/data/documents/").documents;available=true;}
  catch(error){warn("Database connection unavailable. Changes cannot be saved. "+error.message);}
  function persist(key,value) {
    if(!available)throw Error("Database connection unavailable. No changes were saved.");
    const revision=documents[key]?.revision||0;
    const result=request("POST","/data/documents/",{key,value,revision});
    documents[key]={revision:result.revision,value};
  }
  Storage.prototype.getItem=function(key){
    if(this===localStorage&&keys.includes(key))return documents[key]?.value==null?null:JSON.stringify(documents[key].value);
    return nativeGet.call(this,key);
  };
  Storage.prototype.setItem=function(key,value){
    if(this===localStorage&&keys.includes(key)){persist(key,JSON.parse(value));return;}
    return nativeSet.call(this,key,value);
  };
  Storage.prototype.removeItem=function(key){
    if(this===localStorage&&keys.includes(key)){persist(key,null);return;}
    return nativeRemove.call(this,key);
  };
})();
/*-------------- End of the code ------------------------------*/
