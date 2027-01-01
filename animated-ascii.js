/*
 * CUSTOM WORD PHOTO ANIMATION
 * Photo converted into animated characters and words.
 */

(() => {
  "use strict";

  const canvas = document.getElementById("portrait");

  if (!canvas) {
    console.error("Portrait canvas not found.");
    return;
  }

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const FONT = "Courier New, monospace";

  const translations = {
    "love you": {
      en: "LOVE YOU",
      te: "ప్రేమిస్తున్నాను",
      hi: "मैं तुमसे प्यार करता हूँ",
      es: "TE QUIERO",
      fr: "JE T'AIME",
      ja: "愛してる",
      ko: "사랑해",
      ar: "أحبك",
      de: "ICH LIEBE DICH",
      it: "TI AMO"
    },

    "i love you": {
      en: "I LOVE YOU",
      te: "నేను నిన్ను ప్రేమిస్తున్నాను",
      hi: "मैं तुमसे प्यार करता हूँ",
      es: "TE AMO",
      fr: "JE T'AIME",
      ja: "愛してる",
      ko: "사랑해",
      ar: "أحبك",
      de: "ICH LIEBE DICH",
      it: "TI AMO"
    },

    "you are special": {
      en: "YOU ARE SPECIAL",
      te: "నువ్వు ప్రత్యేకం",
      hi: "तुम खास हो",
      es: "ERES ESPECIAL",
      fr: "TU ES SPÉCIAL",
      ja: "あなたは特別",
      ko: "너는 특별해",
      ar: "أنت مميز",
      de: "DU BIST BESONDERS",
      it: "SEI SPECIALE"
    },

    "thank you": {
      en: "THANK YOU",
      te: "ధన్యవాదాలు",
      hi: "धन्यवाद",
      es: "GRACIAS",
      fr: "MERCI",
      ja: "ありがとう",
      ko: "고마워",
      ar: "شكرا",
      de: "DANKE",
      it: "GRAZIE"
    },

    "happy birthday": {
      en: "HAPPY BIRTHDAY",
      te: "పుట్టినరోజు శుభాకాంక్షలు",
      hi: "जन्मदिन मुबारक",
      es: "FELIZ CUMPLEAÑOS",
      fr: "JOYEUX ANNIVERSAIRE",
      ja: "お誕生日おめでとう",
      ko: "생일 축하해",
      ar: "عيد ميلاد سعيد",
      de: "ALLES GUTE ZUM GEBURTSTAG",
      it: "BUON COMPLEANNO"
    }
  };

  let image = null;
  let animationId = null;
  let startTime = 0;
  let cells = [];

  let settings = {};

  let width = 0;
  let height = 0;
  let cellSize = 8;

  let customText = "LOVE YOU";
  let languages = ["en"];
  let languageIndex = 0;

  let currentPhrase = "LOVE YOU";
  let lastLanguageChange = 0;

  let pointer = {
    x: -1000,
    y: -1000,
    active: false
  };

  const clamp = (v, min, max) =>
    Math.max(min, Math.min(max, v));

  function getPhrase(text, language) {
    const key = String(text || "")
      .trim()
      .toLowerCase();

    const phraseSet = translations[key];

    if (phraseSet && phraseSet[language]) {
      return phraseSet[language];
    }

    return text || "LOVE YOU";
  }

  function updatePhrase() {
    if (!languages.length) {
      languages = ["en"];
    }

    const lang = languages[languageIndex];

    currentPhrase = getPhrase(customText, lang);
  }

  function resizeCanvas() {
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (image) {
      buildPortrait();
    }
  }

  function buildPortrait() {
    if (!image) return;

    const aspect = image.width / image.height;

    const targetHeight = Math.min(
      height * 0.78,
      width / aspect * 0.9
    );

    const targetWidth = targetHeight * aspect;

    cellSize = clamp(
      Math.round(width / 95),
      5,
      11
    );

    const cols = Math.max(
      20,
      Math.floor(targetWidth / cellSize)
    );

    const rows = Math.max(
      20,
      Math.floor(targetHeight / cellSize)
    );

    const offscreen = document.createElement("canvas");

    offscreen.width = cols;
    offscreen.height = rows;

    const offctx = offscreen.getContext("2d", {
      willReadFrequently: true
    });

    offctx.drawImage(image, 0, 0, cols, rows);

    const pixels = offctx.getImageData(
      0,
      0,
      cols,
      rows
    ).data;

    cells = [];

    const drawWidth = cols * cellSize;
    const drawHeight = rows * cellSize;

    const offsetX = (width - drawWidth) / 2;
    const offsetY = (height - drawHeight) / 2;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4;

        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];

        if (a < 80) continue;

        const brightness =
          (r * 0.299 + g * 0.587 + b * 0.114) / 255;

        cells.push({
          x: offsetX + x * cellSize,
          y: offsetY + y * cellSize,

          brightness,

          r,
          g,
          b,

          delay: Math.random() * 2.8,

          seed: Math.random() * 100,

          size: cellSize
        });
      }
    }
  }

  function getCharacter(index) {
    const phrase = currentPhrase || "LOVE YOU";

    if (!phrase.length) return " ";

    return phrase[
      index % phrase.length
    ];
  }

  function drawBackground(time) {
    const gradient = ctx.createLinearGradient(
      0,
      0,
      width,
      height
    );

    gradient.addColorStop(0, "#10091f");
    gradient.addColorStop(0.5, "#211039");
    gradient.addColorStop(1, "#080b20");

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 45; i++) {
      const x =
        (Math.sin(i * 12.3 + time * 0.0003) * 0.5 + 0.5) *
        width;

      const y =
        (Math.cos(i * 7.1 + time * 0.0002) * 0.5 + 0.5) *
        height;

      ctx.fillStyle = "rgba(255,255,255,0.35)";

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        1 + Math.sin(time * 0.002 + i) * 0.5,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }
  }

  function drawPortrait(time) {
    if (!cells.length) return;

    const elapsed = (time - startTime) / 1000;

    const reveal = Math.min(
      1,
      elapsed / 3.5
    );

    const centerX = width / 2;
    const centerY = height / 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const fontSize = Math.max(
      6,
      cellSize * 1.05
    );

    ctx.font = `bold ${fontSize}px ${FONT}`;

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];

      const progress = clamp(
        (elapsed - cell.delay * 0.25) / 1.5,
        0,
        1
      );

      if (progress <= 0) continue;

      const brightness = cell.brightness;

      const density = clamp(
        brightness,
        0.12,
        1
      );

      const char = getCharacter(i);

      const distance = Math.hypot(
        pointer.x - cell.x,
        pointer.y - cell.y
      );

      const interaction =
        pointer.active && distance < 110
          ? (1 - distance / 110) * 5
          : 0;

      const wave =
        Math.sin(
          time * 0.0015 +
          cell.seed
        ) * 1.2;

      const x = cell.x + wave + interaction;

      const y =
        cell.y +
        Math.sin(
          time * 0.001 +
          cell.seed
        ) * 1.2;

      const alpha = clamp(
        progress * density,
        0,
        1
      );

      const light = Math.round(
        100 + brightness * 155
      );

      ctx.globalAlpha = alpha;

      ctx.fillStyle =
        `rgb(${Math.min(255, cell.r + 35)},` +
        `${Math.min(255, cell.g + 35)},` +
        `${Math.min(255, cell.b + 55)})`;

      ctx.shadowColor = `rgba(255,150,230,${0.5 * alpha})`;
      ctx.shadowBlur = 5;

      ctx.fillText(
        char,
        x + cell.size / 2,
        y + cell.size / 2
      );

      ctx.shadowBlur = 0;
    }

    ctx.globalAlpha = 1;

    if (elapsed > 4.5) {
      const pulse =
        0.65 + Math.sin(time * 0.002) * 0.2;

      ctx.textAlign = "center";

      ctx.font = "bold 18px Arial";

      ctx.fillStyle =
        `rgba(255,255,255,${pulse})`;

      ctx.fillText(
        currentPhrase,
        width / 2,
        height - 35
      );
    }
  }

  function animate(time) {
    animationId = requestAnimationFrame(animate);

    drawBackground(time);

    if (!image) return;

    if (
      time - lastLanguageChange > 4500 &&
      languages.length > 1
    ) {
      languageIndex =
        (languageIndex + 1) % languages.length;

      updatePhrase();

      lastLanguageChange = time;
    }

    drawPortrait(time);
  }

  function loadAnimatedPortrait(
    photoUrl,
    text,
    selectedLanguages
  ) {
    if (!photoUrl) {
      console.error("No photo URL supplied.");
      return;
    }

    const portraitSettings =
      window.PORTRAIT_SETTINGS || {};

    settings = portraitSettings;

    customText =
      text ||
      portraitSettings.text ||
      portraitSettings.word ||
      "LOVE YOU";

    languages =
      selectedLanguages ||
      portraitSettings.languages ||
      ["en"];

    if (!Array.isArray(languages)) {
      languages = ["en"];
    }

    if (!languages.length) {
      languages = ["en"];
    }

    languageIndex = 0;

    updatePhrase();

    const img = new Image();

    img.crossOrigin = "anonymous";

    img.onload = () => {
      image = img;

      startTime = performance.now();

      lastLanguageChange = startTime;

      buildPortrait();
    };

    img.onerror = () => {
      console.error(
        "Unable to load portrait photo:",
        photoUrl
      );
    };

    img.src = photoUrl;

    canvas.hidden = false;
  }

  function setPortraitText(text, selectedLanguages) {
    customText = text || "LOVE YOU";

    if (selectedLanguages) {
      languages = selectedLanguages;
    }

    languageIndex = 0;

    updatePhrase();

    lastLanguageChange = performance.now();
  }

  canvas.addEventListener("mousemove", event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  });

  canvas.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  canvas.addEventListener(
    "touchmove",
    event => {
      const touch = event.touches[0];

      if (!touch) return;

      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.active = true;
    },
    { passive: true }
  );

  canvas.addEventListener("touchend", () => {
    pointer.active = false;
  });

  window.addEventListener(
    "resize",
    resizeCanvas
  );

  resizeCanvas();

  window.loadAnimatedPortrait =
    loadAnimatedPortrait;

  window.setPortraitText =
    setPortraitText;

  window.PORTRAIT_TRANSLATIONS =
    translations;

  if (!animationId) {
    animationId = requestAnimationFrame(animate);
  }

})();
