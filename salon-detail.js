const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}

// Muat data salon yang dipilih dari sessionStorage
let activeSalon = {
  id: 1,
  name: "The Common Room",
  location: "Kemang, South Jakarta",
  tag: "COMMUNITY FAVOURITE",
  rating: 4.9,
  reviews: 128,
  price: 60000,
  description: "A thoughtful neighbourhood studio with a relaxed atmosphere, considered cuts, and stylists who take the time to understand your look. Whether you're here for a fresh cut or a small change, we want you to leave feeling more like yourself.",
  image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85"
};

try {
  const savedSalon = JSON.parse(sessionStorage.getItem("hairoSelectedSalon") || "null");
  if (savedSalon && savedSalon.name) {
    activeSalon = { ...activeSalon, ...savedSalon };
  }
} catch (e) {}

document.title = `${activeSalon.name} | HAiro`;
document.getElementById("breadcrumbSalon").textContent = activeSalon.name;
document.getElementById("salonName").textContent = activeSalon.name;
document.getElementById("salonTag").textContent = (activeSalon.tag || "FEATURED SALON").toUpperCase();
document.getElementById("salonLocation").innerHTML = `⌖ &nbsp; ${activeSalon.location}`;
document.getElementById("sidebarLocation").innerHTML = `⌖ &nbsp; ${activeSalon.location}`;
document.getElementById("salonRating").textContent = Number(activeSalon.rating || 4.9).toFixed(1);
document.getElementById("salonReviews").textContent = `${activeSalon.reviews || 128} reviews`;
if (activeSalon.description) {
  document.getElementById("salonDescription").textContent = activeSalon.description;
}
if (activeSalon.price) {
  document.getElementById("sidebarPrice").textContent = `Rp ${Number(activeSalon.price).toLocaleString("id-ID")}`;
}
if (activeSalon.image) {
  document.getElementById("mainSalonPhoto").src = activeSalon.image;
}

// Favorite button
const favoriteBtn = document.getElementById("favoriteBtn");

favoriteBtn.addEventListener("click", () => {
  const saved = favoriteBtn.classList.toggle("saved");
  favoriteBtn.textContent = saved ? "♥" : "♡";
  favoriteBtn.setAttribute("aria-label", saved ? "Remove from favourites" : "Add to favourites");
  showToast(saved ? "Added to your favourites" : "Removed from your favourites");
});

// Salon gallery lightbox
const galleryImages = [...document.querySelectorAll(".gallery img")];
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const photoCounter = document.getElementById("photoCounter");
let currentPhoto = 0;

function showPhoto(index) {
  currentPhoto = (index + galleryImages.length) % galleryImages.length;
  lightboxImage.src = galleryImages[currentPhoto].src;
  lightboxImage.alt = galleryImages[currentPhoto].alt;
  photoCounter.textContent = `${currentPhoto + 1} / ${galleryImages.length}`;
  lightbox.classList.add("open");
}

document.getElementById("viewPhotos").addEventListener("click", () => showPhoto(0));
galleryImages.forEach((image, index) => {
  image.addEventListener("click", () => showPhoto(index));
});
document.getElementById("closePhotos").addEventListener("click", () => lightbox.classList.remove("open"));
document.getElementById("previousPhoto").addEventListener("click", () => showPhoto(currentPhoto - 1));
document.getElementById("nextPhoto").addEventListener("click", () => showPhoto(currentPhoto + 1));
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) lightbox.classList.remove("open");
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") lightbox.classList.remove("open");
  if (event.key === "ArrowRight") showPhoto(currentPhoto + 1);
  if (event.key === "ArrowLeft") showPhoto(currentPhoto - 1);
});

// Choose a service -> langsung ke booking.html
document.querySelectorAll(".choose-btn").forEach(button => {
  button.addEventListener("click", () => {
    const service = button.dataset.service;
    const price = button.dataset.price;

    sessionStorage.setItem("hairoService", service);
    sessionStorage.setItem("hairoPrice", price);
    sessionStorage.setItem("hairoSelectedSalon", JSON.stringify(activeSalon));

    window.location.href = "booking.html";
  });
});

// Main booking button -> langsung ke booking.html
document.getElementById("bookNow").addEventListener("click", () => {
  sessionStorage.setItem("hairoSelectedSalon", JSON.stringify(activeSalon));
  window.location.href = "booking.html";
});

// Mobile navigation
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

// Demo navigation for bookings
document.getElementById("myBookings").addEventListener("click", event => {
  event.preventDefault();
  window.location.href = "booking-confirmation.html";
});