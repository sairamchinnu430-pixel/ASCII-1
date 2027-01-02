/*
========================================
 MULTI PHOTO CINEMATIC GIFT ANIMATION
========================================
*/

(() => {
  "use strict";

  // ====================================
  // CANVAS SETUP
  // ====================================

  const canvas = document.getElementById("portrait");

  if (!canvas) {
    console.error("Portrait canvas not found!");
    return;
  }

  const ctx = canvas.getContext("2d");

  // ====================================
  // GLOBAL VARIABLES
  // ====================================

  let photos = [];
  let images = [];

  let specialPhotoUrl = "";
  let specialImage = null;

  let animationFrame = null;
  let animationStart = 0;

  let animationRunning = false;
  let animationFinished = false;

  let customText = "";
  let portraitStyle = "ascii";

  let stars = [];

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  // ====================================
  // ANIMATION SETTINGS
  // ====================================

  const ORBIT_DURATION = 6500;
  const REVEAL_DURATION = 3500;

  const CHARACTERS =
    " .:-=+*#%@ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  // ====================================
  // RESIZE CANVAS
  // ====================================

  function resizeCanvas() {

    pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      0
    );

    createStars();
  }

  window.addEventListener(
    "resize",
    resizeCanvas
  );
// ====================================
// CREATE ANIMATED STARS
// ====================================

function createStars() {

  stars = [];

  const count = Math.min(
    180,
    Math.floor((width * height) / 5500)
  );

  for (let i = 0; i < count; i++) {

    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.04 + 0.01
    });

  }
}

// ====================================
// DRAW TWINKLING STARS
// ====================================

function drawStars(time) {

  stars.forEach(star => {

    const opacity =
      0.35 +
      Math.sin(
        time * star.speed + star.phase
      ) * 0.3;

    ctx.globalAlpha = opacity;

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();

    ctx.arc(
      star.x,
      star.y,
      star.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

  });

  ctx.globalAlpha = 1;
}

// ====================================
// SPACE BACKGROUND
// ====================================

function drawBackground(time) {

  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    10,
    width / 2,
    height / 2,
    Math.max(width, height)
  );

  gradient.addColorStop(0, "#30205b");
  gradient.addColorStop(0.5, "#11102c");
  gradient.addColorStop(1, "#050510");

  ctx.fillStyle = gradient;

  ctx.fillRect(
    0,
    0,
    width,
    height
  );

  drawStars(time);
}
  // ====================================
// LOAD PHOTOS
// ====================================

function loadImage(url) {

  return new Promise(resolve => {

    const image = new Image();

    image.crossOrigin = "anonymous";

    image.onload = () => resolve(image);

    image.onerror = () => {
      console.error("Photo loading failed:", url);
      resolve(null);
    };

    image.src = url;

  });

}

// ====================================
// DRAW CIRCULAR PHOTO
// ====================================

function drawCircularPhoto(
  image,
  x,
  y,
  size,
  rotation
) {

  if (!image) return;

  ctx.save();

  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Glowing border

  ctx.shadowColor = "#a88cff";
  ctx.shadowBlur = 22;

  ctx.beginPath();

  ctx.arc(
    0,
    0,
    size / 2 + 4,
    0,
    Math.PI * 2
  );

  ctx.strokeStyle = "#d9c5ff";
  ctx.lineWidth = 3;

  ctx.stroke();

  ctx.shadowBlur = 0;

  // Circular photo

  ctx.beginPath();

  ctx.arc(
    0,
    0,
    size / 2,
    0,
    Math.PI * 2
  );

  ctx.clip();

  const ratio = Math.max(
    size / image.width,
    size / image.height
  );

  const drawWidth = image.width * ratio;
  const drawHeight = image.height * ratio;

  ctx.drawImage(
    image,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight
  );

  ctx.restore();

}

// ====================================
// PHOTO ORBIT ANIMATION
// ====================================

function drawOrbit(progress, time) {

  const cx = width / 2;
  const cy = height / 2;

  const baseRadius = Math.min(
    width,
    height
  ) * 0.31;

  // Central glow

  const glow = ctx.createRadialGradient(
    cx,
    cy,
    5,
    cx,
    cy,
    baseRadius * 0.7
  );

  glow.addColorStop(0, "#d8b8ff");
  glow.addColorStop(0.3, "#8052d8");
  glow.addColorStop(1, "transparent");

  ctx.fillStyle = glow;

  ctx.beginPath();

  ctx.arc(
    cx,
    cy,
    baseRadius * 0.7,
    0,
    Math.PI * 2
  );

  ctx.fill();

  // Orbit path

  ctx.save();

  ctx.translate(cx, cy);
  ctx.rotate(-0.3);

  ctx.strokeStyle = "rgba(210,190,255,0.25)";
  ctx.lineWidth = 1;

  ctx.beginPath();

  ctx.ellipse(
    0,
    0,
    baseRadius,
    baseRadius * 0.55,
    0,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.restore();

  // Moving photos
const total = images.length;

  images.forEach((image, index) => {

    if (!image) return;

    const angle =
      time * 0.00035 +
      (Math.PI * 2 * index) / total;

    const radius =
      baseRadius * (1 - progress * 0.25);

    const x =
      cx + Math.cos(angle) * radius;

    const y =
      cy + Math.sin(angle) * radius * 0.55;

    const size = Math.max(
      48,
      Math.min(width, height) * 0.105
    );

    const photoSize =
      size * (1 - progress * 0.25);

    // Move photos towards centre

    const finalX =
      x + (cx - x) * progress;

    const finalY =
      y + (cy - y) * progress;

    drawCircularPhoto(
      image,
      finalX,
      finalY,
      photoSize,
      angle
    );

  });

  // Centre message

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px Arial";

  ctx.shadowColor = "#d8b8ff";
  ctx.shadowBlur = 15;

  ctx.fillText(
    progress < 0.5
      ? "A LITTLE UNIVERSE..."
      : "ONE SPECIAL MOMENT...",
    cx,
    cy
  );

  ctx.shadowBlur = 0;

}

// ====================================
// DRAW FINAL SPECIAL PHOTO
// ====================================

function drawFinalPhoto(progress, time) {

  if (!specialImage) return;

  const cx = width / 2;
  const cy = height / 2;

  const maxWidth = width * 0.82;
  const maxHeight = height * 0.67;

  const ratio = Math.min(
    maxWidth / specialImage.width,
    maxHeight / specialImage.height
  );

  const imageWidth = specialImage.width * ratio;
  const imageHeight = specialImage.height * ratio;

  const scale = 0.65 + progress * 0.35;

  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;

  ctx.save();

  ctx.translate(cx, cy);

  ctx.shadowColor = "#c6a0ff";
  ctx.shadowBlur = 35;

  ctx.strokeStyle = "#e5d4ff";
  ctx.lineWidth = 4;

  ctx.strokeRect(
    -drawWidth / 2 - 5,
    -drawHeight / 2 - 5,
    drawWidth + 10,
    drawHeight + 10
  );

  ctx.shadowBlur = 0;

  ctx.drawImage(
    specialImage,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight
  );

  ctx.restore();

  // Custom text

  if (customText) {

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const fontSize = Math.min(
      30,
      Math.max(16, width * 0.055)
    );

    ctx.font = `bold ${fontSize}px Arial`;

    ctx.fillStyle = "#ffffff";

    ctx.shadowColor = "#9d75ff";
    ctx.shadowBlur = 15;

    ctx.fillText(
      customText.slice(0, 70),
      cx,
      cy + imageHeight * scale / 2 + 45
    );

    ctx.shadowBlur = 0;

  }

}

// ====================================
// ASCII PHOTO EFFECT
// ====================================

function drawAsciiPhoto(image, progress) {

  if (!image) return;

  const sampleWidth = Math.min(
    90,
    Math.floor(width / 8)
  );

  const sampleHeight = Math.min(
    65,
    Math.floor(height / 13)
  );

  const temp = document.createElement("canvas");

  temp.width = sampleWidth;
  temp.height = sampleHeight;

  const tempCtx = temp.getContext("2d");

  tempCtx.drawImage(
    image,
    0,
    0,
    sampleWidth,
    sampleHeight
  );

  let pixels;

  try {

    pixels = tempCtx.getImageData(
      0,
      0,
      sampleWidth,
      sampleHeight
    ).data;

  } catch (error) {

    console.warn("ASCII rendering unavailable:", error);
    return;

  }

  const cellWidth = width / sampleWidth;
  const cellHeight = height / sampleHeight;

  const characters =
    customText.length > 0
      ? customText
      : CHARACTERS;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font =
    `${Math.max(6, cellWidth * 0.9)}px monospace`;

  for (let y = 0; y < sampleHeight; y++) {

    for (let x = 0; x < sampleWidth; x++) {

      const index =
        (y * sampleWidth + x) * 4;

      const brightness =
        pixels[index] * 0.299 +
        pixels[index + 1] * 0.587 +
        pixels[index + 2] * 0.114;

      const charIndex = Math.floor(
        (brightness / 255) *
        (characters.length - 1)
      );

      const character = characters[charIndex];

      ctx.fillStyle =
        `rgba(230,215,255,${0.45 + brightness / 510})`;

      ctx.fillText(
        character,
        x * cellWidth + cellWidth / 2,
        y * cellHeight + cellHeight / 2
      );

    }

  }

}

// ====================================
// SHOW FINAL PHOTO ON PAGE
// ====================================

function showFinalPhotoInRecipient() {

  const container = document.getElementById(
    "recipientPortraitArea"
  );

  if (!container || !specialImage) return;

  container.innerHTML = "";

  const image = document.createElement("img");

  image.src = specialPhotoUrl;
  image.alt = "Special Photo";

  image.style.width = "100%";
  image.style.maxWidth = "450px";
  image.style.borderRadius = "20px";

  image.style.boxShadow =
    "0 0 35px rgba(190,150,255,0.5)";

  container.appendChild(image);

  if (customText) {

    const text = document.createElement("p");

    text.textContent = customText;

    text.style.textAlign = "center";
    text.style.fontSize = "22px";
    text.style.fontWeight = "bold";
    text.style.marginTop = "20px";

    container.appendChild(text);

  }

  const replay = document.createElement("button");

  replay.textContent = "↻ Replay Animation";

  replay.style.marginTop = "20px";

  replay.addEventListener("click", () => {

    startMultiPhotoReveal(
      photos,
      specialPhotoUrl,
      customText,
      portraitStyle
    );

  });

  container.appendChild(replay);

}
  // ====================================
// FINISH ANIMATION
// ====================================

function finishAnimation() {

  animationFinished = true;
  animationRunning = false;

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  const portraitArea = document.getElementById(
    "portrait-area"
  );

  if (portraitArea) {
    portraitArea.style.display = "none";
  }

  showFinalPhotoInRecipient();

}

// ====================================
// MAIN ANIMATION LOOP
// ====================================

function animate(time) {

  if (!animationRunning) return;

  const elapsed = time - animationStart;

  drawBackground(time);

  // First: Photos orbit around the centre

  if (elapsed < ORBIT_DURATION) {

    const progress = Math.min(
      1,
      elapsed / ORBIT_DURATION
    );

    drawOrbit(progress, time);

  }

  // Second: Special Photo reveal

  else {

    const revealProgress = Math.min(
      1,
      (elapsed - ORBIT_DURATION) /
      REVEAL_DURATION
    );

    drawFinalPhoto(
      revealProgress,
      time
    );

    if (
      (portraitStyle === "ascii" ||
       portraitStyle === "mixed") &&
      revealProgress > 0.85
    ) {

      drawAsciiPhoto(
        specialImage,
        revealProgress
      );

    }

    if (revealProgress >= 1) {

      finishAnimation();
      return;

    }

  }

  animationFrame = requestAnimationFrame(animate);

}

// ====================================
// START MULTI-PHOTO ANIMATION
// ====================================

async function startMultiPhotoReveal(
  photoUrls,
  specialUrl,
  text = "",
  style = "ascii"
) {

  if (
    !Array.isArray(photoUrls) ||
    photoUrls.length === 0
  ) {

    console.error("No photos supplied!");
    return;

  }

  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }

  photos = photoUrls.slice(0, 30);

  specialPhotoUrl = specialUrl || photos[0];

  customText = text || "";

  portraitStyle = style || "ascii";

  animationFinished = false;
  animationRunning = false;

  const portraitArea = document.getElementById(
    "portrait-area"
  );

  if (portraitArea) {
    portraitArea.style.display = "block";
  }

  resizeCanvas();

  // Load all photos

  images = await Promise.all(
    photos.map(loadImage)
  );

  // Load selected Special Photo

  specialImage = await loadImage(
    specialPhotoUrl
  );

  if (!specialImage) {

    if (portraitArea) {
      portraitArea.style.display = "none";
    }

    console.error("Special Photo could not load!");
    return;

  }

  // Start animation

  animationStart = performance.now();

  animationRunning = true;

  animationFrame = requestAnimationFrame(animate);

}

// ====================================
// PUBLIC FUNCTIONS
// ====================================

window.startMultiPhotoReveal =
  startMultiPhotoReveal;

window.loadAnimatedPortrait = async function(
  photoUrl,
  text = "",
  languages = []
) {

  await startMultiPhotoReveal(
    [photoUrl],
    photoUrl,
    text,
    "ascii"
  );

};

window.setPortraitText = function(text) {

  customText = text || "";

};

// ====================================
// INITIALIZE
// ====================================

resizeCanvas();

// ====================================
// END OF ANIMATION ENGINE
// ====================================

})();
