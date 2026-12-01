const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const toast = $('#toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// Mobile navigation
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  mainNav.classList.toggle('open', !isOpen);
  document.body.classList.toggle('no-scroll', !isOpen && window.innerWidth <= 820);
});
$$('.nav-link, .mobile-nav-actions a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
}));

// Search controls -> langsung arahkan ke explore.html dengan parameter
const dateInput = $('#dateInput');
const today = new Date();
dateInput.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$('#searchButton').addEventListener('click', () => {
  const location = $('#locationInput').value.trim();
  const service = $('#serviceSelect').value;
  const date = dateInput.value;

  if (date) sessionStorage.setItem('hairoPreferredDate', date);

  const params = new URLSearchParams();
  if (service) params.set('q', service);
  if (location) params.set('loc', location);

  const queryString = params.toString();
  window.location.href = queryString ? `explore.html?${queryString}` : 'explore.html';
});

$$('[data-service]').forEach(button => button.addEventListener('click', () => {
  const service = button.dataset.service;
  const params = new URLSearchParams();
  if (service === 'Barbershop') {
    params.set('category', 'Barbershop');
  } else if (service === 'Salon Pria' || service === 'Salon Wanita') {
    params.set('category', 'Salon');
  } else {
    params.set('q', service);
  }
  window.location.href = `explore.html?${params.toString()}`;
}));

// Favorites
$$('.favorite-btn').forEach(button => button.addEventListener('click', () => {
  const saved = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(saved));
  button.textContent = saved ? '♥' : '♡';
  const name = button.closest('.salon-card').dataset.name;
  showToast(saved ? `${name} ditambahkan ke favorit.` : `${name} dihapus dari favorit.`);
}));

// Business detail dialog
const detailModal = $('#detailModal');
let activeCardData = null;

function openBusinessDetail(card) {
  if (!card || !detailModal) return;

  const img = $('.salon-photo img', card);
  const title = $('h3', card)?.textContent.trim() || card.dataset.name || 'Nama salon';
  const category = $('.salon-tag', card)?.textContent.trim() || card.dataset.category || 'Salon';
  const location = $('.salon-location', card)?.textContent.trim() || card.dataset.location || '';
  const rating = $('.rating', card)?.textContent.trim() || '';
  const priceText = $('.salon-bottom strong', card)?.textContent.trim() || 'Rp75.000';
  const numericPrice = Number(priceText.replace(/\D/g, '')) || 75000;

  activeCardData = {
    id: Number(card.dataset.id) || 101,
    name: title,
    category,
    tag: category,
    location,
    rating: 4.9,
    reviews: 128,
    price: numericPrice,
    service: (card.dataset.service || 'Haircut, Styling').split(/\s+/).join(', '),
    open: true,
    image: img ? (img.currentSrc || img.src) : 'SALON.jpg'
  };

  const modalImage = $('#modalImage');
  if (modalImage && img) {
    modalImage.src = activeCardData.image;
    modalImage.alt = img.alt || `Foto ${title}`;
  }

  $('#modalTitle').textContent = title;
  $('#modalTag').textContent = category.toUpperCase();
  $('#modalLocation').textContent = location;
  $('#modalRating').textContent = rating;
  $('#modalService').textContent = activeCardData.service;
  $('#modalPrice').textContent = priceText;

  detailModal.showModal();
}

$$('.detail-btn').forEach(button => {
  button.addEventListener('click', () => {
    openBusinessDetail(button.closest('.salon-card'));
  });
});

$$('.salon-photo > img').forEach(img => {
  img.addEventListener('click', () => {
    openBusinessDetail(img.closest('.salon-card'));
  });
});

$('#modalClose').addEventListener('click', () => detailModal.close());

detailModal.addEventListener('click', event => {
  if (event.target === detailModal) detailModal.close();
});

// Klik "Pilih tempat ini" -> langsung ke explore.html dengan nama tempat tersebut terisi otomatis
$('#modalBook').addEventListener('click', () => {
  const chosenName = activeCardData?.name || $('#modalTitle').textContent.trim();
  if (activeCardData) {
    sessionStorage.setItem('hairoSelectedSalon', JSON.stringify(activeCardData));
  }
  detailModal.close();
  window.location.href = `explore.html?q=${encodeURIComponent(chosenName)}`;
});

function scrollSalons(direction) {
  const grid = $('#salonGrid');
  const card = $('.salon-card', grid);
  if (!card) return;
  const amount = card.getBoundingClientRect().width + 18;
  grid.scrollBy({ left: amount * direction, behavior: 'smooth' });
}
$('#prevSalon').addEventListener('click', () => scrollSalons(-1));
$('#nextSalon').addEventListener('click', () => scrollSalons(1));

const reviews = [
  {quote:'Akhirnya bisa bandingin beberapa salon sebelum booking. Nggak perlu chat satu-satu cuma buat tanya harga dan jadwal.', name:'Nadia Putri', meta:'Customer HAiro · Jakarta', avatar:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80'},
  {quote:'Aku suka karena pilihan salon dan barber-nya beragam. Bisa cari sesuai style, bukan sekadar yang paling dekat.', name:'Raka Pratama', meta:'Customer HAiro · Bandung', avatar:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80'},
  {quote:'Tampilan harga dan layanan dari awal bikin proses pilih salon terasa lebih praktis. Simple dan nggak ribet.', name:'Alya Maharani', meta:'Customer HAiro · Yogyakarta', avatar:'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=120&q=80'}
];
let reviewIndex = 0;
function changeReview(direction) {
  reviewIndex = (reviewIndex + direction + reviews.length) % reviews.length;
  const review = reviews[reviewIndex];
  $('#reviewQuote').textContent = review.quote;
  $('#reviewName').textContent = review.name;
  $('#reviewMeta').textContent = review.meta;
  $('#reviewAvatar').src = review.avatar;
}
$('#prevReview').addEventListener('click', () => changeReview(-1));
$('#nextReview').addEventListener('click', () => changeReview(1));

$('#newsletterForm').addEventListener('submit', event => {
  event.preventDefault();
  const email = $('#newsletterEmail').value.trim();
  $('#newsletterFeedback').textContent = `Terima kasih! ${email} sudah masuk di demo newsletter.`;
  $('#newsletterEmail').value = '';
});

const partnerModal = $('#partnerModal');
$$('a[href="#partner-form"]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  partnerModal.showModal();
}));
$('#partnerModalClose').addEventListener('click', () => partnerModal.close());
partnerModal.addEventListener('click', event => { if (event.target === partnerModal) partnerModal.close(); });
$('#partnerForm').addEventListener('submit', event => {
  event.preventDefault();
  $('#partnerFeedback').textContent = 'Terima kasih! Formulir demo berhasil divalidasi. Data belum dikirim ke server.';
  showToast('Formulir minat mitra demo berhasil divalidasi.');
  $('#partnerForm').reset();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 820) {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }
});