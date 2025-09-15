import db from './db.js';
import { scanBarcode } from './scanner.js';

const bookingForm = document.getElementById('new-booking-form');
const scanQrBtn = document.getElementById('scan-booking-qr-btn');
const todayBookingsList = document.getElementById('today-bookings-list');
const bookingPatientIdInput = document.getElementById('booking-patient-id');

// Function to render today's bookings
async function renderTodayBookings() {
    const today = new Date().toISOString().slice(0, 10);
    const bookings = await db.bookings.where('date').equals(today).toArray();
    todayBookingsList.innerHTML = '';
    
    for (const booking of bookings) {
        const patient = await db.patients.get(booking.patientId);
        const bookingCard = document.createElement('div');
        bookingCard.className = 'card';
        bookingCard.innerHTML = `
            <h3>${patient ? patient.name : 'Unknown Patient'}</h3>
            <p>Date: ${booking.date}</p>
            <p>Status: ${booking.status}</p>
        `;
        todayBookingsList.appendChild(bookingCard);
    }
}

// Handle new booking form submission
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const patientId = bookingPatientIdInput.value;
    const date = document.getElementById('appointment-date').value;
    const reason = document.getElementById('reason').value;

    const patient = await db.patients.where('uniqueId').equals(patientId).first();
    if (!patient) {
        alert('Patient not found. Please create a patient record first.');
        return;
    }

    try {
        await db.bookings.add({
            patientId: patient.id,
            date,
            reason,
            status: 'Booked'
        });
        alert('Booking saved successfully!');
        bookingForm.reset();
        renderTodayBookings();
    } catch (error) {
        console.error('Failed to save booking:', error);
        alert('Failed to save booking.');
    }
});

// Barcode scan for patient ID
scanQrBtn.addEventListener('click', async () => {
    const qrContainer = document.getElementById('booking-scanner-container');
    qrContainer.style.display = 'block';
    const patientId = await scanBarcode('booking-scanner-video', 'booking-scanner-canvas');
    if (patientId) {
        bookingPatientIdInput.value = patientId;
        qrContainer.style.display = 'none';
    }
});

renderTodayBookings();
