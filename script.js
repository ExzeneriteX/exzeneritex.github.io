const timeEl = document.getElementById("live-time");
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });

  function updateClock() {
    timeEl.textContent = formatter.format(new Date());
  }

  updateClock();
  setInterval(updateClock, 1000);

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("img").forEach((img) => {
    if (img.closest(".img-cart")) return;
    const wrap = document.createElement("span");
    wrap.className = "img-cart";
    if (img.classList.contains("img-termux")) {
      wrap.classList.add("img-cart--termux");
      wrap.style.setProperty("--depth", "12px");
    }
    img.replaceWith(wrap);
    wrap.appendChild(img);
  });
});
