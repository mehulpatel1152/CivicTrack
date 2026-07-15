const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB, mirrors backend limit

let pickerMap;
let pickerMarker;
let selectedFiles = [];

function initMap() {
  pickerMap = L.map("pickerMap").setView([22.9734, 78.6569], 5);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(pickerMap);

  pickerMap.on("click", (e) => setLocation(e.latlng.lat, e.latlng.lng));
}

function setLocation(lat, lng) {
  document.getElementById("latitude").value = lat;
  document.getElementById("longitude").value = lng;

  const display = document.getElementById("coordDisplay");
  display.textContent = `Location set: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  display.classList.add("set");

  if (pickerMarker) {
    pickerMarker.setLatLng([lat, lng]);
  } else {
    pickerMarker = L.marker([lat, lng], { draggable: true }).addTo(pickerMap);
    pickerMarker.on("dragend", () => {
      const pos = pickerMarker.getLatLng();
      setLocation(pos.lat, pos.lng);
    });
  }
  pickerMap.setView([lat, lng], 15);
}

function useMyLocationForCreate() {
  const btn = document.getElementById("detectBtn");
  if (!navigator.geolocation) {
    alert("Your browser doesn't support location detection.");
    return;
  }
  btn.textContent = "Locating…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      setLocation(pos.coords.latitude, pos.coords.longitude);
      btn.textContent = "Location detected ✓";
    },
    () => {
      alert("Couldn't get your location. You can still click the map to set it manually.");
      btn.textContent = "Use my current location";
    }
  );
}

function setupDropzone() {
  const dropzone = document.getElementById("dropzone");
  const input = document.getElementById("fileInput");

  dropzone.addEventListener("click", () => input.click());
  input.addEventListener("change", (e) => handleFiles(e.target.files));

  ["dragover", "dragenter"].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    })
  );
  ["dragleave", "drop"].forEach((evt) =>
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
    })
  );
  dropzone.addEventListener("drop", (e) => handleFiles(e.dataTransfer.files));
}

function handleFiles(fileList) {
  const errorBox = document.getElementById("photoError");
  errorBox.classList.remove("show");

  for (const file of fileList) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      errorBox.textContent = `${file.name}: unsupported file type. Use JPG, PNG, or WebP.`;
      errorBox.classList.add("show");
      continue;
    }
    if (file.size > MAX_SIZE) {
      errorBox.textContent = `${file.name}: file is larger than 5MB.`;
      errorBox.classList.add("show");
      continue;
    }
    selectedFiles.push(file);
  }
  renderPreviews();
}

function renderPreviews() {
  const grid = document.getElementById("previewGrid");
  grid.innerHTML = selectedFiles
    .map(
      (file, i) => `
      <div class="photo-preview-item">
        <img src="${URL.createObjectURL(file)}" alt="Preview"/>
        <button type="button" class="photo-remove" data-index="${i}">×</button>
      </div>
    `
    )
    .join("");

  grid.querySelectorAll(".photo-remove").forEach((btn) =>
    btn.addEventListener("click", () => {
      selectedFiles.splice(parseInt(btn.dataset.index, 10), 1);
      renderPreviews();
    })
  );
}

function setupForm() {
  const form = document.getElementById("createForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById("formError");
    errorBox.classList.remove("show");

    const lat = document.getElementById("latitude").value;
    const lng = document.getElementById("longitude").value;
    if (!lat || !lng) {
      errorBox.textContent = "Set a location on the map before submitting.";
      errorBox.classList.add("show");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const btn = document.getElementById("submitBtn");
    btn.disabled = true;
    btn.textContent = "Submitting…";

    const formData = new FormData();
    formData.append("title", document.getElementById("title").value.trim());
    formData.append("description", document.getElementById("description").value.trim());
    formData.append("category", document.getElementById("category").value);
    formData.append("latitude", lat);
    formData.append("longitude", lng);
    formData.append("area", document.getElementById("area").value.trim());
    formData.append("road", document.getElementById("road").value.trim());
    formData.append("pincode", document.getElementById("pincode").value.trim());
    selectedFiles.forEach((file) => formData.append("files", file));

    try {
      const res = await apiRequest("/api/complaints", { method: "POST", body: formData, isForm: true });
      const created = await res.json();
      window.location.href = `detail.html?id=${created.id}`;
    } catch (err) {
      errorBox.textContent = err.message || "Couldn't submit your report. Please try again.";
      errorBox.classList.add("show");
      btn.disabled = false;
      btn.textContent = "Submit report";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

initMap();
setupDropzone();
setupForm();
document.getElementById("detectBtn").addEventListener("click", useMyLocationForCreate);
