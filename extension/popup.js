const readBtn = document.getElementById("readBtn");
const stopBtn = document.getElementById("stopBtn");
const playPauseBtn = document.getElementById("playPauseBtn");

const statusBox = document.getElementById("status");
const playerArea = document.getElementById("playerArea");
const playingIndicator = document.getElementById("playingIndicator");

const seekBar = document.getElementById("seekBar");
const currentTimeLabel = document.getElementById("currentTime");
const durationLabel = document.getElementById("duration");
const downloadBtn = document.getElementById("downloadBtn");

let isPlaying = false;
let isReady = false;
let duration = 0;

function setStatus(message) {
  statusBox.textContent = message;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";

  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const secs = total % 60;

  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updatePlayButton(playing) {
  isPlaying = playing;

  playPauseBtn.textContent = playing ? "Ⅱ" : "▶";

  playPauseBtn.setAttribute(
    "aria-label",
    playing ? "توقف موقت" : "پخش"
  );

  playingIndicator.classList.toggle("paused", !playing);
}

function updateTimeline(currentTime, totalDuration) {
  if (Number.isFinite(totalDuration) && totalDuration > 0) {
    duration = totalDuration;

    currentTimeLabel.textContent = formatTime(currentTime);
    durationLabel.textContent = formatTime(duration);

    const progress = (currentTime / duration) * 1000;

    seekBar.value = Math.max(0, Math.min(1000, progress));

    seekBar.style.setProperty(
      "--progress",
      `${(currentTime / duration) * 100}%`
    );
  } else {
    currentTimeLabel.textContent = formatTime(currentTime);
  }
}

function showPlayer() {
  playerArea.classList.remove("hidden");

  playPauseBtn.disabled = false;
  stopBtn.disabled = false;
  seekBar.disabled = false;
  downloadBtn.disabled = false;
}

function clearPlayer() {
  isReady = false;
  duration = 0;

  playerArea.classList.add("hidden");

  playPauseBtn.disabled = true;
  stopBtn.disabled = true;
  seekBar.disabled = true;
  downloadBtn.disabled = true;

  seekBar.value = 0;

  seekBar.style.setProperty("--progress", "0%");

  currentTimeLabel.textContent = "00:00";
  durationLabel.textContent = "00:00";

  updatePlayButton(false);
}

// Send command to background

async function sendCommand(type, extra = {}) {
  const result = await chrome.runtime.sendMessage({
    target: "background",
    type,
    ...extra
  });

  if (!result?.success) {
    throw new Error(result?.error || "اجرای دستور ناموفق بود.");
  }

  return result;
}

// Read current page

readBtn.addEventListener("click", async () => {
  readBtn.disabled = true;

  setStatus("در حال استخراج متن صفحه...");

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab?.id) {
      throw new Error("تب فعالی پیدا نشد.");
    }

    const injected = await chrome.scripting.executeScript({
      target: {
        tabId: tab.id
      },

      func: () => {
        const clone = document.body.cloneNode(true);

        clone.querySelectorAll(
          "script, style, noscript, nav, footer, header, aside, button, input, textarea, select, [aria-hidden='true']"
        ).forEach(el => el.remove());

        return (clone.innerText || clone.textContent || "")
          .replace(/\s+/g, " ")
          .trim();
      }
    });

    const pageText = injected?.[0]?.result || "";

    if (!pageText) {
      throw new Error("متنی در این صفحه پیدا نشد.");
    }

    setStatus("در حال ساخت فایل صوتی...");

    await sendCommand("GENERATE", {
      text: pageText
    });

    isReady = true;

    showPlayer();

    setStatus("خواندن صفحه آغاز شد.");

  } catch (error) {
    console.error(error);
    setStatus(`خطا: ${error.message}`);
  } finally {
    readBtn.disabled = false;
  }
});

// Play / Pause

playPauseBtn.addEventListener("click", async () => {
  if (!isReady) return;

  try {
    await sendCommand(isPlaying ? "PAUSE" : "PLAY");
  } catch (error) {
    setStatus(`خطا: ${error.message}`);
  }
});

// Stop

stopBtn.addEventListener("click", async () => {
  try {
    await sendCommand("STOP");

    clearPlayer();

    setStatus("پخش متوقف شد.");
  } catch (error) {
    setStatus(`خطا: ${error.message}`);
  }
});

// Timeline

seekBar.addEventListener("change", async () => {
  if (!duration) return;

  const time = (Number(seekBar.value) / 1000) * duration;

  try {
    await sendCommand("SEEK", {
      time
    });

    updateTimeline(time, duration);
  } catch (error) {
    setStatus(`خطا: ${error.message}`);
  }
});

// Download

downloadBtn.addEventListener("click", async () => {
  try {
    await sendCommand("DOWNLOAD");

    setStatus("دانلود فایل صوتی آغاز شد.");
  } catch (error) {
    setStatus(`خطا: ${error.message}`);
  }
});

// Receive events from offscreen

chrome.runtime.onMessage.addListener(message => {
  if (message?.target !== "popup") return;

  switch (message.type) {
    case "READY":
      isReady = true;
      showPlayer();

      if (Number.isFinite(message.duration)) {
        duration = message.duration;
        durationLabel.textContent = formatTime(duration);
      }

      setStatus(message.status || "فایل صوتی آماده است.");
      break;

    case "PLAYING":
      updatePlayButton(true);
      setStatus("در حال پخش...");
      break;

    case "PAUSED":
      updatePlayButton(false);
      setStatus("پخش متوقف شده است.");
      break;

    case "PROGRESS":
      updateTimeline(
        message.currentTime,
        message.duration
      );
      break;

    case "ENDED":
      updatePlayButton(false);
      setStatus("خواندن صفحه به پایان رسید.");
      break;

    case "STOPPED":
      clearPlayer();
      setStatus(message.status || "پخش متوقف شد.");
      break;

    case "STATUS":
      setStatus(message.status || "");
      break;
  }
});

// Restore player state when popup opens

async function restorePlayer() {
  try {
    const result = await sendCommand("GET_STATE");

    if (!result.ready) {
      clearPlayer();
      return;
    }

    isReady = true;

    showPlayer();

    updatePlayButton(result.playing);

    updateTimeline(
      result.currentTime,
      result.duration
    );

    setStatus(
      result.playing
        ? "در حال پخش..."
        : "فایل صوتی آماده است."
    );

  } catch (error) {
    console.error("Restore Error:", error);
  }
}

restorePlayer();