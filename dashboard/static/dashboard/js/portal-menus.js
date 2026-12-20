/*============== Start Code for shared portal menus ==============*/
(() => {
  "use strict";
  let active=null;
  function close(restoreFocus=false) {
    if(!active)return;
    const {host,trigger,menu}=active;active=null;
    menu.hidden=true;menu.removeAttribute("style");host.append(menu);
    trigger.setAttribute("aria-expanded","false");
    if(restoreFocus)trigger.focus();
  }
  function open(host) {
    const trigger=host.querySelector("[data-menu-trigger]"),menu=host.querySelector("[data-menu-panel]");
    if(active?.trigger===trigger){close(true);return;}
    close();active={host,trigger,menu};menu.dataset.tooltipMenu=host.dataset.menuAction||"";document.body.append(menu);menu.hidden=false;
    trigger.setAttribute("aria-expanded","true");
    const box=trigger.getBoundingClientRect(),width=Math.min(210,window.innerWidth-16);
    menu.style.width=width+"px";menu.style.left=Math.max(8,Math.min(box.right-width,window.innerWidth-width-8))+"px";
    const height=menu.getBoundingClientRect().height;
    menu.style.top=(box.bottom+5+height<=window.innerHeight-8?box.bottom+5:Math.max(8,box.top-height-5))+"px";
    menu.querySelector("button:not(:disabled)")?.focus();
  }
  document.addEventListener("click",event=>{
    const trigger=event.target.closest("[data-menu-trigger]");
    if(trigger){event.preventDefault();open(trigger.closest("[data-portal-menu]"));return;}
    const choice=event.target.closest("[data-menu-value]");
    if(choice&&active?.menu.contains(choice)){
      const host=active.host,value=choice.dataset.menuValue;close(true);
      if(host.dataset.fileTarget){
        const input=document.getElementById(host.dataset.fileTarget);
        input.accept="."+value;input.value="";input.click();
      } else host.dispatchEvent(new CustomEvent("portal:select",{bubbles:true,detail:{action:host.dataset.menuAction,value}}));
      return;
    }
    if(active&&!active.menu.contains(event.target))close();
  });
  document.addEventListener("keydown",event=>{
    if(!active)return;
    if(event.key==="Escape"){event.preventDefault();close(true);return;}
    if(event.key==="Tab"){close(true);return;}
    if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
    event.preventDefault();
    const items=[...active.menu.querySelectorAll("button:not(:disabled)")];if(!items.length)return;
    const index=items.indexOf(document.activeElement);
    const next=event.key==="Home"?0:event.key==="End"?items.length-1:(index+(event.key==="ArrowDown"?1:-1)+items.length)%items.length;
    items[next].focus();
  });
  window.addEventListener("resize",()=>close());
  window.addEventListener("scroll",event=>{if(active&&(!(event.target instanceof Node)||!active.menu.contains(event.target)))close();},true);
})();
/*============== End of the code ==============*/
