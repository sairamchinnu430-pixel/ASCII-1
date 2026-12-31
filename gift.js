// Gift navigation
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

// Photo selection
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

// Music selection
const musicPicker = document.getElementById("musicPicker");
const musicPreview = document.getElementById("musicPreview");

musicPicker.addEventListener("change", function () {
  const file = this.files[0];

  if (!file) return;

  document.getElementById("musicName").textContent = file.name;

  musicPreview.src = URL.createObjectURL(file);
});

// Message preview
function updateMessage() {
  const name = document.getElementById("recipient").value;
  const message = document.getElementById("giftMessage").value;

  document.getElementById("previewName").textContent =
    name || "Someone Special";

  document.getElementById("previewMessage").textContent =
    message || "You make every moment special!";
}

// Open portrait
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

// Initial screen
nextStep(1);
