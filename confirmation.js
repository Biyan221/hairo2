
const rawBooking = sessionStorage.getItem("hairoBooking");

if (!rawBooking) {
  document.querySelector(".confirmation-page").innerHTML = `
    <div class="success-icon">!</div>
    <p class="eyebrow">NO BOOKING FOUND</p>
    <h1>Oops!</h1>
    <p class="intro">
      Belum ada data booking. Silakan buat appointment terlebih dahulu.
    </p>
    <a href="explore.html" class="secondary-button">
      Explore Salons
    </a>
  `;
} else {
  const booking = JSON.parse(rawBooking);

  function formatRupiah(value) {
    return "Rp" + Number(value).toLocaleString("id-ID");
  }

  function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  document.getElementById("bookingCode").textContent = booking.bookingCode;
  document.getElementById("service").textContent = booking.service;
  document.getElementById("stylist").textContent = booking.stylist;
  document.getElementById("date").textContent = formatDate(booking.date);
  document.getElementById("time").textContent = booking.time;
  document.getElementById("customer").textContent = booking.name;
  document.getElementById("phone").textContent = booking.phone;
  document.getElementById("price").textContent = formatRupiah(booking.price);

  document.getElementById("copyCode").addEventListener("click", async () => {
    const code = booking.bookingCode;
    const button = document.getElementById("copyCode");

    try {
      await navigator.clipboard.writeText(code);
      button.textContent = "Copied!";
    } catch {
      const tempInput = document.createElement("textarea");
      tempInput.value = code;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      tempInput.remove();
      button.textContent = "Copied!";
    }

    setTimeout(() => {
      button.textContent = "Copy";
    }, 1800);
  });

  document.getElementById("downloadBooking").addEventListener("click", () => {
    const content = `
HAIRO - BOOKING CONFIRMATION
================================

Booking Code : ${booking.bookingCode}
Salon        : ${booking.salon}
Location     : ${booking.location}

SERVICE DETAILS
--------------------------------
Service      : ${booking.service}
Stylist      : ${booking.stylist}
Date         : ${formatDate(booking.date)}
Time         : ${booking.time}
Total Price  : ${formatRupiah(booking.price)}

CUSTOMER DETAILS
--------------------------------
Name         : ${booking.name}
Email        : ${booking.email}
Phone        : ${booking.phone}
Notes        : ${booking.notes || "-"}

================================
Thank you for booking with HAiro.
Find Your Style. Book Your Time.

This is a demo booking confirmation.
    `.trim();

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `HAiro-${booking.bookingCode}.txt`;
    link.click();

    URL.revokeObjectURL(url);
  });
}
