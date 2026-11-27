const enabledToggle = document.getElementById("enabledToggle");
const thresholdSlider = document.getElementById("thresholdSlider");
const normalSpeedSlider = document.getElementById("normalSpeedSlider");
const speedSlider = document.getElementById("speedSlider");
const threshVal = document.getElementById("threshVal");
const normalSpeedVal = document.getElementById("normalSpeedVal");
const speedVal = document.getElementById("speedVal");
const volumeBar = document.getElementById("volumeBar");
const thresholdLine = document.getElementById("thresholdLine");
const volText = document.getElementById("volText");
const savedTime = document.getElementById("savedTime");
const statusBadge = document.getElementById("statusBadge");

// Kayıtlı ayarları yükle
chrome.storage.local.get(["enabled", "threshold", "normalSpeed", "fastSpeed"], (res) => {
  const enabled = res.enabled !== undefined ? res.enabled : true;
  const threshold = res.threshold || 0.015;
  const normalSpeed = res.normalSpeed || 1.0;
  const fastSpeed = res.fastSpeed || 3.0;

  enabledToggle.checked = enabled;
  thresholdSlider.value = threshold;
  normalSpeedSlider.value = normalSpeed;
  speedSlider.value = fastSpeed;

  updateUIValues(threshold, normalSpeed, fastSpeed);
});

function updateUIValues(threshold, normalSpeed, fastSpeed) {
  threshVal.textContent = Number(threshold).toFixed(3);
  normalSpeedVal.textContent = Number(normalSpeed).toFixed(2) + "x";
  speedVal.textContent = Number(fastSpeed).toFixed(2) + "x";
  
  const linePercent = Math.min((threshold / 0.1) * 100, 100);
  thresholdLine.style.left = linePercent + "%";
}

function saveSettings() {
  const enabled = enabledToggle.checked;
  const threshold = parseFloat(thresholdSlider.value);
  const normalSpeed = parseFloat(normalSpeedSlider.value);
  const fastSpeed = parseFloat(speedSlider.value);

  updateUIValues(threshold, normalSpeed, fastSpeed);
  chrome.storage.local.set({ enabled, threshold, normalSpeed, fastSpeed });
}

enabledToggle.addEventListener("change", saveSettings);
thresholdSlider.addEventListener("input", saveSettings);
normalSpeedSlider.addEventListener("input", saveSettings);
speedSlider.addEventListener("input", saveSettings);

function formatTime(sec) {
  const s = Math.floor(sec);
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m} dk ${rem} sn`;
}

// Aktif sekmeden canlı ses verisini çek
setInterval(() => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { type: "GET_STATUS" }, (response) => {
      if (chrome.runtime.lastError || !response) return;

      const percent = Math.min((response.volume / 0.1) * 100, 100);
      volumeBar.style.width = percent + "%";
      volText.textContent = Math.round(percent) + "%";
      savedTime.textContent = formatTime(response.savedSeconds);

      if (!response.enabled) {
        statusBadge.textContent = "Kapalı";
        statusBadge.className = "badge";
      } else if (response.isFast) {
        statusBadge.textContent = `${Number(response.fastSpeed).toFixed(2)}x Sessizlik`;
        statusBadge.className = "badge fast";
      } else {
        statusBadge.textContent = `${Number(response.normalSpeed).toFixed(2)}x Konuşma`;
        statusBadge.className = "badge";
      }
    });
  });
}, 80);