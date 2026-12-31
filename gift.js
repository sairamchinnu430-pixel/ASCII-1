// Gift website navigation

let currentStep = 0;

function nextStep(step) {
  const steps = document.querySelectorAll(".step");

  steps.forEach((item, index) => {
    item.style.display = index === step ? "flex" : "none";
  });

  currentStep = step;
}

// Photo selection
const photoPicker = document.getElementById("photoPicker");

if (photoPicker) {
  photoPicker.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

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
}

// Music selection
const musicPicker = document.getElementById("musicPicker");
const musicPreview = document.getElementById("musicPreview");

if (musicPicker && musicPreview) {
  musicPicker.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
      musicPreview.src = URL.createObjectURL(file);
      musicPreview.load();
    }
  });
}

// Personal message preview
function updateMessage() {
  const recipient = document.getElementById("recipient");
  const message = document.querySelector("textarea");

  const previewName = document.getElementById("previewName");
  const previewMessage = document.getElementById("previewMessage");

  if (previewName && recipient) {
    previewName.textContent = recipient.value || "Someone Special";
  }

  if (previewMessage && message) {
    previewMessage.textContent =
      message.value || "You make every moment special!";
  }
}

// Open animated portrait
function openPortrait() {
  updateMessage();

  const giftApp = document.getElementById("gift-app");
  const portraitArea = document.getElementById("portrait-area");

  if (giftApp) giftApp.style.display = "none";
  if (portraitArea) portraitArea.style.display = "block";
}

// Start at first step
nextStep(0);
