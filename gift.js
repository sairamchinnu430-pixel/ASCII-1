// =============================================
// SURPRISE GIFT WEBSITE - GIFT.JS
// =============================================

"use strict";

// =============================================
// GLOBAL VARIABLES
// =============================================

let currentUser = null;
let selectedPhotos = [];
let specialPhotoIndex = 0;
let selectedMusic = null;
let savedGiftCode = null;
let uploadedPhotoUrls = [];
let uploadedMusicUrl = null;

let previewPhotoUrls = [];
let previewMusicUrl = null;

const MAX_PHOTOS = 30;
const STORAGE_BUCKET = "gift-media";

// =============================================
// SUPABASE CLIENT
// =============================================

function getSupabase() {
  if (typeof supabaseClient !== "undefined") {
    return supabaseClient;
  }

  console.error("Supabase client not found. Check supabase.js");
  return null;
}

// =============================================
// AUTHENTICATION
// =============================================

async function checkLogin() {
  const supabase = getSupabase();

  if (!supabase) return;

  try {
    const {
      data: { session },
      error
    } = await supabase.auth.getSession();

    if (error) throw error;

    currentUser = session?.user || null;

  } catch (error) {
    console.error("Login check failed:", error);
  }
}

async function ensureLoggedIn() {
  const supabase = getSupabase();

  if (!supabase) {
    alert("Supabase is not connected.");
    return false;
  }

  await checkLogin();

  if (!currentUser) {
    alert("Please log in before saving your gift.");
    return false;
  }

  return true;
}

// =============================================
// NAVIGATION
// =============================================

function nextStep(step) {
  const sections = document.querySelectorAll(
    "#gift-app .step"
  );

  sections.forEach(section => {
    section.style.display = "none";
  });

  const selected = document.getElementById(
    "step" + step
  );

  if (selected) {
    selected.style.display = "flex";
    selected.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  if (step === 5) {
    updatePortraitPreview();
  }
}

function editPrevious() {
  nextStep(1);
}

// =============================================
// NOTIFICATION
// =============================================

function showToast(message) {
  const toast = document.getElementById("toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

// =============================================
// PHOTO SELECTION
// =============================================

const photoInput = document.getElementById("photoFiles");

if (photoInput) {
  photoInput.addEventListener("change", event => {
    const files = Array.from(event.target.files || []);

    if (files.length > MAX_PHOTOS) {
      alert("You can select a maximum of 30 photos.");
      photoInput.value = "";
      return;
    }

    const invalidFile = files.find(
      file => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      alert("Please select image files only.");
      photoInput.value = "";
      return;
    }

    selectedPhotos.forEach(photo => {
      URL.revokeObjectURL(photo.preview);
    });

    selectedPhotos = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    specialPhotoIndex = 0;

    renderPhotoPreviews();
    updatePhotoCount();
  });
}

// =============================================
// DISPLAY PHOTO PREVIEWS
// =============================================

function renderPhotoPreviews() {
  const container = document.getElementById(
    "photoPreview"
  );

  if (!container) return;

  container.innerHTML = "";

  selectedPhotos.forEach((photo, index) => {
    const card = document.createElement("div");

    card.className = "photo-card";

    card.style.position = "relative";
    card.style.cursor = "pointer";
    card.style.border = index === specialPhotoIndex
      ? "3px solid #ffcc55"
      : "2px solid #ffffff33";

    const img = document.createElement("img");

    img.src = photo.preview;
    img.alt = "Selected photo " + (index + 1);

    img.style.width = "100%";
    img.style.height = "120px";
    img.style.objectFit = "cover";
    img.style.borderRadius = "10px";

    const button = document.createElement("button");

    button.type = "button";

    button.textContent =
      index === specialPhotoIndex
        ? "⭐ Special Photo"
        : "Choose as Special";

    button.style.width = "100%";
    button.style.marginTop = "6px";

    button.addEventListener("click", () => {
      specialPhotoIndex = index;

      renderPhotoPreviews();
      renderSpecialPhotoPreview();
    });

    card.appendChild(img);
    card.appendChild(button);

    container.appendChild(card);
  });

  renderSpecialPhotoPreview();
}

// =============================================
// SPECIAL PHOTO PREVIEW
// =============================================

function renderSpecialPhotoPreview() {
  const container = document.getElementById(
    "specialPhotoPreview"
  );

  if (!container) return;

  container.innerHTML = "";

  if (!selectedPhotos.length) {
    container.textContent = "No Special Photo selected.";
    return;
  }

  const photo = selectedPhotos[specialPhotoIndex];

  if (!photo) return;

  const img = document.createElement("img");

  img.src = photo.preview;
  img.alt = "Special Photo";

  img.style.width = "100%";
  img.style.maxWidth = "220px";
  img.style.borderRadius = "15px";

  container.appendChild(img);
}

function updatePhotoCount() {
  const count = document.getElementById("photoCount");

  if (count) {
    count.textContent =
      selectedPhotos.length + " / " + MAX_PHOTOS + " photos";
  }
}

// =============================================
// MUSIC SELECTION
// =============================================

const musicInput = document.getElementById("musicFile");

if (musicInput) {
  musicInput.addEventListener("change", event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      alert("Please select an audio file.");
      musicInput.value = "";
      return;
    }

    selectedMusic = file;

    const name = document.getElementById("musicName");

    if (name) {
      name.textContent = file.name;
    }

    const audio = document.getElementById("musicPreview");

    if (audio) {
      audio.src = URL.createObjectURL(file);
      audio.load();
    }
  });
}

// =============================================
// PORTRAIT SETTINGS
// =============================================

function getPortraitSettings() {
  const style = document.getElementById(
    "portraitStyle"
  )?.value || "ascii";

  const textValue = document.getElementById(
    "portraitText"
  )?.value || "";

  const languageInputs = document.querySelectorAll(
    "#portraitLanguages input:checked"
  );

  const languages = Array.from(languageInputs).map(
    input => input.value
  );

  return {
    style,
    text: textValue.trim(),
    languages
  };
}

function updatePortraitPreview() {
  const settings = getPortraitSettings();

  console.log("Portrait settings:", settings);
}

// =============================================
// VALIDATION
// =============================================

function validateGift() {
  const recipient = document.getElementById(
    "recipientName"
  )?.value.trim();

  const message = document.getElementById(
    "message"
  )?.value.trim();

  const specialMessage = document.getElementById(
    "specialMessage"
  )?.value.trim();

  if (!recipient) {
    alert("Please enter the recipient name.");
    nextStep(1);
    return false;
  }

  if (!message) {
    alert("Please enter your message.");
    nextStep(1);
    return false;
  }

  if (!specialMessage) {
    alert("Please enter your special message.");
    nextStep(2);
    return false;
  }

  if (!selectedPhotos.length) {
    alert("Please select at least one photo.");
    nextStep(3);
    return false;
  }

  if (selectedPhotos.length > MAX_PHOTOS) {
    alert("Maximum 30 photos allowed.");
    nextStep(3);
    return false;
  }

  return true;
}

// =============================================
// UPLOAD FILE TO SUPABASE
// =============================================

async function uploadGiftFile(file, folder) {
  const supabase = getSupabase();

  if (!supabase) {
    throw new Error("Supabase is not connected.");
  }

  const extension =
    file.name.split(".").pop()?.toLowerCase() || "file";

  const fileName =
    folder + "/" +
    currentUser.id + "/" +
    Date.now() + "-" +
    Math.random().toString(36).slice(2) +
    "." + extension;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// =============================================
// UPLOAD ALL PHOTOS
// =============================================

async function uploadAllPhotos() {
  uploadedPhotoUrls = [];

  for (let i = 0; i < selectedPhotos.length; i++) {
    showToast(
      "Uploading photo " +
      (i + 1) +
      " of " +
      selectedPhotos.length
    );

    const url = await uploadGiftFile(
      selectedPhotos[i].file,
      "photos"
    );

    uploadedPhotoUrls.push(url);
  }

  return uploadedPhotoUrls;
}

// =============================================
// UPLOAD MUSIC
// =============================================

async function uploadMusic() {
  if (!selectedMusic) {
    return null;
  }

  showToast("Uploading music...");

  return await uploadGiftFile(
    selectedMusic,
    "music"
  );
}

// =============================================
// SAVE GIFT
// =============================================

async function saveGift() {
  if (!validateGift()) return;

  const loggedIn = await ensureLoggedIn();

  if (!loggedIn) return;

  const supabase = getSupabase();

  const button = document.querySelector(
    '[onclick="saveGift()"]'
  );

  if (button) {
    button.disabled = true;
    button.textContent = "Saving...";
  }

  try {
    showToast("Uploading your photos...");

    await uploadAllPhotos();

    uploadedMusicUrl = await uploadMusic();

    const settings = getPortraitSettings();

    const recipient = document.getElementById(
      "recipientName"
    ).value.trim();

    const message = document.getElementById(
      "message"
    ).value.trim();

    const specialMessage = document.getElementById(
      "specialMessage"
    ).value.trim();

    const specialPhotoUrl =
      uploadedPhotoUrls[specialPhotoIndex];

    if (!specialPhotoUrl) {
      throw new Error("Special Photo upload failed.");
    }

    const giftData = {
      recipient_name: recipient,
      message: message,
      special_message: specialMessage,

      // Existing single-photo compatibility
      photo_url: specialPhotoUrl,

      music_url: uploadedMusicUrl,

      portrait_style: settings.style,
      portrait_text: settings.text,
      portrait_languages: settings.languages,

      // New multiple-photo support
      photo_urls: uploadedPhotoUrls,
      special_photo_index: specialPhotoIndex,

      created_by: currentUser.id
    };

    showToast("Saving your gift...");

    const { data, error } = await supabase
      .from("gifts")
      .insert(giftData)
      .select("gift_code")
      .single();

    if (error) throw error;

    savedGiftCode = data.gift_code;

    showToast("Gift saved successfully! 🎁");

    const result = document.getElementById(
      "giftResult"
    );

    if (result) {
      result.style.display = "block";
    }

    const linkButton = document.querySelector(
      '[onclick="createGiftLink()"]'
    );

    if (linkButton) {
      linkButton.disabled = false;
    }

  } catch (error) {
    console.error("Gift saving error:", error);

    alert(
      "Could not save your gift.\n\n" +
      (error.message || "Please try again.")
    );

  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Save Gift";
    }
  }
}

// =============================================
// CREATE SHAREABLE LINK
// =============================================

function createGiftLink() {
  if (!savedGiftCode) {
    alert("Please save your gift first.");
    return;
  }

  const link =
    window.location.origin +
    window.location.pathname +
    "?gift=" +
    encodeURIComponent(savedGiftCode);

  const linkInput = document.getElementById(
    "giftLink"
  );

  if (linkInput) {
    linkInput.value = link;
  }

  const result = document.getElementById(
    "giftResult"
  );

  if (result) {
    result.style.display = "block";
  }

  generateQR(link);

  showToast("Your gift link is ready! 🎁");
}

// =============================================
// QR CODE
// =============================================

function generateQR(link) {
  const container = document.getElementById("giftQR");

  if (!container) return;

  container.innerHTML = "";

  function createCode() {
    if (typeof QRCode === "undefined") {
      container.textContent =
        "QR library could not load.";
      return;
    }

    new QRCode(container, {
      text: link,
      width: 180,
      height: 180,
      colorDark: "#21182f",
      colorLight: "#ffffff"
    });
  }

  if (typeof QRCode !== "undefined") {
    createCode();
    return;
  }

  const script = document.createElement("script");

  script.src =
    "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

  script.onload = createCode;

  script.onerror = () => {
    container.textContent = "QR code unavailable.";
  };

  document.head.appendChild(script);
}

// =============================================
// COPY GIFT LINK
// =============================================

async function copyGiftLink() {
  const input = document.getElementById("giftLink");

  if (!input?.value) return;

  try {
    await navigator.clipboard.writeText(input.value);
    showToast("Gift link copied!");
  } catch {
    input.select();
    document.execCommand("copy");
    showToast("Gift link copied!");
  }
}

// =============================================
// TEST YOUR SURPRISE
// =============================================

function testGiftPreview() {
  if (!validateGift()) return;

  previewPhotoUrls = selectedPhotos.map(
    photo => photo.preview
  );

  previewMusicUrl = selectedMusic
    ? URL.createObjectURL(selectedMusic)
    : null;

  const gift = {
    recipient_name:
      document.getElementById("recipientName").value,

    message:
      document.getElementById("message").value,

    special_message:
      document.getElementById("specialMessage").value,

    photo_url:
      previewPhotoUrls[specialPhotoIndex],

    photo_urls: previewPhotoUrls,

    special_photo_index: specialPhotoIndex,

    music_url: previewMusicUrl,

    ...getPortraitSettings()
  };

  openRecipientExperience(gift, true);
}

// =============================================
// RECIPIENT VIEW
// =============================================

function showRecipientSection(id) {
  document.querySelectorAll(
    "#recipient-view > section"
  ).forEach(section => {
    section.style.display = "none";
  });

  const selected = document.getElementById(id);

  if (selected) {
    selected.style.display = "flex";
  }
}

// =============================================
// OPEN RECIPIENT EXPERIENCE
// =============================================

function openRecipientExperience(gift, isPreview = false) {
  const creator = document.getElementById("gift-app");
  const recipientView = document.getElementById(
    "recipient-view"
  );

  if (creator) creator.style.display = "none";

  if (recipientView) {
    recipientView.style.display = "block";
  }

  window.currentGift = gift;
  window.isGiftPreview = isPreview;

  showRecipientSection("recipient-welcome");
}

// =============================================
// LOAD GIFT FROM SHARED LINK
// =============================================

async function loadRecipientGift() {
  const params = new URLSearchParams(
    window.location.search
  );

  const giftCode = params.get("gift");

  if (!giftCode) return false;

  const supabase = getSupabase();

  if (!supabase) return false;

  try {
    const { data, error } = await supabase
      .rpc("get_gift_by_code_v3", {
        p_gift_code: giftCode
      });

    if (error) throw error;

    const gift = Array.isArray(data)
      ? data[0]
      : data;

    if (!gift) {
      alert("This gift could not be found.");
      return false;
    }

    window.currentGift = gift;
    window.isGiftPreview = false;

    openRecipientExperience(gift, false);

    return true;

  } catch (error) {
    console.error("Gift loading error:", error);

    alert(
      "Could not load this gift. Please try again."
    );

    return false;
  }
}

// =============================================
// OPEN SURPRISE BUTTON
// =============================================

const openButton = document.getElementById(
  "openSurprise"
);

if (openButton) {
  openButton.addEventListener("click", startRecipientGift);
}

// =============================================
// START RECIPIENT EXPERIENCE
// =============================================

function startRecipientGift() {
  const gift = window.currentGift;

  if (!gift) return;

  const audio = document.getElementById(
    "recipientAudio"
  );

  if (audio && gift.music_url) {
    audio.src = gift.music_url;

    audio.play().catch(() => {
      console.log("Music requires user interaction.");
    });
  }

  showRecipientSection("recipient-music");
}

// =============================================
// CONTINUE AFTER MUSIC
// =============================================

const continueMusic = document.getElementById(
  "continueMusic"
);

if (continueMusic) {
  continueMusic.addEventListener("click", () => {
    const gift = window.currentGift;

    if (!gift) return;

    const name = document.getElementById(
      "recipientName"
    );

    const message = document.getElementById(
      "recipientText"
    );

    if (name) {
      name.textContent = gift.recipient_name || "";
    }

    if (message) {
      message.textContent = gift.message || "";
    }

    showRecipientSection("recipient-message");
  });
}

// =============================================
// SHOW SPECIAL MESSAGE
// =============================================

const specialButton = document.getElementById(
  "showSpecialMessage"
);

if (specialButton) {
  specialButton.addEventListener("click", () => {
    const gift = window.currentGift;

    if (!gift) return;

    const element = document.getElementById(
      "recipientSpecialText"
    );

    if (element) {
      element.textContent =
        gift.special_message || "";
    }

    showRecipientSection("recipient-special");
  });
}

// =============================================
// SHOW PHOTO ANIMATION
// =============================================

const portraitButton = document.getElementById(
  "showPortrait"
);

if (portraitButton) {
  portraitButton.addEventListener("click", () => {
    displayRecipientPortrait();
  });
}

// =============================================
// DISPLAY RECIPIENT PORTRAIT
// =============================================

function displayRecipientPortrait() {
  const gift = window.currentGift;

  if (!gift) return;

  showRecipientSection("recipient-portrait");

  const container = document.getElementById(
    "recipientPortraitArea"
  );

  if (!container) return;

  container.innerHTML = "";

  const photos =
    Array.isArray(gift.photo_urls) &&
    gift.photo_urls.length
      ?  gift.photo_urls
      : [gift.photo_url];

  const specialIndex = Math.min(
    Math.max(Number(gift.special_photo_index) || 0, 0),
    photos.length - 1
  );

  const specialPhoto = photos[specialIndex];

  // Give the animation engine the complete photo collection.
  if (typeof window.startMultiPhotoReveal === "function") {
    window.startMultiPhotoReveal(
      photos,
      specialPhoto,
      gift.portrait_text || "",
      gift.portrait_style || "ascii"
    );

    return;
  }

  // Fallback until the multi-photo animation engine is installed.
  const image = document.createElement("img");

  image.src = specialPhoto;
  image.alt = "Special Photo";

  image.style.width = "100%";
  image.style.maxWidth = "450px";
  image.style.borderRadius = "20px";

  container.appendChild(image);

  const text = document.getElementById(
    "recipientPortraitText"
  );

  if (text) {
    text.textContent = gift.portrait_text || "";
  }
}

// =============================================
// INITIALIZE WEBSITE
// =============================================

async function initializeGiftApp() {
  const isRecipient = await loadRecipientGift();

  if (!isRecipient) {
    const creator = document.getElementById(
      "gift-app"
    );

    const recipientView = document.getElementById(
      "recipient-view"
    );

    if (creator) creator.style.display = "block";

    if (recipientView) {
      recipientView.style.display = "none";
    }

    nextStep(1);

    await checkLogin();
  }
}

// =============================================
// EXPOSE FUNCTIONS FOR HTML BUTTONS
// =============================================

window.nextStep = nextStep;
window.editPrevious = editPrevious;
window.saveGift = saveGift;
window.createGiftLink = createGiftLink;
window.testGiftPreview = testGiftPreview;
window.copyGiftLink = copyGiftLink;
window.displayRecipientPortrait =
  displayRecipientPortrait;

// =============================================
// START
// =============================================

document.addEventListener(
  "DOMContentLoaded",
  initializeGiftApp
);
