// =====================================
// SUPABASE AUTHENTICATION
// =====================================

const supabaseClient = window.supabase.createClient(
  "https://hcoyipybjavkrenkdjna.supabase.co",
  "sb_publishable_TS7bYg3agTcHlpiGP9j1BA_MlcCQoL9"
);

let currentUser = null;

// =====================================
// CREATOR LOGIN UI
// =====================================

const authBox = document.createElement("div");

authBox.id = "creator-auth";
authBox.innerHTML = `
  <h2>Creator Login 🔐</h2>
  <input id="creatorEmail" type="email" placeholder="Your email">
  <input id="creatorPassword" type="password" placeholder="Password">
  <button id="loginButton">Login</button>
  <p id="authStatus"></p>
`;

document.body.prepend(authBox);

document.getElementById("loginButton").onclick = async () => {
  const email = document.getElementById("creatorEmail").value;
  const password = document.getElementById("creatorPassword").value;
  const status = document.getElementById("authStatus");

  if (!email || !password) {
    status.textContent = "Enter email and password.";
    return;
  }

  status.textContent = "Logging in...";

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    status.textContent = error.message;
    return;
  }

  currentUser = data.user;

  status.textContent = "Login successful! ✅";
  authBox.style.display = "none";
};

// Check existing session
async function checkLogin() {
  const { data } = await supabaseClient.auth.getSession();

  if (data.session) {
    currentUser = data.session.user;
    authBox.style.display = "none";
  }
}

checkLogin();

// =====================================
// GIFT NAVIGATION
// =====================================

function nextStep(step) {
  document.querySelectorAll(".step").forEach(section => {
    section.style.display = "none";
  });

  const selectedStep = document.getElementById("step" + step);

  if (selectedStep) {
    selectedStep.style.display = "flex";
  }

  if (step === 5) {
    updateMessage();
  }
}

// =====================================
// PHOTO SELECTION
// =====================================

const photoPicker = document.getElementById("photoPicker");

photoPicker.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  document.getElementById("photoName").textContent = file.name;

  const transfer = new DataTransfer();
  transfer.items.add(file);

  const portraitPicker = document.getElementById("picker");
  portraitPicker.files = transfer.files;

  portraitPicker.dispatchEvent(
    new Event("change", { bubbles: true })
  );
});

// =====================================
// MUSIC SELECTION
// =====================================

const musicPicker = document.getElementById("musicPicker");
const musicPreview = document.getElementById("musicPreview");

musicPicker.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  document.getElementById("musicName").textContent = file.name;

  musicPreview.src = URL.createObjectURL(file);
});

// =====================================
// MESSAGE PREVIEW
// =====================================

function updateMessage() {
  const name = document.getElementById("recipient").value;
  const message = document.getElementById("giftMessage").value;

  document.getElementById("previewName").textContent =
    name || "Someone Special";

  document.getElementById("previewMessage").textContent =
    message || "You make every moment special!";
}

// =====================================
// SAVE GIFT BUTTON
// =====================================

const saveButton = document.createElement("button");

saveButton.id = "saveGiftButton";
saveButton.textContent = "Save Gift & Create Link 🎁";

document.getElementById("step5").appendChild(saveButton);

const giftResult = document.createElement("p");
giftResult.id = "giftResult";

document.getElementById("step5").appendChild(giftResult);

// =====================================
// UPLOAD FILE TO SUPABASE
// =====================================

async function uploadGiftFile(file, folder) {
  const extension = file.name.split(".").pop().toLowerCase();

  const fileName =
    currentUser.id + "/" +
    folder + "_" +
    crypto.randomUUID() + "." +
    extension;

  const { error } = await supabaseClient.storage
    .from("gift-media")
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabaseClient.storage
    .from("gift-media")
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// =====================================
// SAVE GIFT TO DATABASE
// =====================================

saveButton.onclick = async () => {
  try {
    giftResult.textContent = "";

    if (!currentUser) {
      giftResult.textContent = "Please login first.";
      authBox.style.display = "block";
      return;
    }

    const recipient =
      document.getElementById("recipient").value.trim();

    const message =
      document.getElementById("giftMessage").value.trim();

    const photo = photoPicker.files[0];
    const music = musicPicker.files[0];

    if (!recipient || !message || !photo || !music) {
      giftResult.textContent =
        "Please select a photo, music and enter recipient details.";
      return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving your gift...";

    const photoUrl = await uploadGiftFile(photo, "photo");
    const musicUrl = await uploadGiftFile(music, "music");

    const { data, error } = await supabaseClient
      .from("gifts")
      .insert({
        recipient_name: recipient,
        message: message,
        photo_url: photoUrl,
        music_url: musicUrl,
        created_by: currentUser.id
      })
      .select("gift_code")
      .single();

    if (error) throw error;

    const giftLink =
      window.location.origin +
      window.location.pathname +
      "?gift=" + data.gift_code;

    giftResult.innerHTML = `
      <strong>Gift saved successfully! 🎉</strong><br>
      <input id="giftLink" readonly value="${giftLink}">
      <button id="copyGiftLink">Copy Gift Link</button>
    `;

    document.getElementById("copyGiftLink").onclick = async () => {
      await navigator.clipboard.writeText(giftLink);
      giftResult.querySelector("strong").textContent =
        "Gift link copied! ✅";
    };

    saveButton.textContent = "Gift Saved ✅";

  } catch (error) {
    console.error(error);
    giftResult.textContent = "Error: " + error.message;
    saveButton.textContent = "Try Again";
  } finally {
    saveButton.disabled = false;
  }
};

// =====================================
// OPEN ANIMATED PORTRAIT
// =====================================

function openPortrait() {
  document.getElementById("gift-app").style.display = "none";

  const portraitArea = document.getElementById("portrait-area");

  portraitArea.hidden = false;
  portraitArea.style.display = "block";

  if (musicPreview.src) {
    musicPreview.play().catch(() => {
      console.log("Tap play to start music.");
    });
  }
}

// =====================================
// INITIAL SCREEN
// =====================================

nextStep(1);
