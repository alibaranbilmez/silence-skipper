let audioCtx, analyser, source;
let attachedVideo = null;

let settings = {
  enabled: true,
  threshold: 0.015,
  normalSpeed: 1.0,
  fastSpeed: 3.0
};

const BASE_SPEED = 1.0;
const SILENCE_DELAY = 250;

let silenceStart = null;
let savedSeconds = 0;
let currentVolume = 0;
let isFast = false;
let lastCheck = performance.now();

chrome.storage.local.get(["enabled", "threshold", "normalSpeed", "fastSpeed"], (res) => {
  if (res.enabled !== undefined) settings.enabled = res.enabled;
  if (res.threshold !== undefined) settings.threshold = res.threshold;
  if (res.normalSpeed !== undefined) settings.normalSpeed = res.normalSpeed;
  if (res.fastSpeed !== undefined) settings.fastSpeed = res.fastSpeed;
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) settings.enabled = changes.enabled.newValue;
  if (changes.threshold) settings.threshold = changes.threshold.newValue;
  if (changes.normalSpeed) settings.normalSpeed = changes.normalSpeed.newValue;
  if (changes.fastSpeed) settings.fastSpeed = changes.fastSpeed.newValue;
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_STATUS") {
    sendResponse({
      volume: currentVolume,
      savedSeconds: savedSeconds,
      isFast: isFast,
      enabled: settings.enabled,
      normalSpeed: settings.normalSpeed,
      fastSpeed: settings.fastSpeed
    });
  }
});

function resumeAudioContext() {
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function initAudioAnalyzer(video) {
  if (!video || attachedVideo === video) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;

    source = audioCtx.createMediaElementSource(video);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    attachedVideo = video;
    resumeAudioContext();
    monitorAudio(video);
  } catch (err) {
    console.error("Silence Skipper hatası:", err);
  }
}

function monitorAudio(video) {
  const dataArray = new Uint8Array(analyser.frequencyBinCount);

  function check() {
    const now = performance.now();
    const delta = (now - lastCheck) / 1000;
    lastCheck = now;

    if (!video.paused && !video.ended) {
      resumeAudioContext();
      analyser.getByteTimeDomainData(dataArray);

      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      currentVolume = Math.sqrt(sumSquares / dataArray.length);

      if (!settings.enabled) {
        isFast = false;
        if (video.playbackRate !== BASE_SPEED) video.playbackRate = BASE_SPEED;
      } else if (currentVolume < settings.threshold) {
        if (!silenceStart) silenceStart = now;

        if (now - silenceStart > SILENCE_DELAY) {
          isFast = true;
          if (video.playbackRate !== settings.fastSpeed) {
            video.playbackRate = settings.fastSpeed;
          }
        }
      } else {
        silenceStart = null;
        isFast = false;
        if (video.playbackRate !== settings.normalSpeed) {
          video.playbackRate = settings.normalSpeed;
        }
      }

      if (video.playbackRate > BASE_SPEED) {
        savedSeconds += delta * (video.playbackRate - BASE_SPEED);
      }
    }

    requestAnimationFrame(check);
  }

  requestAnimationFrame(check);
}

setInterval(() => {
  const video = document.querySelector("video");
  if (video && video !== attachedVideo) {
    initAudioAnalyzer(video);
  }
}, 1000);

["click", "keydown", "play"].forEach((evt) => {
  document.addEventListener(evt, resumeAudioContext, true);
});