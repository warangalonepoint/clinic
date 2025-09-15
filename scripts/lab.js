import db from './db.js';
import { scanBarcode } from './scanner.js';

const labInvoiceForm = document.getElementById('new-lab-invoice-form');
const labInvoicesList = document.getElementById('lab-invoices-list');
const scanLabQrBtn = document.getElementById('scan-lab-qr-btn');
const labPatientIdInput = document.getElementById('lab-patient-id');

// Function to render recent lab invoices
async function renderLabInvoices() {
    const invoices = await db.labInvoices.reverse().limit(10).toArray();
    labInvoicesList.innerHTML = '';

    for (const invoice of invoices) {
        const patient = await db.patients.get(invoice.patientId);
        const invoiceCard = document.createElement('div');
        invoiceCard.className = 'card';
        invoiceCard.innerHTML = `
            <h4>Invoice #${invoice.id} - ${patient ? patient.name : 'Unknown'}</h4>
            <p>Date: ${invoice.date}</p>
            <p>Total: ₹${invoice.totalAmount}</p>
        `;
        labInvoicesList.appendChild(invoiceCard);
    }
}

// Handle new lab invoice form submission
labInvoiceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const patientId = labPatientIdInput.value;
    const services = document.getElementById('lab-services').value;
    const totalAmount = parseFloat(document.getElementById('lab-total').value);

    const patient = await db.patients.where('uniqueId').equals(patientId).first();
    if (!patient) {
        alert('Patient not found.');
        return;
    }

    try {
        await db.labInvoices.add({
            patientId: patient.id,
            date: new Date().toISOString().slice(0, 10),
            services,
            totalAmount
        });
        alert('Lab invoice generated successfully!');
        labInvoiceForm.reset();
        renderLabInvoices();
    } catch (error) {
        console.error('Failed to save lab invoice:', error);
        alert('Failed to save lab invoice.');
    }
});

// Barcode scan for patient ID
scanLabQrBtn.addEventListener('click', async () => {
    const patientId = await scanBarcode('lab-scanner-video', 'lab-scanner-canvas');
    if (patientId) {
        labPatientIdInput.value = patientId;
    }
});

renderLabInvoices();
