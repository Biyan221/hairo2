const serviceSelect = document.getElementById("service");
const summaryService = document.getElementById("summaryService");
const summaryPrice = document.getElementById("summaryPrice");
const summaryTotal = document.getElementById("summaryTotal");
const bookingForm = document.getElementById("bookingForm");
const dateInput = document.getElementById("date");

function formatRupiah(value) {
  return "Rp" + Number(value).toLocaleString("id-ID");
}

// Ambil salon terpilih dari sessionStorage
let selectedSalon = {
  name: "The Common Room",
  location: "Kemang, South Jakarta",
  image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=900"
};

try {
  const savedSalon = JSON.parse(sessionStorage.getItem("hairoSelectedSalon") || "null");
  if (savedSalon && savedSalon.name) {
    selectedSalon = { ...selectedSalon, ...savedSalon };
  }
} catch (e) {}

document.getElementById("summarySalonName").textContent = selectedSalon.name;
document.getElementById("summarySalonLocation").textContent = selectedSalon.location;
if (selectedSalon.image) {
  document.getElementById("summarySalonImage").src = selectedSalon.image;
}

// Mengambil layanan dari halaman Salon Detail jika tersedia
const savedService = sessionStorage.getItem("hairoService");

if (savedService) {
  const matchingOption = [...serviceSelect.options].find(
    option => option.value === savedService
  );

  if (matchingOption) {
    serviceSelect.value = savedService;
  } else {
    sessionStorage.removeItem("hairoService");
    sessionStorage.removeItem("hairoPrice");
  }
}

function updateSummary() {
  const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];

  if (!selectedOption || !selectedOption.value) {
    summaryService.textContent = "Belum dipilih";
    summaryPrice.textContent = "Rp0";
    summaryTotal.textContent = "Rp0";
    return;
  }

  const price = selectedOption.dataset.price || 0;

  summaryService.textContent = selectedOption.value;
  summaryPrice.textContent = formatRupiah(price);
  summaryTotal.textContent = formatRupiah(price);

  sessionStorage.setItem("hairoService", selectedOption.value);
  sessionStorage.setItem("hairoPrice", price);
}

serviceSelect.addEventListener("change", updateSummary);
updateSummary();

// Tidak mengizinkan tanggal sebelum hari ini & isi tanggal jika dipilih di beranda
const today = new Date();
const localToday = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = localToday;
const preferredDate = sessionStorage.getItem("hairoPreferredDate");
if (preferredDate && preferredDate >= localToday) {
  dateInput.value = preferredDate;
}

bookingForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const selectedStylist = document.querySelector(
    'input[name="stylist"]:checked'
  );

  const selectedTime = document.querySelector(
    'input[name="time"]:checked'
  );

  const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];

  if (!selectedOption.value || !selectedStylist || !selectedTime) {
    alert("Silakan lengkapi semua pilihan booking terlebih dahulu.");
    return;
  }

  const bookingData = {
    salon: selectedSalon.name,
    location: selectedSalon.location,
    service: selectedOption.value,
    price: Number(selectedOption.dataset.price),
    stylist: selectedStylist.value,
    date: dateInput.value,
    time: selectedTime.value,
    name: document.getElementById("customerName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    notes: document.getElementById("notes").value.trim(),
    bookingCode: "HAI" + Date.now().toString().slice(-8)
  };

  sessionStorage.setItem("hairoBooking", JSON.stringify(bookingData));

  window.location.href = "booking-confirmation.html";
});

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});