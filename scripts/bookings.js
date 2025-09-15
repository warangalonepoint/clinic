import db from './db.js';
import { scanBarcode } from './scanner.js';

const todayBookingsList = document.getElementById('today-bookings-list');
const newBookingForm = document.getElementById('new-booking-form');
const scanBookingQrBtn = document.getElementById('scan-booking-qr-btn');
const bookingPatientIdInput = document.getElementById('booking-patient-id');
const bookingScannerContainer = document.getElementById('booking-scanner-container');

// Function to render today's bookings
async function renderTodaysBookings() {
    const today = new Date().toISOString().slice(0, 10);
    const bookings = await db.bookings.where({ date: today }).toArray();
    
    if (bookings.length === 0) {
        todayBookingsList.innerHTML = '<p>No bookings for today.</p>';
        return;
    }

    todayBookingsList.innerHTML = '';
    for (const booking of bookings) {
        const patient = await db.patients.get(booking.patientId);
        const bookingCard = document.createElement('div');
        bookingCard.className = 'card';
        bookingCard.innerHTML = `
            <h3>${patient ? patient.name : 'Unknown Patient'}</h3>
            <p><strong>Time:</strong> ${booking.date.split('T')[1].slice(0, 5)}</p>
            <p><strong>Status:</strong> ${booking.status}</p>
        `;
        todayBookingsList.appendChild(bookingCard);
    }
}

// Handle new booking form submission
newBookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const patientId = bookingPatientIdInput.value;
    const appointmentDate = document.getElementById('appointment-date').value;
    const reason = document.getElementById('reason').value;

    const patient = await db.patients.where({ uniqueId: patientId }).first();
    if (!patient) {
        alert('Patient not found. Please check the Patient ID.');
        return;
    }

    await db.bookings.add({
        patientId: patient.id,
        date: appointmentDate,
        reason: reason,
        status: 'Booked'
    });

    alert('Booking saved successfully!');
    newBookingForm.reset();
    renderTodaysBookings();
});

// Barcode scanner for patient ID
scanBookingQrBtn.addEventListener('click', async () => {
    bookingScannerContainer.style.display = 'block';
    const qrValue = await scanBarcode('booking-scanner-video', 'booking-scanner-canvas');
    if (qrValue) {
        bookingPatientIdInput.value = qrValue;
        bookingScannerContainer.style.display = 'none';
        alert(`Patient ID scanned: ${qrValue}`);
    } else {
        alert('Could not scan QR code. Please try again.');
    }
});

// Initial render on page load
window.addEventListener('load', renderTodaysBookings);