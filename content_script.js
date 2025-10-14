(() => {
  // Yahoo! JAPANのドメイン以外では何もしない
  if (!location.hostname.includes("yahoo.co.jp")) return;

  console.log("✅ content_yahoo.js (HR only) injected");

  // ====== HR表示用ボックス ======
  const hrBox = document.createElement("div");
  hrBox.id = "hrDisplay";
  hrBox.style.cssText = `
    position:fixed;
    padding:4px 8px; font:600 14px/1 sans-serif;
    color:#fff; background:rgba(0,0,0,.7);
    border-radius:6px; z-index:2147483647;
    pointer-events:auto; cursor:move;
    left:10px; top:10px;
  `;
  hrBox.textContent = "-- bpm";
  document.body.appendChild(hrBox);

  // 前回位置を復元
  const savedPos = JSON.parse(localStorage.getItem("hrBoxPos") || "null");
  if (savedPos && typeof savedPos.x === "string" && typeof savedPos.y === "string") {
    hrBox.style.left = savedPos.x;
    hrBox.style.top  = savedPos.y;
  }

  // ドラッグで移動
  let dragging = false, offsetX = 0, offsetY = 0;
  hrBox.addEventListener("mousedown", e => {
    dragging = true;
    offsetX = e.clientX - hrBox.offsetLeft;
    offsetY = e.clientY - hrBox.offsetTop;
    e.preventDefault();
  });
  window.addEventListener("mousemove", e => {
    if (!dragging) return;
    hrBox.style.left = e.clientX - offsetX + "px";
    hrBox.style.top  = e.clientY - offsetY + "px";
  });
  window.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    localStorage.setItem(
      "hrBoxPos",
      JSON.stringify({ x: hrBox.style.left, y: hrBox.style.top })
    );
  });

  // ====== メッセージ受信：心拍数のみ表示 ======
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type !== "bpm_batch") return;
    const bpm = msg.bpm;
    if (!bpm || bpm <= 0) return;
    hrBox.textContent = `${bpm} bpm`;
  });
})();
