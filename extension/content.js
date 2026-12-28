console.log("Piper Content Script Loaded");

if (!document.getElementById("piper-floating-player")) {

  const player = document.createElement("div");

  player.id = "piper-floating-player";

  player.innerHTML = `
    <div class="piper-header" id="piper-drag">

      <span class="piper-title">♫ Persian Reader</span>

      <button id="piper-minimize">−</button>

      <button id="piper-close">×</button>

    </div>

    <div class="piper-body">

      <div id="piper-status">
        آماده خواندن
      </div>

      <div class="piper-controls">

        <button id="piper-play">▶</button>

        <button id="piper-pause">Ⅱ</button>

        <button id="piper-stop">■</button>

        <button id="piper-download">↓</button>

      </div>

      <input
        id="piper-seek"
        type="range"
        min="0"
        max="1000"
        value="0"
      >

      <div class="piper-time">
        <span id="piper-current">00:00</span>
        <span id="piper-duration">00:00</span>
      </div>

    </div>
  `;

  document.documentElement.appendChild(player);

  const $ = id => document.getElementById(id);

  function send(type, extra = {}) {
    chrome.runtime.sendMessage({
      target: "background",
      type,
      ...extra
    }).then(result => {
      if (result?.success === false) {
        $("piper-status").textContent = result.error;
      }
    }).catch(error => {
      $("piper-status").textContent = error.message;
    });
  }

  $("piper-play").onclick = () => send("PLAY");

  $("piper-pause").onclick = () => send("PAUSE");

  $("piper-stop").onclick = () => send("STOP");

  $("piper-download").onclick = () => send("DOWNLOAD");

  $("piper-seek").onchange = event => {
    const time = Number(event.target.value) / 1000;

    const duration = Number(player.dataset.duration);

    if (duration) {
      send("SEEK", {
        time: time * duration
      });
    }
  };

  $("piper-minimize").onclick = () => {
    player.classList.toggle("minimized");
  };

  $("piper-close").onclick = () => {
    player.remove();
  };

  // دریافت وضعیت پخش

  chrome.runtime.onMessage.addListener(message => {

    if (message.target !== "content") return;

    switch (message.type) {

      case "STATUS":
        $("piper-status").textContent = message.status;
        break;

      case "READY":
        player.dataset.duration = message.duration;

        $("piper-duration").textContent =
          formatTime(message.duration);

        $("piper-status").textContent = message.status;
        break;

      case "PROGRESS":
        $("piper-current").textContent =
          formatTime(message.currentTime);

        $("piper-duration").textContent =
          formatTime(message.duration);

        $("piper-seek").value =
          message.duration
            ? (message.currentTime / message.duration) * 1000
            : 0;

        break;

      case "PLAYING":
        $("piper-status").textContent = "در حال پخش...";
        break;

      case "PAUSED":
        $("piper-status").textContent = "پخش متوقف شده است.";
        break;

      case "STOPPED":
      case "ENDED":
        $("piper-status").textContent = message.status;
        $("piper-seek").value = 0;
        $("piper-current").textContent = "00:00";
        break;
    }
  });

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  // جابه‌جایی پنل با ماوس

  const header = $("piper-drag");

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  header.addEventListener("pointerdown", event => {

    if (event.target.closest("button")) return;

    dragging = true;

    const rect = player.getBoundingClientRect();

    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;

    header.setPointerCapture(event.pointerId);

  });

  header.addEventListener("pointermove", event => {

    if (!dragging) return;

    const x = Math.max(
      0,
      Math.min(window.innerWidth - player.offsetWidth,
        event.clientX - offsetX)
    );

    const y = Math.max(
      0,
      Math.min(window.innerHeight - 40,
        event.clientY - offsetY)
    );

    player.style.left = `${x}px`;
    player.style.top = `${y}px`;
    player.style.right = "auto";
    player.style.bottom = "auto";

  });

  header.addEventListener("pointerup", () => {
    dragging = false;
  });

}