(() => {
  "use strict";

  let manifest = null;
  const fallbackManifest = {
    version: 1,
    assets: {
      "monster:goro": { src: "monsters/goro.png", alt: "ゴロー" },
      "monster:goro-lv10": { src: "monsters/gorowl.png", alt: "ゴロウル" },
      "monster:goro-lv30": { src: "monsters/gorogard.png", alt: "ゴロガード" },
      "monster:waniru": { src: "monsters/waniru.png", alt: "ワニール" },
      "monster:waniru-lv10": { src: "monsters/wanizaul.png", alt: "ワニザウル" },
      "monster:waniru-lv30": { src: "monsters/waniking.png", alt: "ワニキング" },
      "monster:kametaro": { src: "monsters/kametaro.png", alt: "カメタロウ" },
      "monster:kametaro-lv10": { src: "monsters/kamegame.png", alt: "カメガメ" },
      "monster:kametaro-lv30": { src: "monsters/kamedaio.png", alt: "カメダイオ" }
    }
  };
  const scriptUrl = new URL(document.currentScript.src);
  const manifestUrl = new URL("manifest.json", scriptUrl);

  async function loadManifest() {
    if (manifest) return manifest;
    try {
      const response = await fetch(manifestUrl);
      if (!response.ok) throw new Error(`アセットマニフェストを読めませんでした (${response.status})`);
      manifest = await response.json();
      return manifest;
    } catch (error) {
      console.warn("アセットマニフェストを読み込めませんでした。絵文字表示へフォールバックします。", error);
      manifest = fallbackManifest;
      return manifest;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function assetIcon(id, fallbackEmoji, className = "", label = "") {
    const safeId = escapeHtml(id || "");
    const safeFallback = escapeHtml(fallbackEmoji || "❔");
    const safeClass = escapeHtml(className);
    const safeLabel = escapeHtml(label);
    return `<span class="asset-icon ${safeClass}" data-asset-id="${safeId}"${safeLabel ? ` aria-label="${safeLabel}"` : ""}><span aria-hidden="true">${safeFallback}</span></span>`;
  }

  async function hydrate(root = document) {
    const data = await loadManifest();
    root.querySelectorAll("[data-asset-id]").forEach((container) => {
      if (container.dataset.assetHydrated === "true") return;
      const id = container.dataset.assetId;
      const entry = data.assets[id];
      if (!entry?.src) return;

      container.dataset.assetHydrated = "true";
      const fallback = container.querySelector("span")?.cloneNode(true) || null;
      const image = document.createElement("img");
      image.alt = entry.alt || "";
      image.loading = entry.loading || "lazy";
      image.decoding = "async";
      image.src = new URL(entry.src, scriptUrl).href;
      image.addEventListener("error", () => {
        if (fallback) container.replaceChildren(fallback);
      }, { once: true });
      container.replaceChildren(image);
    });
  }

  window.TrainingRpgAssets = Object.freeze({
    loadManifest,
    assetIcon,
    hydrate
  });
})();
