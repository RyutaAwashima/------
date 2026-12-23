(() => {
  "use strict";

  const baseUrl = new URL("./audio/", document.currentScript.src);
  const enabledKey = "training-rpg-sound-enabled";
  const files = {
    confirm: "confirm.mp3",
    confirmAlt: "confirm-alt.mp3",
    cursor: "cursor.mp3",
    menu: "menu.mp3",
    dialog: "dialog.mp3",
    recover: "recover.mp3",
    beep: "beep.mp3",
    warning: "warning.mp3",
    cancel: "cancel.mp3",
    success: "success.mp3"
  };
  const cache = new Map();
  let enabled = localStorage.getItem(enabledKey) !== "0";
  let unlocked = false;

  function getAudio(name) {
    if (!cache.has(name)) {
      const audio = new Audio(new URL(files[name], baseUrl).href);
      audio.preload = "auto";
      cache.set(name, audio);
    }
    return cache.get(name);
  }

  function play(name, volume = 0.6) {
    if (!enabled || !unlocked || !files[name]) return;
    const audio = getAudio(name);
    audio.pause();
    audio.currentTime = 0;
    audio.volume = volume;
    audio.play().catch(() => {});
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    localStorage.setItem(enabledKey, enabled ? "1" : "0");
  }

  function unlock() {
    unlocked = true;
  }

  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });

  window.TrainingRpgAudio = Object.freeze({
    play,
    setEnabled,
    isEnabled: () => enabled
  });
})();
