const audio = document.getElementById("audio");

let audioUrl = null;
let isReady = false;

function notify(message) {
  chrome.runtime.sendMessage({
    target: "popup",
    ...message
  }).catch(() => {});

  chrome.runtime.sendMessage({
    target: "content",
    ...message
  }).catch(() => {});
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

async function generateAudio(text) {
  audio.pause();

  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }

  notify({
    type: "STATUS",
    status: "در حال ساخت فایل صوتی..."
  });

  const response = await fetch(
    "http://127.0.0.1:8765/synthesize",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    }
  );

  if (!response.ok) {
    throw new Error(`خطای سرور: ${response.status}`);
  }

  const blob = await response.blob();

  if (!blob.size) {
    throw new Error("فایل صوتی خالی است.");
  }

  audioUrl = URL.createObjectURL(blob);
  audio.src = audioUrl;

  await new Promise((resolve, reject) => {
    audio.addEventListener("loadedmetadata", resolve, { once: true });
    audio.addEventListener("error", reject, { once: true });
    audio.load();
  });

  await audio.play();

  isReady = true;

  notify({
    type: "READY",
    duration: audio.duration,
    status: "در حال خواندن صفحه..."
  });

  return { success: true };
}

function stopAudio() {
  audio.pause();
  audio.currentTime = 0;
  audio.removeAttribute("src");
  audio.load();

  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }

  isReady = false;

  notify({
    type: "STOPPED",
    status: "پخش متوقف شد."
  });
}

function downloadAudio() {
  if (!audioUrl) return;

  const link = document.createElement("a");

  link.href = audioUrl;
  link.download = `Persian-Reader-${Date.now()}.wav`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  notify({
    type: "STATUS",
    status: "دانلود فایل صوتی آغاز شد."
  });
}

audio.addEventListener("timeupdate", () => {
  notify({
    type: "PROGRESS",
    currentTime: audio.currentTime,
    duration: audio.duration
  });
});

audio.addEventListener("play", () => {
  notify({
    type: "PLAYING"
  });
});

audio.addEventListener("pause", () => {
  if (isReady && !audio.ended) {
    notify({
      type: "PAUSED"
    });
  }
});

audio.addEventListener("ended", () => {
  notify({
    type: "ENDED",
    status: "خواندن صفحه به پایان رسید."
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== "offscreen") return;

  (async () => {
    try {
      let result = { success: true };

      switch (message.type) {

        case "PING":
          result = { success: true, ready: true };
          break;
          
        case "GENERATE":
          result = await generateAudio(message.text);
          break;

        case "PLAY":
          if (audio.src) await audio.play();
          break;

        case "PAUSE":
          audio.pause();
          break;

        case "STOP":
          stopAudio();
          break;

        case "SEEK":
          if (Number.isFinite(audio.duration)) {
            audio.currentTime = Math.max(
              0,
              Math.min(audio.duration, message.time)
            );
          }
          break;

        case "DOWNLOAD":
          downloadAudio();
          break;

        case "GET_STATE":
          result = {
            success: true,
            ready: isReady,
            playing: !audio.paused && !audio.ended,
            currentTime: audio.currentTime || 0,
            duration: Number.isFinite(audio.duration) ? audio.duration : 0
          };
          break;

        default:
          throw new Error("دستور ناشناخته است.");
      }

      sendResponse(result);

    } catch (error) {
      notify({
        type: "STATUS",
        status: `خطا: ${error.message}`
      });

      sendResponse({
        success: false,
        error: error.message
      });
    }
  })();

  return true;
});