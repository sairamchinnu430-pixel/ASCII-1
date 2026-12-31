// =====================================
// SUPABASE AUTHENTICATION
// =====================================

let currentUser = null;

const authBox = document.createElement("div");

authBox.id = "creator-auth";
authBox.style.position = "fixed";
authBox.style.top = "20px";
authBox.style.left = "20px";
authBox.style.right = "20px";
authBox.style.zIndex = "999999";
authBox.style.background = "#21182f";
authBox.style.padding = "25px";
authBox.style.borderRadius = "15px";
authBox.style.color = "white";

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

async function checkLogin() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    console.error(error);
    return;
  }

  if (data.session) {
    currentUser = data.session.user;
    authBox.style.display = "none";
  }
}

checkLogin();


// =====================================
// GIFT NAVIGATION + BACK BUTTONS
// =====================================

function nextStep(step) {

  if (step === 3 && !photoPicker.files[0]) {
    alert("Please choose a photo first.");
    return;
  }

  if (step === 4 && !musicPicker.files[0]) {
    alert("Please choose music first.");
    return;
  }

  document.querySelectorAll(".step").forEach(section => {
    section.style.display = "none";
    section.classList.remove("active");
  });

  const selectedStep = document.getElementById("step" + step);

  if (!selectedStep) return;

  selectedStep.style.display = "flex";
  selectedStep.classList.add("active");

  if (step === 5) {
    updateMessage();
  }
}

window.nextStep = nextStep;


// Automatically add Back buttons to steps 2–5

[2, 3, 4, 5].forEach(step => {

  const section = document.getElementById("step" + step);

  const backButton = document.createElement("button");

  backButton.textContent = "← Back";
  backButton.className = "back-button";

  backButton.onclick = () => {
    nextStep(step - 1);
  };

  section.insertBefore(backButton, section.firstChild);

});


// =====================================
// PHOTO SELECTION
// =====================================

const photoPicker = document.getElementById("photoPicker");

photoPicker.addEventListener("change", function () {

  const file = this.files[0];

  if (!file) return;

  document.getElementById("photoName").textContent = file.name;

  const portraitPicker = document.getElementById("picker");

  if (!portraitPicker) {
    console.error("Portrait picker not found.");
    return;
  }

  const transfer = new DataTransfer();
  transfer.items.add(file);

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

  const name =
    document.getElementById("recipient").value.trim();

  const message =
    document.getElementById("giftMessage").value.trim();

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
      <input id="giftLink" readonly>
      <button id="copyGiftLink">Copy Gift Link</button>
    `;

    document.getElementById("giftLink").value = giftLink;

    document.getElementById("copyGiftLink").onclick = async () => {

      try {

        await navigator.clipboard.writeText(giftLink);

        giftResult.querySelector("strong").textContent =
          "Gift link copied! ✅";

      } catch (error) {

        giftResult.querySelector("strong").textContent =
          "Please copy the link manually.";

      }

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

window.openPortrait = openPortrait;


// =====================================
// INITIAL SCREEN
// =====================================

nextStep(1);
