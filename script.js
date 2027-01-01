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
