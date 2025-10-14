importScripts(chrome.runtime.getURL("socket.io.min.js"));
console.log("socket.io loaded");

let socket;

function openSocket() {
  socket = io("ws://127.0.0.1:5001", { transports: ["websocket"] });

  socket.on("connect", () => console.log(" WebSocket connected"));

  socket.on("disconnect", () => {
    console.warn(" WebSocket disconnected – retrying in 5s");
    setTimeout(openSocket, 5000);
  });

  // 心拍数受信 → 各タブにブロードキャスト
  socket.on("heart_rate_batch", ({ bpm }) => {
    const bpmValue = Array.isArray(bpm) ? bpm.at(-1) : bpm;
    chrome.tabs.query({}, tabs => {
      tabs.forEach(t =>
        chrome.tabs.sendMessage(t.id, { type: 'bpm_batch', bpm: bpmValue })
          .catch(() => {}) // listenerがないタブは無視
      );
    });
  });
}

openSocket();

// ----------------------------------------------
// 🔁 ページURL・タイトルを10秒おきにサーバーへ送信
// ----------------------------------------------
setInterval(() => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs.length) return;
    const tab = tabs[0];

    fetch("http://127.0.0.1:5001/log_metadata", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: tab.url,
        title: tab.title
      })
    }).catch(err => console.error(" metadata送信失敗:", err));
  });
}, 10000);  // ← 10秒ごと
