import db from './db.js';
import { scanBarcode } from './scanner.js';

const newLabInvoiceForm = document.getElementById('new-lab-invoice-form');
const labInvoicesList = document.getElementById('lab-invoices-list');
const scanLabQrBtn = document.getElementById('scan-lab-qr-btn');
const labPatientIdInput = document.getElementById('lab-patient-id');

// Function to render recent lab invoices
async function renderLabInvoices() {
    const invoices = await db.labInvoices.reverse().limit(10).toArray();
    
    if (invoices.length === 0) {
        labInvoicesList.innerHTML = '<p>No lab invoices found.</p>';
        return;
    }

    labInvoicesList.innerHTML = '';
    for (const invoice of invoices) {
        const patient = await db.patients.get(invoice.patientId);
        const invoiceCard = document.createElement('div');
        invoiceCard.className = 'card';
        invoiceCard.innerHTML = `
            <h3>Invoice #${invoice.id}</h3>
            <p><strong>Patient:</strong> ${patient ? patient.name : 'Unknown'}</p>
            <p><strong>Date:</strong> ${invoice.date}</p>
            <p><strong>Total:</strong> ₹${invoice.totalAmount.toFixed(2)}</p>
        `;
        labInvoicesList.appendChild(invoiceCard);
    }
}

// Handle new lab invoice form submission
newLabInvoiceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const patientId = labPatientIdInput.value;
    const services = document.getElementById('lab-services').value;
    const totalAmount = parseFloat(document.getElementById('lab-total').value);

    const patient = await db.patients.where({ uniqueId: patientId }).first();
    if (!patient) {
        alert('Patient not found. Please check the Patient ID.');
        return;
    }
    
    const invoiceDate = new Date().toISOString().slice(0, 10);

    await db.labInvoices.add({
        patientId: patient.id,
        date: invoiceDate,
        totalAmount: totalAmount,
        notes: services
    });

    alert('Lab invoice generated successfully!');
    newLabInvoiceForm.reset();
    renderLabInvoices();
});

// Barcode scanner for patient ID
scanLabQrBtn.addEventListener('click', async () => {
    // Re-use logic from scanner.js
    const qrValue = await scanBarcode('lab-scanner-video', 'lab-scanner-canvas'); // Assuming HTML elements exist
    if (qrValue) {
        labPatientIdInput.value = qrValue;
        alert(`Patient ID scanned: ${qrValue}`);
    } else {
        alert('Could not scan QR code.');
    }
});

// Initial render on page load
window.addEventListener('load', renderLabInvoices);