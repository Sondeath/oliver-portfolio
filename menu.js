document.documentElement.classList.add("js");
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Native dialog keeps keyboard focus inside the mobile navigation.
const menu = document.getElementById("mobile-menu");
const toggle = document.querySelector(".menu-toggle");
toggle.hidden = false;
toggle.addEventListener("click", () => {
  menu.showModal();
  toggle.setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");
});
document
  .querySelector(".menu-close")
  .addEventListener("click", () => menu.close());
menu.addEventListener("close", () => {
  toggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
  toggle.focus({ preventScroll: true });
});
menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.close();
    const target = link.hash && document.getElementById(link.hash.slice(1));
    if (target)
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
  });
});
window.matchMedia("(min-width: 761px)").addEventListener("change", (event) => {
  if (event.matches && menu.open) menu.close();
});
