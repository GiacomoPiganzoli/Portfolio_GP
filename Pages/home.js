
/* -----------------------------------------------------------------------------LUMA EFFECT
(function () {
  const canvas = document.getElementById("luma-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- CONFIGURAZIONE ---
  const IMAGE_URLS = [
    "../About/Ritratti/Ritratto_4-5.jpg",
    "../Armonia/Armonia_mockup_Iphone.jpg",
    "../About/Ritratti/Ritratto_4-5.jpg",
    "../Armonia/Armonia_mockup_Iphone.jpg",
  ];

    const rect = canvas.getBoundingClientRect();
    const CW = 1024; // Mantiene la fluidità a 60fps
    const CH = Math.max(1, Math.round(CW * (rect.height / rect.width)));
    const TRANSITION_PX = 2000;  // Quanti "pixel" di scroll servono per completare un cambio
    const FEATHER = 0.12;       // Morbidezza del bordo (0.02 = netto, 0.3 = molto sfumato)
    const LUMA_INVERT = false;  // false = partono le ombre, true = partono le luci
  // ----------------------

  canvas.width = CW;
  canvas.height = CH;

  // Canvas nascosto per leggere i pixel delle immagini
  const off = document.createElement("canvas");
  off.width = CW;
  off.height = CH;
  const offCtx = off.getContext("2d", { willReadFrequently: true });

  const loadedImages = [];
  let currentIndex = 0;
  let nextIndex = 1;

  let pixA = null;
  let pixB = null;
  let scrollAccum = 0;
  let transitionProgress = 0;
  let rafPending = false;

  // Disegna l'immagine come CSS object-fit: cover
  function drawImageCover(targetCtx, img) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const scale = Math.max(CW / sw, CH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const ox = (CW - dw) / 2;
    const oy = (CH - dh) / 2;

    targetCtx.clearRect(0, 0, CW, CH);
    targetCtx.drawImage(img, ox, oy, dw, dh);
  }

  function getPixData(img) {
    drawImageCover(offCtx, img);
    return offCtx.getImageData(0, 0, CW, CH);
  }

  // Il cuore dell'effetto: mescola i pixel in base alla luminanza
  function renderFrame() {
    rafPending = false;
    if (!pixA) return;

    if (!pixB || transitionProgress <= 0) {
      ctx.putImageData(pixA, 0, 0);
      return;
    }

    const A = pixA.data;
    const B = pixB.data;
    const out = ctx.createImageData(CW, CH);
    const d = out.data;
    const t = transitionProgress;

    for (let i = 0; i < A.length; i += 4) {
      // Calcola la luminosità del pixel (da 0 = nero a 1 = bianco)
      const luma = (0.299 * A[i] + 0.587 * A[i + 1] + 0.114 * A[i + 2]) / 255;
      const key = LUMA_INVERT ? 1 - luma : luma;

      // Calcola quanto mostrare di B rispetto ad A
      let alpha = (t - key) / FEATHER + 0.5;
      if (alpha < 0) alpha = 0;
      else if (alpha > 1) alpha = 1;
      const ia = 1 - alpha;

      d[i]     = A[i] * ia     + B[i] * alpha;     // R
      d[i + 1] = A[i + 1] * ia + B[i + 1] * alpha; // G
      d[i + 2] = A[i + 2] * ia + B[i + 2] * alpha; // B
      d[i + 3] = 255;                              // Alpha
    }

    ctx.putImageData(out, 0, 0);

    // Transizione completata: avanza alla foto successiva
    if (transitionProgress >= 1) {
      currentIndex = nextIndex;
      nextIndex = (currentIndex + 1) % loadedImages.length;
      pixA = pixB;
      pixB = getPixData(loadedImages[nextIndex]);
      scrollAccum = 0;
      transitionProgress = 0;
    }
  }

  function scheduleRender() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderFrame);
    }
  }

  function handleDelta(delta) {
    if (!pixA || !pixB) return;
    // Qui usa Math.abs(delta) come nello script originale:
    // sia scrollando su che giù si avanza verso la foto successiva
    scrollAccum += Math.abs(delta);
    transitionProgress = Math.min(scrollAccum / TRANSITION_PX, 1);
    scheduleRender();
  }

  // Eventi Mouse / Trackpad
  window.addEventListener("wheel", (e) => {
    e.preventDefault();
    handleDelta(e.deltaY);
  }, { passive: false });

  // Eventi Touch (Mobile)
  let lastTouchY = null;
  window.addEventListener("touchstart", (e) => {
    lastTouchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (lastTouchY === null) return;
    const currentY = e.touches[0].clientY;
    handleDelta((lastTouchY - currentY) * 1.5);
    lastTouchY = currentY;
  }, { passive: false });

  // Precarica tutte le immagini e avvia
  Promise.all(
    IMAGE_URLS.map((src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }))
  ).then((imgs) => {
    loadedImages.push(...imgs);
    if (loadedImages.length < 2) return;
    pixA = getPixData(loadedImages[0]);
    pixB = getPixData(loadedImages[1]);
    scheduleRender();
  });
})();
*/

/* -----------------------------------------------------------------------------FISARMONICA SINGOLA

(function () {
  const canvas = document.getElementById("luma-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- CONFIGURAZIONE ---
  const IMAGE_URLS = [
    "../About/Ritratti/Ritratto_4-5.jpg",
    "../Armonia/Armonia_mockup_Iphone.jpg",
    "../About/Ritratti/Ritratto_4-5.jpg",
    "../Armonia/Armonia_mockup_Iphone.jpg",
  ];

  const TRANSITION_PX = 450; // Quanti px di scroll servono per completare il cambio
  const FROM_RIGHT = false;  // false = entra da sinistra, true = entra da destra
  const EASING = "cubic";    // Opzioni: "cubic" (equilibrato), "quint" (molto scattante), "expo" (estremo)
  // ----------------------

  const bufA = document.createElement("canvas");
  const bufB = document.createElement("canvas");
  const ctxA = bufA.getContext("2d");
  const ctxB = bufB.getContext("2d");

  let CW = 0;
  let CH = 0;
  const loadedImages = [];
  let currentIndex = 0;
  let nextIndex = 1;

  let scrollAccum = 0;
  let transitionProgress = 0;
  let rafPending = false;

  // Curve di easing (trasformano il progresso lineare 0..1 in movimento con inerzia)
  function applyEasing(t) {
    if (EASING === "quint") {
      return t < 0.5
        ? 16 * Math.pow(t, 5)
        : 1 - Math.pow(-2 * t + 2, 5) / 2;
    }
    if (EASING === "expo") {
      if (t === 0 || t === 1) return t;
      return t < 0.5
        ? Math.pow(2, 20 * t - 10) / 2
        : (2 - Math.pow(2, -20 * t + 10)) / 2;
    }
    // Default: "cubic" (resiste all'inizio, accelera al centro, frena alla fine)
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    CW = Math.max(1, Math.round(rect.width * dpr));
    CH = Math.max(1, Math.round(rect.height * dpr));

    canvas.width = bufA.width = bufB.width = CW;
    canvas.height = bufA.height = bufB.height = CH;

    if (loadedImages.length >= 2) {
      drawImageCover(ctxA, loadedImages[currentIndex]);
      drawImageCover(ctxB, loadedImages[nextIndex]);
      scheduleRender();
    }
  }

  function drawImageCover(targetCtx, img) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const scale = Math.max(CW / sw, CH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const ox = (CW - dw) / 2;
    const oy = (CH - dh) / 2;

    targetCtx.clearRect(0, 0, CW, CH);
    targetCtx.drawImage(img, ox, oy, dw, dh);
  }

  function renderFrame() {
    rafPending = false;
    if (loadedImages.length < 2) return;

    // Applica l'easing al progresso lineare dello scroll
    const e = applyEasing(transitionProgress);
    ctx.clearRect(0, 0, CW, CH);

    if (!FROM_RIGHT) {
      const wB = e * CW;
      const wA = CW - wB;

      if (wB > 0) ctx.drawImage(bufB, 0, 0, CW, CH, 0, 0, wB, CH);
      if (wA > 0) ctx.drawImage(bufA, 0, 0, CW, CH, wB, 0, wA, CH);
    } else {
      const wA = (1 - e) * CW;
      const wB = CW - wA;

      if (wA > 0) ctx.drawImage(bufA, 0, 0, CW, CH, 0, 0, wA, CH);
      if (wB > 0) ctx.drawImage(bufB, 0, 0, CW, CH, wA, 0, wB, CH);
    }

    if (transitionProgress >= 1) {
      currentIndex = nextIndex;
      nextIndex = (currentIndex + 1) % loadedImages.length;
      drawImageCover(ctxA, loadedImages[currentIndex]);
      drawImageCover(ctxB, loadedImages[nextIndex]);
      scrollAccum = 0;
      transitionProgress = 0;
    }
  }

  function scheduleRender() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderFrame);
    }
  }

  function handleDelta(delta) {
    if (loadedImages.length < 2) return;
    scrollAccum += Math.abs(delta);
    transitionProgress = Math.min(scrollAccum / TRANSITION_PX, 1);
    scheduleRender();
  }

  // Eventi Mouse / Trackpad
  window.addEventListener("wheel", (e) => {
    e.preventDefault();
    handleDelta(e.deltaY);
  }, { passive: false });

  // Eventi Touch (Mobile)
  let lastTouchY = null;
  window.addEventListener("touchstart", (e) => {
    lastTouchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (lastTouchY === null) return;
    const currentY = e.touches[0].clientY;
    handleDelta((lastTouchY - currentY) * 1.5);
    lastTouchY = currentY;
  }, { passive: false });

  window.addEventListener("resize", resizeCanvas);

  // Precarica le immagini e avvia
  Promise.all(
    IMAGE_URLS.map((src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Immagine non trovata: " + src));
      img.src = src;
    }))
  )
    .then((imgs) => {
      loadedImages.push(...imgs);
      resizeCanvas();
    })
    .catch((err) => console.error(err));
})();
*/


/* -----------------------------------------------------------------------------BASSORILLIEVO MACE */

(function () {
  const canvas = document.getElementById("luma-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- CONFIGURAZIONE ---
  const IMAGE_URLS = [
    "../About/Ritratti/Ritratto_4-5.jpg",
    "../About/slideshow/Mele.jpg",
    "../About/slideshow/Bosco.jpg",
    "../About/slideshow/Nuvole.jpg",
    "../About/slideshow/Verze.jpg",
  ];

  const MAX_CW = 720;         // Risoluzione interna max (mantiene 60fps fluidi su CPU)
  const TRANSITION_PX = 4000;  // Quanti px di scroll servono per completare il cambio
  const FEATHER = 0.14;       // Morbidezza del passaggio Luma
  const LUMA_INVERT = false;  // false = emerge dalle ombre, true = dalle luci

  // Parametri estetici del bassorilievo
  const RELIEF_STRENGTH = 3.2; // Profondità della scultura (1.5 = sottile, 5.0 = molto scavato)
  const GRAIN_AMOUNT = 0.1;   // Frammentazione a puntini/stipple (0 = liscio, 0.45 = molto materico)
  const RELIEF_DESAT = 0.55;   // Desaturazione al picco del rilievo (0 = colore pieno, 1 = pietra/grigio)
  const BASE_RELIEF = 0.0;     // 0 = foto pulita a riposo; 0.25 = leggero bassorilievo sempre attivo
  const RED_TINT = 0.5;       // Tinta rossa sulle creste illuminate (0 = luce bianca, 1 = rosso puro #ff0000)
  // ----------------------

  // Matrice di Bayer 4x4 per la texture a retino/stipple
  const BAYER_4X4 = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5,
  ];

  const off = document.createElement("canvas");
  const offCtx = off.getContext("2d", { willReadFrequently: true });

  let CW = 0;
  let CH = 0;
  const loadedImages = [];
  let currentIndex = 0;
  let nextIndex = 1;

  let pixA = null;
  let pixB = null;
  let lumaA = null;
  let lumaB = null;
  let grainMap = null;
  let heightBuf = null;
  let outImg = null;

  let scrollAccum = 0;
  let transitionProgress = 0;
  let rafPending = false;

  function drawImageCover(targetCtx, img) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const scale = Math.max(CW / sw, CH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const ox = (CW - dw) / 2;
    const oy = (CH - dh) / 2;

    targetCtx.clearRect(0, 0, CW, CH);
    targetCtx.drawImage(img, ox, oy, dw, dh);
  }

  function extractImageData(img) {
    drawImageCover(offCtx, img);
    const imgData = offCtx.getImageData(0, 0, CW, CH);
    const data = imgData.data;
    const luma = new Float32Array(CW * CH);

    for (let p = 0, i = 0; p < luma.length; p++, i += 4) {
      luma[p] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    }
    return { imgData, luma };
  }

  function buildGrainMap() {
    grainMap = new Float32Array(CW * CH);
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const bayer = BAYER_4X4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
        const noise = Math.random() - 0.5;
        grainMap[y * CW + x] = bayer * 0.65 + noise * 0.35;
      }
    }
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    CW = Math.min(MAX_CW, Math.max(1, Math.round(rect.width)));
    CH = Math.max(1, Math.round(CW * (rect.height / rect.width)));

    canvas.width = off.width = CW;
    canvas.height = off.height = CH;

    heightBuf = new Float32Array(CW * CH);
    outImg = ctx.createImageData(CW, CH);
    buildGrainMap();

    if (loadedImages.length >= 2) {
      const a = extractImageData(loadedImages[currentIndex]);
      const b = extractImageData(loadedImages[nextIndex]);
      pixA = a.imgData;
      lumaA = a.luma;
      pixB = b.imgData;
      lumaB = b.luma;
      scheduleRender();
    }
  }

  function renderFrame() {
    rafPending = false;
    if (!pixA || !pixB) return;

    const t = transitionProgress;

    if (t <= 0 && BASE_RELIEF <= 0) {
      ctx.putImageData(pixA, 0, 0);
      return;
    }

    const A = pixA.data;
    const B = pixB.data;
    const d = outImg.data;

    const reliefWave = Math.sin(t * Math.PI);
    const reliefAmount = Math.min(1, BASE_RELIEF + reliefWave * (1 - BASE_RELIEF));
    const desatAmount = reliefWave * RELIEF_DESAT;
    const lightGain = RELIEF_STRENGTH * reliefAmount * 255;

    // Fattori di tinta rossa attivi solo sulle luci del rilievo
    const rBoost = 1 + RED_TINT * 0.5;
    const gbAtten = 1 - RED_TINT;

    for (let y = 0; y < CH; y++) {
      const row = y * CW;
      for (let x = 0; x < CW; x++) {
        const p = row + x;
        const i = p * 4;
        const grain = grainMap[p];

        // 1. Maschera Luma frammentata dalla grana
        const baseLuma = LUMA_INVERT ? 1 - lumaA[p] : lumaA[p];
        const key = baseLuma + grain * GRAIN_AMOUNT;

        let alpha = (t - key) / FEATHER + 0.5;
        if (alpha < 0) alpha = 0;
        else if (alpha > 1) alpha = 1;
        const ia = 1 - alpha;

        // 2. Calcola la quota (heightmap) del pixel
        const frontier = 4 * alpha * ia;
        const lumaMix = lumaA[p] * ia + lumaB[p] * alpha;
        const h = lumaMix + grain * (GRAIN_AMOUNT * 0.45 * reliefAmount) + frontier * 0.12;
        heightBuf[p] = h;

        // 3. Luce direzionale da in alto a sinistra
        const dx = x > 0 ? h - heightBuf[p - 1] : 0;
        const dy = y > 0 ? h - heightBuf[p - CW] : 0;
        const light = (dx * 0.7 + dy * 0.7) * lightGain;

        // 4. Colore miscelato + desaturazione temporanea
        let r = A[i] * ia + B[i] * alpha;
        let g = A[i + 1] * ia + B[i + 1] * alpha;
        let b = A[i + 2] * ia + B[i + 2] * alpha;

        if (desatAmount > 0) {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = r + (gray - r) * desatAmount;
          g = g + (gray - g) * desatAmount;
          b = b + (gray - b) * desatAmount;
        }

        // 5. Applica la luce: tinta rossa sulle creste, ombra neutra nei solchi
        if (light > 0) {
          r += light * rBoost;
          g += light * gbAtten;
          b += light * gbAtten;
        } else {
          r += light;
          g += light;
          b += light;
        }

        d[i]     = r < 0 ? 0 : r > 255 ? 255 : r;
        d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
        d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
        d[i + 3] = 255;
      }
    }

    ctx.putImageData(outImg, 0, 0);

    // Transizione completata: avanza alla coppia successiva
    if (transitionProgress >= 1) {
      currentIndex = nextIndex;
      nextIndex = (currentIndex + 1) % loadedImages.length;
      pixA = pixB;
      lumaA = lumaB;
      const next = extractImageData(loadedImages[nextIndex]);
      pixB = next.imgData;
      lumaB = next.luma;
      scrollAccum = 0;
      transitionProgress = 0;
    }
  }

  function scheduleRender() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderFrame);
    }
  }

  function handleDelta(delta) {
    if (!pixA || !pixB) return;
    scrollAccum += Math.abs(delta);
    transitionProgress = Math.min(scrollAccum / TRANSITION_PX, 1);
    scheduleRender();
  }

  // Eventi Mouse / Trackpad
  window.addEventListener("wheel", (e) => {
    e.preventDefault();
    handleDelta(e.deltaY);
  }, { passive: false });

  // Eventi Touch (Mobile)
  let lastTouchY = null;
  window.addEventListener("touchstart", (e) => {
    lastTouchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (lastTouchY === null) return;
    const currentY = e.touches[0].clientY;
    handleDelta((lastTouchY - currentY) * 1.5);
    lastTouchY = currentY;
  }, { passive: false });

  window.addEventListener("resize", resizeCanvas);

  // Precarica le immagini e avvia
  Promise.all(
    IMAGE_URLS.map((src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Immagine non trovata: " + src));
      img.src = src;
    }))
  )
    .then((imgs) => {
      loadedImages.push(...imgs);
      resizeCanvas();
    })
    .catch((err) => console.error(err));
})();



/* -----------------------------------------------------------------------------TEXTURE PSICHEDELICA
(function () {
  const canvas = document.getElementById("luma-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- CONFIGURAZIONE ---
  const IMAGE_URLS = [
    "../About/Ritratti/Ritratto_1-1.jpg",
    "../About/slideshow/Mele.jpg",
    "../About/slideshow/Bosco.jpg",
    "../About/slideshow/Nuvole.jpg",
    "../About/slideshow/Verze.jpg",
  ];

  const MAX_CW = 1080;          // Risoluzione interna (420 garantisce 60fps anche con warp + RGB split)
  const TRANSITION_PX = 4000;   // Pixel di scroll per completare il cambio
  const FEATHER = 0;        // Morbidezza del passaggio Luma

  // Parametri psichedelici & bassorilievo
  const WARP_STRENGTH = 0;    // Intensità deformazione liquida in pixel (0 = fermo, 40 = molto fluido)
  const RGB_SPLIT = 0;         // Scollamento dei canali RGB al picco (0 = spento, 10 = forte)
  const RELIEF_STRENGTH = 2; // Profondità del bassorilievo
  const CELL_AMOUNT = 0.1;    // Quantità di texture cellulare/organica
  const PSYCH_COLOR = 0.1;    // Iridescenza/solarizzazione (0 = colori originali, 1 = trip totale)
  // ----------------------

  const off = document.createElement("canvas");
  const offCtx = off.getContext("2d", { willReadFrequently: true });

  let CW = 0;
  let CH = 0;
  const loadedImages = [];
  let currentIndex = 0;
  let nextIndex = 1;

  let pixA = null;
  let pixB = null;
  let lumaA = null;
  let lumaB = null;

  // Mappe precalcolate per prestazioni massime
  let cellMap = null;
  let warpX = null;
  let warpY = null;
  let heightBuf = null;
  let outImg = null;

  let scrollAccum = 0;
  let transitionProgress = 0;
  let rafPending = false;

  function drawImageCover(targetCtx, img) {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const scale = Math.max(CW / sw, CH / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    const ox = (CW - dw) / 2;
    const oy = (CH - dh) / 2;

    targetCtx.clearRect(0, 0, CW, CH);
    targetCtx.drawImage(img, ox, oy, dw, dh);
  }

  function extractImageData(img) {
    drawImageCover(offCtx, img);
    const imgData = offCtx.getImageData(0, 0, CW, CH);
    const data = imgData.data;
    const luma = new Float32Array(CW * CH);

    for (let p = 0, i = 0; p < luma.length; p++, i += 4) {
      luma[p] = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    }
    return { imgData, luma };
  }

  // Precalcola il pattern cellulare (stile Turing/stipple) e il campo di distorsione fluido
  function buildPsychedelicMaps() {
    const size = CW * CH;
    cellMap = new Float32Array(size);
    warpX = new Float32Array(size);
    warpY = new Float32Array(size);

    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const p = y * CW + x;

        // 1. Campo di flusso fluido (domain warping a bassa frequenza)
        const nx = x * 0.025;
        const ny = y * 0.025;
        const angle = Math.sin(nx + Math.cos(ny * 1.3)) * Math.PI * 2;
        warpX[p] = Math.cos(angle);
        warpY[p] = Math.sin(angle);

        // 2. Micro-pattern cellulare / organico ad alta frequenza
        const c1 = Math.sin(x * 0.45 + Math.sin(y * 0.35) * 2.0);
        const c2 = Math.cos(y * 0.45 + Math.cos(x * 0.35) * 2.0);
        const noise = (Math.random() - 0.5) * 0.6;
        cellMap[p] = (c1 * c2) * 0.5 + noise;
      }
    }
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    CW = Math.min(MAX_CW, Math.max(1, Math.round(rect.width)));
    CH = Math.max(1, Math.round(CW * (rect.height / rect.width)));

    canvas.width = off.width = CW;
    canvas.height = off.height = CH;

    heightBuf = new Float32Array(CW * CH);
    outImg = ctx.createImageData(CW, CH);
    buildPsychedelicMaps();

    if (loadedImages.length >= 2) {
      const a = extractImageData(loadedImages[currentIndex]);
      const b = extractImageData(loadedImages[nextIndex]);
      pixA = a.imgData;
      lumaA = a.luma;
      pixB = b.imgData;
      lumaB = b.luma;
      scheduleRender();
    }
  }

  function renderFrame() {
    rafPending = false;
    if (!pixA || !pixB) return;

    const t = transitionProgress;
    if (t <= 0) {
      ctx.putImageData(pixA, 0, 0);
      return;
    }

    const A = pixA.data;
    const B = pixB.data;
    const d = outImg.data;

    // Curva a campana: 0 all'inizio e alla fine, 1 al picco centrale (t = 0.5)
    const wave = Math.sin(t * Math.PI);
    const warpAmt = WARP_STRENGTH * wave;
    const splitAmt = Math.round(RGB_SPLIT * wave);
    const lightGain = RELIEF_STRENGTH * wave * 255;
    const phase = t * Math.PI * 3.0; // Fa scorrere i colori psichedelici durante lo scroll

    const maxX = CW - 1;
    const maxY = CH - 1;

    for (let y = 0; y < CH; y++) {
      const row = y * CW;
      for (let x = 0; x < CW; x++) {
        const p = row + x;
        const i = p * 4;

        // 1. Calcolo coordinate distorte (Liquid Warp)
        const ox = Math.round(warpX[p] * warpAmt);
        const oy = Math.round(warpY[p] * warpAmt);

        let sy = y + oy;
        if (sy < 0) sy = 0;
        else if (sy > maxY) sy = maxY;
        const sRow = sy * CW;

        // Coordinate sfalsate per R, G, B (Aberrazione Cromatica)
        let sxG = x + ox;
        if (sxG < 0) sxG = 0;
        else if (sxG > maxX) sxG = maxX;

        let sxR = sxG + splitAmt;
        if (sxR > maxX) sxR = maxX;

        let sxB = sxG - splitAmt;
        if (sxB < 0) sxB = 0;

        const pG = sRow + sxG;
        const iR = (sRow + sxR) * 4;
        const iG = pG * 4;
        const iB = (sRow + sxB) * 4;

        // 2. Maschera Luma + Pattern Cellulare
        const cell = cellMap[p];
        const key = lumaA[pG] + cell * CELL_AMOUNT;
        let alpha = (t - key) / FEATHER + 0.5;
        if (alpha < 0) alpha = 0;
        else if (alpha > 1) alpha = 1;
        const ia = 1 - alpha;

        // 3. Heightmap per il bassorilievo organico
        const frontier = 4 * alpha * ia;
        const lumaMix = lumaA[pG] * ia + lumaB[pG] * alpha;
        const h = lumaMix + cell * (CELL_AMOUNT * 0.5 * wave) + frontier * 0.18;
        heightBuf[p] = h;

        // 4. Luce direzionale (Bassorilievo profondo)
        const dx = x > 0 ? h - heightBuf[p - 1] : 0;
        const dy = y > 0 ? h - heightBuf[p - CW] : 0;
        const light = (dx * 0.7 + dy * 0.7) * lightGain;

        // 5. Campionamento colore con RGB Split
        let r = A[iR] * ia + B[iR] * alpha;
        let g = A[iG + 1] * ia + B[iG + 1] * alpha;
        let b = A[iB + 2] * ia + B[iB + 2] * alpha;

        // 6. Solarizzazione / Iridescenza psichedelica al picco
        if (PSYCH_COLOR > 0) {
          const psychStrength = PSYCH_COLOR * wave;
          const pr = (Math.sin(h * 10 + phase) * 0.5 + 0.5) * 255;
          const pg = (Math.sin(h * 10 + phase + 2.094) * 0.5 + 0.5) * 255;
          const pb = (Math.sin(h * 10 + phase + 4.188) * 0.5 + 0.5) * 255;

          r = r + (pr - r) * psychStrength;
          g = g + (pg - g) * psychStrength;
          b = b + (pb - b) * psychStrength;
        }

        // 7. Somma finale del rilievo
        r += light;
        g += light;
        b += light;

        d[i]     = r < 0 ? 0 : r > 255 ? 255 : r;
        d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
        d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
        d[i + 3] = 255;
      }
    }

    ctx.putImageData(outImg, 0, 0);

    // Transizione completata: avanza alla foto successiva
    if (transitionProgress >= 1) {
      currentIndex = nextIndex;
      nextIndex = (currentIndex + 1) % loadedImages.length;
      pixA = pixB;
      lumaA = lumaB;
      const next = extractImageData(loadedImages[nextIndex]);
      pixB = next.imgData;
      lumaB = next.luma;
      scrollAccum = 0;
      transitionProgress = 0;
    }
  }

  function scheduleRender() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderFrame);
    }
  }

  function handleDelta(delta) {
    if (!pixA || !pixB) return;
    scrollAccum += Math.abs(delta);
    transitionProgress = Math.min(scrollAccum / TRANSITION_PX, 1);
    scheduleRender();
  }

  window.addEventListener("wheel", (e) => {
    e.preventDefault();
    handleDelta(e.deltaY);
  }, { passive: false });

  let lastTouchY = null;
  window.addEventListener("touchstart", (e) => {
    lastTouchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (lastTouchY === null) return;
    const currentY = e.touches[0].clientY;
    handleDelta((lastTouchY - currentY) * 1.5);
    lastTouchY = currentY;
  }, { passive: false });

  window.addEventListener("resize", resizeCanvas);

  Promise.all(
    IMAGE_URLS.map((src) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Immagine non trovata: " + src));
      img.src = src;
    }))
  )
    .then((imgs) => {
      loadedImages.push(...imgs);
      resizeCanvas();
    })
    .catch((err) => console.error(err));
})();

*/
