// ============================================
// SURPRISE GIFT WEBSITE
// COMPLETE GIFT.JS - PART 1
// ============================================

(() => {
  "use strict";

  // ==========================================
  // GLOBAL VARIABLES
  // ==========================================

  const clientInstance = supabaseClient;
  let currentUser = null;
  let selectedPhotos = [];
  let specialPhotoIndex = 0;
  let selectedMusic = null;
  let savedGiftCode = null;
  let localPreview = false;

  const $ = id => document.getElementById(id);

  // ==========================================
  // TOAST MESSAGE
  // ==========================================

  function showToast(message) {
    const toast = $("toast");

    if (!toast) {
      alert(message);
      return;
    }

    toast.textContent = message;
    toast.hidden = false;

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  // ==========================================
  // STEP NAVIGATION
  // ==========================================

  function nextStep(stepNumber) {
    const steps = document.querySelectorAll(
      "#gift-app .step"
    );

    steps.forEach(step => {
      step.classList.remove("active");
      step.hidden = true;
    });

    const target = $("step" + stepNumber);

    if (!target) {
      console.error("Step not found:", stepNumber);
      showToast("Page not found.");
      return;
    }

    target.hidden = false;
    target.classList.add("active");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function editPrevious() {
    nextStep(5);
  }

  // ==========================================
  // SUPABASE AUTHENTICATION
  // ==========================================

  function getSupabase() {
    if (!clientInstance) {
      throw new Error(
        "Supabase connection not found. Check supabase.js."
      );
    }

    return clientInstance;
  }

  async function checkLogin() {
    try {
      const client = getSupabase();

      const { data, error } =
        await client.auth.getSession();

      if (error) throw error;

      currentUser = data.session
        ? data.session.user
        : null;

      return currentUser;

    } catch (error) {
      console.error("Login check:", error);
      return null;
    }
  }

  function showLoginBox() {
    if ($("creator-auth")) return;

    const box = document.createElement("div");

    box.id = "creator-auth";

    box.innerHTML = `
      <div class="auth-card">

        <h2>🎁 Gift Creator Login</h2>

        <p>Sign in to save and share your gifts.</p>

        <input
          type="email"
          id="authEmail"
          placeholder="Email address"
        >

        <input
          type="password"
          id="authPassword"
          placeholder="Password"
        >

        <button id="authLoginButton">
          Login
        </button>

        <button id="authSignupButton">
          Create Account
        </button>

        <p id="authMessage"></p>

      </div>
    `;

    document.body.appendChild(box);

    $("authLoginButton").onclick = loginUser;
    $("authSignupButton").onclick = signupUser;
  }

  async function loginUser() {
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;

    if (!email || !password) {
      $("authMessage").textContent =
        "Enter your email and password.";
      return;
    }

    try {
      const { data, error } =
        await getSupabase().auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      currentUser = data.user;

      $("creator-auth").remove();

      showToast("Login successful!");

    } catch (error) {
      $("authMessage").textContent = error.message;
    }
  }

  async function signupUser() {
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;

    if (!email || !password) {
      $("authMessage").textContent =
        "Enter your email and password.";
      return;
    }

    if (password.length < 6) {
      $("authMessage").textContent =
        "Password must contain at least 6 characters.";
      return;
    }

    try {
      const { data, error } =
        await getSupabase().auth.signUp({
          email,
          password
        });

      if (error) throw error;

      if (data.session) {
        currentUser = data.user;
        $("creator-auth").remove();
        showToast("Account created!");
      } else {
        $("authMessage").textContent =
          "Account created. Check your email to confirm it, then log in.";
      }

    } catch (error) {
      $("authMessage").textContent = error.message;
    }
  }

  async function ensureLoggedIn() {
    await checkLogin();

    if (currentUser) return true;

    showLoginBox();

    return false;
  }

  // ==========================================
  // PHOTO SELECTION
  // ==========================================

  function initializePhotoSelection() {
    const input = $("photoFiles");

    if (!input) return;

    input.addEventListener("change", event => {
      const files = Array.from(event.target.files || []);

      if (files.length > 30) {
        showToast("You can select a maximum of 30 photos.");
        input.value = "";
        return;
      }

      selectedPhotos = files;
      specialPhotoIndex = 0;

      displayPhotoPreviews();
    });
  }

  function displayPhotoPreviews() {
    const preview = $("photoPreview");
    const specialPreview = $("specialPhotoPreview");
    const count = $("photoCount");

    if (!preview) return;

    preview.innerHTML = "";
    specialPreview.innerHTML = "";

    if (!selectedPhotos.length) {
      count.textContent = "No photos selected";
      return;
    }

    count.textContent =
      selectedPhotos.length + " photos selected";

    selectedPhotos.forEach((file, index) => {
      const url = URL.createObjectURL(file);

      const item = document.createElement("div");

      item.className =
        "photo-item" +
        (index === specialPhotoIndex ? " selected" : "");

      const img = document.createElement("img");
      img.src = url;
      img.alt = "Selected photo " + (index + 1);

      const label = document.createElement("span");

      label.textContent =
        index === specialPhotoIndex
          ? "⭐ Special Photo"
          : "Select as Special";

      item.appendChild(img);
      item.appendChild(label);

      item.addEventListener("click", () => {
        specialPhotoIndex = index;
        displayPhotoPreviews();
      });

      preview.appendChild(item);

      if (index === specialPhotoIndex) {
        const specialImg = document.createElement("img");
        specialImg.src = url;
        specialImg.alt = "Your special photo";

        specialPreview.appendChild(specialImg);
      }
    });
  }

  // ==========================================
  // MUSIC SELECTION
  // ==========================================

  function initializeMusicSelection() {
    const input = $("musicFile");

    if (!input) return;

    input.addEventListener("change", event => {
      selectedMusic = event.target.files[0] || null;

      const name = $("musicName");
      const audio = $("musicPreview");

      if (!selectedMusic) {
        name.textContent = "No music selected";
        audio.hidden = true;
        return;
      }

      name.textContent = selectedMusic.name;

      audio.src = URL.createObjectURL(selectedMusic);
      audio.hidden = false;
    });
  }

  // ==========================================
  // PORTRAIT SETTINGS
  // ==========================================

  function getPortraitSettings() {
    const style = $("portraitStyle")?.value || "ascii";

    const text = $("portraitText")?.value.trim() || "";

    const languages = Array.from(
      document.querySelectorAll(
        "#portraitLanguages input:checked"
      )
    ).map(input => input.value);

    return {
      style,
      text,
      languages: languages.length ? languages : ["en"]
    };
  }

  // ==========================================
  // VALIDATION
  // ==========================================

  function validateGift() {
    const recipient = $("recipientName").value.trim();

    const message = $("message").value.trim();

    if (!recipient) {
      showToast("Please enter the recipient's name.");
      nextStep(1);
      return false;
    }

    if (!message) {
      showToast("Please write your message.");
      nextStep(1);
      return false;
    }

    if (!selectedPhotos.length) {
      showToast("Please select at least one photo.");
      nextStep(3);
      return false;
    }

    return true;
  }

  // ==========================================
  // UPLOAD FILE TO SUPABASE
  // ==========================================

  async function uploadGiftFile(file, folder) {
  const client = getSupabase();

  if (!file) {
    throw new Error("No file selected.");
  }

  if (!currentUser) {
    throw new Error("Please log in again.");
  }

  const safeName = file.name.replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );

  const filePath =
    folder + "/" +
    currentUser.id + "/" +
    Date.now() + "_" +
    Math.random().toString(36).slice(2) + "_" +
    safeName;

  const { data, error } = await client.storage
    .from("gift-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || "application/octet-stream"
    });

  if (error) {
    throw new Error("Upload failed: " + error.message);
  }

  const { data: publicData } = client.storage
    .from("gift-media")
    .getPublicUrl(data.path);

  if (!publicData || !publicData.publicUrl) {
    throw new Error("Could not generate photo URL.");
  }

  return publicData.publicUrl;
}

  // ==========================================
  // END OF PART 1
  // ==========================================
  // ============================================
// SAVE GIFT
// ============================================
async function saveGift() {

  if (!validateGift()) return;

  const loggedIn = await ensureLoggedIn();
  if (!loggedIn) return;

  const button = $("saveGiftButton");

  try {
    button.disabled = true;
    button.textContent = "Preparing gift...";

    // STEP 1: Upload photos
    const photoUrls = [];

    for (let i = 0; i < selectedPhotos.length; i++) {

      button.textContent =
        `Uploading photo ${i + 1}/${selectedPhotos.length}`;

      const url = await uploadGiftFile(
        selectedPhotos[i],
        "photos"
      );

      photoUrls.push(url);
    }

    // STEP 2: Upload music
    let musicUrl = "";

    if (selectedMusic) {

      button.textContent = "Uploading music...";

      musicUrl = await uploadGiftFile(
        selectedMusic,
        "music"
      );
    }

    // STEP 3: Get portrait settings
    const settings = getPortraitSettings();

    // STEP 4: Save gift in database
    button.textContent = "Saving gift...";

    const { data, error } = await getSupabase()
      .from("gifts")
      .insert({
        recipient_name: $("recipientName").value.trim(),
        message: $("message").value.trim(),
        special_message: $("specialMessage").value.trim(),

        photo_url: photoUrls[specialPhotoIndex],
        photo_urls: photoUrls,

        music_url: musicUrl || null,

        portrait_style: settings.style,
        portrait_text: settings.text,
        portrait_languages: settings.languages,

        special_photo_index: specialPhotoIndex,

        created_by: currentUser.id
      })
      .select("gift_code")
      .single();

    if (error) throw error;

    if (!data || !data.gift_code) {
      throw new Error("Gift code was not generated.");
    }

    savedGiftCode = data.gift_code;

    // STEP 5: Show result section
    $("giftResult").hidden = false;

    // STEP 6: Generate link and QR automatically
    button.textContent = "Creating gift link...";

    createGiftLink();

    showToast("🎉 Gift saved! Your link is ready.");

  } catch (error) {

    console.error("Save gift error:", error);

    alert(
      "Gift saving failed:\n" +
      (error.message || "Unknown error")
    );

  } finally {

    button.disabled = false;
    button.textContent = "💾 Save Gift";

  }
}
// ============================================
// CREATE GIFT LINK
// ============================================

function createGiftLink() {
  if (!savedGiftCode) {
    showToast("Please save your gift first.");
    return;
  }

  const link =
    window.location.origin +
    window.location.pathname +
    "?gift=" +
    encodeURIComponent(savedGiftCode);

  $("giftLink").value = link;
  $("giftResult").hidden = false;

  const qr = $("giftQR");

  qr.innerHTML = "";

  const image = document.createElement("img");

  image.alt = "Gift QR code";

  image.src =
    "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
    encodeURIComponent(link);

  qr.appendChild(image);

  showToast("Your gift link is ready!");
}

// ============================================
// COPY GIFT LINK
// ============================================

async function copyGiftLink() {
  const link = $("giftLink").value;

  try {
    await navigator.clipboard.writeText(link);
    showToast("Link copied!");
  } catch (error) {
    $("giftLink").select();
    document.execCommand("copy");
    showToast("Link copied!");
  }
}

// ============================================
// SHARE GIFT
// ============================================

async function shareGift() {
  const link = $("giftLink").value;

  if (!link) return;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "A Special Surprise",
        text: "Someone created a special gift for you!",
        url: link
      });
    } catch (error) {
      console.log("Share cancelled.");
    }
  } else {
    await copyGiftLink();
  }
}

// ============================================
// TEST YOUR SURPRISE
// ============================================

function testGiftPreview() {
  if (!validateGift()) return;

  localPreview = true;

  const photoUrls = selectedPhotos.map(file =>
    URL.createObjectURL(file)
  );

  const musicUrl = selectedMusic
    ? URL.createObjectURL(selectedMusic)
    : "";

  const settings = getPortraitSettings();

  const gift = {
    recipient_name: $("recipientName").value.trim(),
    message: $("message").value.trim(),
    special_message: $("specialMessage").value.trim(),
    photo_urls: photoUrls,
    photo_url: photoUrls[specialPhotoIndex],
    special_photo_index: specialPhotoIndex,
    music_url: musicUrl,
    portrait_style: settings.style,
    portrait_text: settings.text,
    portrait_languages: settings.languages
  };

  openRecipientExperience(gift);
}

// ============================================
// SHOW RECIPIENT SECTION
// ============================================

function showRecipientSection(id) {
  document.querySelectorAll(
    "#recipient-view > section"
  ).forEach(section => {
    section.hidden = true;
  });

  const section = $(id);

  if (section) {
    section.hidden = false;
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// ============================================
// OPEN RECIPIENT EXPERIENCE
// ============================================

function openRecipientExperience(gift) {
  $("gift-app").hidden = true;
  $("recipient-view").hidden = false;

  $("recipient-message").querySelector("h2").textContent =
    gift.recipient_name || "A Special Person";

  $("recipientText").textContent =
    gift.message || "";

  $("recipientSpecialText").textContent =
    gift.special_message || "";

  const audio = $("recipientAudio");

  if (gift.music_url) {
    audio.src = gift.music_url;
    audio.hidden = false;
  } else {
    audio.removeAttribute("src");
    audio.hidden = true;
  }

  $("openSurprise").onclick = () => {
    if (gift.music_url) {
      showRecipientSection("recipient-music");

      audio.play().catch(() => {
        console.log("Music requires a play action.");
      });
    } else {
      showRecipientSection("recipient-message");
    }
  };

  $("continueMusic").onclick = () => {
    showRecipientSection("recipient-message");
  };

  $("showSpecialMessage").onclick = () => {
    showRecipientSection("recipient-special");
  };

  $("showPortrait").onclick = () => {
    displayRecipientPortrait(gift);
  };

  showRecipientSection("recipient-welcome");
}

// ============================================
// DISPLAY FINAL PHOTO ANIMATION
// ============================================

function displayRecipientPortrait(gift) {
  showRecipientSection("recipient-portrait");

  const photos = gift.photo_urls || [];

  const index = Number(gift.special_photo_index || 0);

  const specialPhoto =
    photos[index] || gift.photo_url || "";

  const portraitText = gift.portrait_text || "";

  $("recipientPortraitText").textContent = portraitText;

  const area = $("recipientPortraitArea");

  area.innerHTML = "";

  if (
    typeof window.startMultiPhotoReveal === "function" &&
    photos.length
  ) {
    window.startMultiPhotoReveal(
      photos,
      specialPhoto,
      portraitText,
      gift.portrait_style || "ascii"
    );

    return;
  }

  if (specialPhoto) {
    const image = document.createElement("img");

    image.src = specialPhoto;
    image.alt = "Special memory";

    area.appendChild(image);
  }
}

// ============================================
// LOAD GIFT FROM SHARED LINK
// ============================================

async function loadRecipientGift() {
  const params = new URLSearchParams(
    window.location.search
  );

  const giftCode = params.get("gift");

  if (!giftCode) return false;

  $("gift-app").hidden = true;
  $("recipient-view").hidden = false;

  try {
    const { data, error } = await getSupabase()
      .rpc("get_gift_by_code_v3", {
        p_gift_code: giftCode
      });

    if (error) throw error;

    const gift = Array.isArray(data)
      ? data[0]
      : data;

    if (!gift) {
      throw new Error("Gift not found.");
    }

    openRecipientExperience(gift);

    return true;

  } catch (error) {
    console.error("Load gift error:", error);

    $("recipient-view").innerHTML = `
      <section style="
        min-height:100vh;
        display:flex;
        justify-content:center;
        align-items:center;
        text-align:center;
        padding:25px;
      ">
        <div>
          <h1>Gift not found 🎁</h1>
          <p>This gift link may be invalid.</p>
        </div>
      </section>
    `;

    return true;
  }
}

// ============================================
// INITIALIZE WEBSITE
// ============================================

async function initializeGiftApp() {
  const giftLinkLoaded = await loadRecipientGift();

  if (giftLinkLoaded) return;

  $("recipient-view").hidden = true;
  $("gift-app").hidden = false;

  nextStep(1);

  initializePhotoSelection();
  initializeMusicSelection();

  await checkLogin();
}

// ============================================
// EXPOSE BUTTON FUNCTIONS
// ============================================

window.nextStep = nextStep;
window.editPrevious = editPrevious;
window.saveGift = saveGift;
window.createGiftLink = createGiftLink;
window.copyGiftLink = copyGiftLink;
window.shareGift = shareGift;
window.testGiftPreview = testGiftPreview;

// ============================================
// START WEBSITE
// ============================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeGiftApp
  );
} else {
  initializeGiftApp();
}

})();
