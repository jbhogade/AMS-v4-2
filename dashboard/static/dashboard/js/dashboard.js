/*============== Start Code for theme selection -----------------*/
(() => {
  // Restore and save the selected color palette in this browser.
  const selector = document.querySelector("#theme-select");
  const saved = window.localStorage.getItem("ams-dashboard-theme");
  if (saved && [...selector.options].some((item) => item.value === saved)) {
    document.documentElement.dataset.theme = saved;
    selector.value = saved;
  }
  selector.addEventListener("change", () => {
    document.documentElement.dataset.theme = selector.value;
    window.localStorage.setItem("ams-dashboard-theme", selector.value);
  });
})();
/*-------------- End of the code -----------------*/
