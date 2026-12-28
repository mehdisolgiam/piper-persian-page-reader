let creatingOffscreen = null;

async function setupOffscreen() {
  const url = chrome.runtime.getURL("offscreen.html");

  const existing = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [url]
  });

  if (existing.length) return;

  if (!creatingOffscreen) {
    creatingOffscreen = chrome.offscreen.createDocument({
      url: "offscreen.html",
      reasons: ["AUDIO_PLAYBACK"],
      justification: "Play Persian speech independently of popup."
    });
  }

  try {
    await creatingOffscreen;
  } finally {
    creatingOffscreen = null;
  }
}

async function sendToOffscreen(message) {
  await setupOffscreen();

  for (let i = 0; i < 15; i++) {
    try {
      const ping = await chrome.runtime.sendMessage({
        target: "offscreen",
        type: "PING"
      });

      if (ping?.success && ping?.ready) break;
    } catch (_) {}

    if (i === 14) {
      throw new Error("موتور پخش آماده پاسخ‌گویی نیست.");
    }

    await new Promise(resolve => setTimeout(resolve, 300));
  }

  return chrome.runtime.sendMessage({
    ...message,
    target: "offscreen"
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.target !== "background") return;

  (async () => {
    try {
      const result = await sendToOffscreen(message);
      sendResponse(result);
    } catch (error) {
      console.error("Background Error:", error);
      sendResponse({
        success: false,
        error: error.message
      });
    }
  })();

  return true;
});