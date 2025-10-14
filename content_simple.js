
(() => {
  const box = Object.assign(document.createElement('div'), {
    id: 'hrMini',
    style: `
      position:fixed;top: 80px; right: auto; left:16px;
      padding:4px 8px;font:600 14px/1 sans-serif;
      background:#000;color:#fff;border-radius:6px;
      z-index:2147483647;pointer-events:none;
    `
  });
  box.textContent = '-- bpm';
  document.body.append(box);

  /* 受信して文字だけ更新 */
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type !== 'bpm_batch') return;
    const bpm = msg.bpm;  
    if (bpm > 0) box.textContent = `${bpm} bpm`;
  });
})();
