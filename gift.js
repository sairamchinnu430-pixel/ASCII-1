// =====================================
// SUPABASE AUTHENTICATION
// =====================================

let currentUser = null;

const authBox = document.createElement("div");

authBox.id = "creator-auth";

authBox.style.cssText = "position:fixed; top:20px; left:20px; right:20px; z-index:999999; background:#21182f; padding:25px; border-radius:15px; color:white;";

authBox.innerHTML = `

  <h2>Creator Login 🔐</h2>
  <input id="creatorEmail" type="email" placeholder="Your email">
  <input id="creatorPassword" type="password" placeholder="Password">
  <button id="loginButton">Login</button>
  <p id="authStatus"></p>
`;document.body.prepend(authBox);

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
// ELEMENTS
// =====================================

const photoPicker = document.getElementById("photoPicker");

const musicPicker = document.getElementById("musicPicker");

const musicPreview = document.getElementById("musicPreview");

const saveButton = document.getElementById("saveGiftButton");

const giftResult = document.getElementById("giftResult");

// =====================================
// NAVIGATION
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

document.querySelectorAll("#gift-app .step").forEach(section => {

section.style.display = "none";
section.classList.remove("active");

});

const selected = document.getElementById("step" + step);

if (!selected) return;

selected.style.display = "flex";
selected.classList.add("active");

if (step === 5) {
updateMessage();
}

}

window.nextStep = nextStep;

// =====================================
// BACK BUTTONS
// =====================================

[2, 3, 4].forEach(step => {

const section = document.getElementById("step" + step);

if (!section) return;

if (section.querySelector(".back-button")) return;

const back = document.createElement("button");

back.textContent = "← Back";
back.className = "back-button";

back.onclick = () => nextStep(step - 1);

section.insertBefore(back, section.firstChild);

});

// =====================================
// PORTRAIT OPTIONS
// =====================================

const portraitStyleInput =
document.getElementById("portraitStyle");

const portraitTextInput =
document.getElementById("portraitText");

const portraitLanguagesBox =
document.getElementById("portraitLanguages");

function getPortraitLanguages() {

if (!portraitLanguagesBox) return ["en"];

return Array.from(
portraitLanguagesBox.querySelectorAll(
'input[type="checkbox"]:checked'
)
).map(input => input.value);

}

function getPortraitSettings() {

return {

style: portraitStyleInput?.value || "ascii",

text: portraitTextInput?.value.trim() || "",

languages: getPortraitLanguages()

};

}

// =====================================
// PHOTO SELECTION
// =====================================

photoPicker.addEventListener("change", function () {

const file = this.files[0];

if (!file) return;

document.getElementById("photoName").textContent = file.name;

const preview = document.getElementById("previewPhoto");

preview.src = URL.createObjectURL(file);
preview.hidden = false;

const portraitPicker = document.getElementById("picker");

if (portraitPicker) {

const transfer = new DataTransfer();

transfer.items.add(file);

portraitPicker.files = transfer.files;

portraitPicker.dispatchEvent(
  new Event("change", { bubbles: true })
);

}

});

// =====================================
// MUSIC SELECTION
// =====================================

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

const special =
document.getElementById("specialMessage").value.trim();

document.getElementById("previewName").textContent =
name || "Someone Special";

document.getElementById("previewMessage").textContent =
message || "You make every moment special!";

document.getElementById("previewSpecialMessage").textContent =
special || "You are truly special! ❤️";

}

// =====================================
// SUPABASE FILE UPLOAD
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
// QR CODE LIBRARY
// =====================================

function loadQRCodeLibrary() {

return new Promise((resolve, reject) => {

if (window.QRCode) {
  resolve();
  return;
}

const script = document.createElement("script");

script.src =
  "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

script.onload = resolve;

script.onerror = () =>
  reject(new Error("QR library could not load."));

document.head.appendChild(script);

});

}

// =====================================
// SAVE GIFT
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

const specialMessage =
  document.getElementById("specialMessage").value.trim();

const photo = photoPicker.files[0];

const music = musicPicker.files[0];

const portrait = getPortraitSettings();

// Validate portrait style

const allowedStyles = [
  "ascii",
  "text",
  "multilingual",
  "mixed"
];

if (!allowedStyles.includes(portrait.style)) {

  giftResult.textContent = "Invalid portrait style.";

  return;

}

if (
  portrait.style === "text" ||
  portrait.style === "multilingual" ||
  portrait.style === "mixed"
) {

  if (!portrait.text) {

    giftResult.textContent =
      "Please enter your portrait text.";

    return;

  }

}

if (
  portrait.style === "multilingual" &&
  portrait.languages.length === 0
) {

  giftResult.textContent =
    "Please select at least one language.";

  return;

}

if (
  !recipient ||
  !message ||
  !specialMessage ||
  !photo ||
  !music
) {

  giftResult.textContent =
    "Please complete all fields and select photo and music.";

  return;

}

saveButton.disabled = true;

saveButton.textContent = "Saving your gift...";

const photoUrl =
  await uploadGiftFile(photo, "photo");

const musicUrl =
  await uploadGiftFile(music, "music");

// Save gift and portrait settings

const { data, error } = await supabaseClient
  .from("gifts")
  .insert({

    recipient_name: recipient,

    message: message,

    special_message: specialMessage,

    photo_url: photoUrl,

    music_url: musicUrl,

    portrait_style: portrait.style,

    portrait_text: portrait.text,

    portrait_languages: portrait.languages,

    created_by: currentUser.id

  })
  .select("gift_code")
  .single();

if (error) throw error;

const giftLink =
  window.location.origin +
  window.location.pathname +
  "?gift=" + encodeURIComponent(data.gift_code);

document.getElementById("giftLink").value = giftLink;

await generateQR(giftLink);

giftResult.textContent =
  "Gift saved successfully! 🎉";

nextStep(6);

saveButton.textContent = "Gift Saved ✅";

} catch (error) {

console.error(error);

giftResult.textContent =
  "Error: " + error.message;

saveButton.textContent = "Try Again";

} finally {

saveButton.disabled = false;

}

};

// =====================================
// GENERATE QR CODE
// =====================================

async function generateQR(link) {

const container =
document.getElementById("qrContainer");

container.innerHTML = "";

await loadQRCodeLibrary();

new QRCode(container, {

text: link,

width: 220,

height: 220,

correctLevel: QRCode.CorrectLevel.H

});

}

// =====================================
// COPY GIFT LINK
// =====================================

document.getElementById("copyGiftLink").onclick = async () => {

const link =
document.getElementById("giftLink").value;

try {

await navigator.clipboard.writeText(link);

alert("Gift link copied! ✅");

} catch (error) {

document.getElementById("giftLink").select();

alert("Please copy the selected link.");

}

};

// =====================================
// DOWNLOAD QR
// =====================================

document.getElementById("downloadQR").onclick = () => {

const container =
document.getElementById("qrContainer");

const canvas = container.querySelector("canvas");

const img = container.querySelector("img");

const imageUrl = canvas
? canvas.toDataURL("image/png")
: img?.src;

if (!imageUrl) {

alert("QR code is not ready.");

return;

}

const link = document.createElement("a");

link.href = imageUrl;

link.download = "Special-Gift-QR.png";

link.click();

};

// =====================================
// SHARE GIFT
// =====================================

document.getElementById("shareGift").onclick = async () => {

const link =
document.getElementById("giftLink").value;

if (navigator.share) {

try {

  await navigator.share({

    title: "A Special Gift 🎁",

    text: "Someone has created a special surprise for you!",

    url: link

  });

} catch (error) {

  console.log("Sharing cancelled.");

}

} else {

await navigator.clipboard.writeText(link);

alert("Gift link copied!");

}

};

// =====================================
// CREATE ANOTHER GIFT
// =====================================

function resetGift() {

if (!confirm("Create a new gift?")) return;

photoPicker.value = "";

musicPicker.value = "";

document.getElementById("recipient").value = "";

document.getElementById("giftMessage").value = "";

document.getElementById("specialMessage").value = "";

document.getElementById("photoName").textContent = "";

document.getElementById("musicName").textContent = "";

document.getElementById("previewPhoto").hidden = true;

musicPreview.removeAttribute("src");

musicPreview.load();

if (portraitStyleInput) {
portraitStyleInput.value = "ascii";
}

if (portraitTextInput) {
portraitTextInput.value = "";
}

if (portraitLanguagesBox) {

portraitLanguagesBox
  .querySelectorAll('input[type="checkbox"]')
  .forEach(input => {

    input.checked = input.value === "en";

  });

}

document.getElementById("giftResult").textContent = "";

document.getElementById("qrContainer").innerHTML = "";

nextStep(1);

}

window.resetGift = resetGift;

// =====================================
// RECIPIENT GIFT EXPERIENCE
// =====================================

function showRecipientSection(id) {

document.querySelectorAll(
"#recipient-view > section"
).forEach(section => {

section.hidden = true;

});

const selected = document.getElementById(id);

if (selected) {
selected.hidden = false;
}

}

// =====================================
// MULTILINGUAL LANGUAGE NAMES
// =====================================

const languageNames = {

en: "English",

te: "తెలుగు",

hi: "हिन्दी",

es: "Español",

fr: "Français",

ja: "日本語",

ko: "한국어",

ar: "العربية",

de: "Deutsch",

it: "Italiano"

};

// =====================================
// DISPLAY RECIPIENT PORTRAIT
// =====================================

function displayRecipientPortrait() {

const gift = window.currentGift;

if (!gift) return;

const area =
document.getElementById("recipientPortraitArea");

const textArea =
document.getElementById("recipientPortraitText");

const portraitArea =
document.getElementById("portrait-area");

area.innerHTML = "";

textArea.innerHTML = "";

const style = gift.portrait_style || "ascii";

const customText = gift.portrait_text || "";

const languages = gift.portrait_languages || ["en"];

// ASCII PHOTO

if (style === "ascii" || style === "mixed") {

if (portraitArea) {

  portraitArea.hidden = false;

  portraitArea.style.display = "block";

}

if (typeof window.loadAnimatedPortrait === "function") {

  window.loadAnimatedPortrait(gift.photo_url);

} else {

  const image = document.createElement("img");

  image.src = gift.photo_url;

  image.alt = "Animated gift portrait";

  image.style.cssText = `
    width:100%;
    max-width:500px;
    border-radius:15px;
  `;

  area.appendChild(image);

}

} else {

if (portraitArea) {

  portraitArea.hidden = true;

  portraitArea.style.display = "none";

}

}

// CUSTOM TEXT

if (style === "text" || style === "mixed") {

const heading = document.createElement("h2");

heading.textContent = "Your Special Text ✨";

const paragraph = document.createElement("p");

paragraph.textContent = customText;

paragraph.style.cssText = `
  font-size:clamp(24px,5vw,42px);
  font-weight:bold;
  text-align:center;
  white-space:pre-wrap;
  overflow-wrap:anywhere;
  padding:20px;
  line-height:1.5;
`;

textArea.appendChild(heading);

textArea.appendChild(paragraph);

}

// MULTILINGUAL DISPLAY

if (style === "multilingual") {

const heading = document.createElement("h2");

heading.textContent = "A Message Across Languages 🌍";

textArea.appendChild(heading);

languages.forEach(language => {

  const card = document.createElement("div");

  card.style.cssText = `
    padding:15px;
    margin:12px auto;
    max-width:500px;
    border-radius:12px;
    background:rgba(255,255,255,0.08);
    text-align:center;
  `;

  const languageTitle = document.createElement("h3");

  languageTitle.textContent =
    languageNames[language] || language;

  const message = document.createElement("p");

  message.textContent = customText;

  message.style.cssText = `
    font-size:25px;
    overflow-wrap:anywhere;
  `;

  card.appendChild(languageTitle);

  card.appendChild(message);

  textArea.appendChild(card);

});

}

}

// =====================================
// LOAD GIFT FROM LINK
// =====================================

async function loadRecipientGift() {

const params =
new URLSearchParams(window.location.search);

const giftCode = params.get("gift");

if (!giftCode) return;

document.getElementById("gift-app").hidden = true;

document.getElementById("gift-app").style.display = "none";

document.getElementById("portrait-area").hidden = true;

document.getElementById("recipient-view").hidden = false;

authBox.style.display = "none";

const { data, error } = await supabaseClient
.rpc("get_gift_by_code_v2", {

  p_gift_code: giftCode

})
.maybeSingle();

if (error || !data) {

showRecipientSection("recipient-welcome");

document.querySelector(
  "#recipient-welcome p"
).textContent =
  "Sorry, this gift could not be found.";

document.getElementById("openSurprise").hidden = true;

console.error(error);

return;

}

window.currentGift = data;

document.getElementById("recipientName").textContent =
data.recipient_name;

document.getElementById("recipientText").textContent =
data.message;

document.getElementById("recipientSpecialText").textContent =
data.special_message;

document.getElementById("recipientAudio").src =
data.music_url;

document.getElementById("openSurprise").onclick =
startRecipientGift;

}

// =====================================
// START RECIPIENT EXPERIENCE
// =====================================

function startRecipientGift() {

const audio =
document.getElementById("recipientAudio");

showRecipientSection("recipient-music");

audio.play().catch(() => {

alert("Tap the play button to start the music.");

});

let continueButton =
document.getElementById("continueMusic");

if (!continueButton) {

continueButton = document.createElement("button");

continueButton.id = "continueMusic";

continueButton.textContent = "Continue →";

document.getElementById("recipient-music")
  .appendChild(continueButton);

}

continueButton.onclick = () => {

showRecipientSection("recipient-message");

};

}

// =====================================
// FIRST MESSAGE → SPECIAL MESSAGE
// =====================================

document.getElementById("showSpecialMessage").onclick = () => {

showRecipientSection("recipient-special");

};

// =====================================
// SPECIAL MESSAGE → PORTRAIT
// =====================================

document.getElementById("showPortrait").onclick = () => {

showRecipientSection("recipient-portrait");

displayRecipientPortrait();

};

// =====================================
// INITIALIZE
// =====================================

if (
new URLSearchParams(window.location.search).has("gift")
) {

loadRecipientGift();

} else {

nextStep(1);

}
