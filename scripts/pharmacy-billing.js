import db from './db.js';
import { scanBarcode } from './scanner.js';
import { jsPDF } from 'jspdf';

const newInvoiceForm = document.getElementById('new-invoice-form');
const itemsContainer = document.getElementById('items-container');
const addItemBtn = document.getElementById('add-item-btn');
const invoiceTotalSpan = document.getElementById('invoice-total');
const recentSalesList = document.getElementById('recent-sales-list');
const scanQrBtn = document.getElementById('scan-qr-btn');
const invoicePatientId = document.getElementById('invoice-patient-id');

let invoiceItems = [];

// Function to calculate and update total
function updateInvoiceTotal() {
    const total = invoiceItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    invoiceTotalSpan.textContent = total.toFixed(2);
}

// Function to add a new item row to the form
function addItemRow() {
    const itemRow = document.createElement('div');
    itemRow.className = 'item-row';
    itemRow.innerHTML = `
        <select class="item-select"></select>
        <input type="number" class="quantity-input" placeholder="Quantity" value="1" min="1">
        <input type="number" class="rate-input" placeholder="Rate" step="0.01" readonly>
        <button type="button" class="remove-item-btn">X</button>
    `;
    itemsContainer.appendChild(itemRow);

    const itemSelect = itemRow.querySelector('.item-select');
    const quantityInput = itemRow.querySelector('.quantity-input');
    const rateInput = itemRow.querySelector('.rate-input');
    const removeItemBtn = itemRow.querySelector('.remove-item-btn');

    db.pharmacyItems.toArray().then(items => {
        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = item.itemName;
            itemSelect.appendChild(option);
        });
        // Set initial rate based on first item
        const firstItem = items.find(i => i.id == itemSelect.value);
        if (firstItem) {
            rateInput.value = firstItem.mrp;
            invoiceItems.push({ id: firstItem.id, quantity: 1, rate: firstItem.mrp });
            updateInvoiceTotal();
        }
    });

    itemSelect.addEventListener('change', (e) => {
        const selectedItem = items.find(i => i.id == e.target.value);
        if (selectedItem) {
            rateInput.value = selectedItem.mrp;
            const index = invoiceItems.findIndex(item => item.id == selectedItem.id);
            if (index > -1) {
                invoiceItems[index].rate = selectedItem.mrp;
            } else {
                invoiceItems.push({ id: selectedItem.id, quantity: 1, rate: selectedItem.mrp });
            }
            updateInvoiceTotal();
        }
    });

    quantityInput.addEventListener('input', () => {
        const itemId = itemSelect.value;
        const quantity = parseInt(quantityInput.value, 10);
        const item = invoiceItems.find(i => i.id == itemId);
        if (item) {
            item.quantity = quantity;
        }
        updateInvoiceTotal();
    });

    removeItemBtn.addEventListener('click', () => {
        const itemId = itemSelect.value;
        invoiceItems = invoiceItems.filter(item => item.id != itemId);
        itemRow.remove();
        updateInvoiceTotal();
    });
}

// Handle invoice form submission
newInvoiceForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const patientId = invoicePatientId.value;
    const patient = await db.patients.where({ uniqueId: patientId }).first();
    if (!patient) {
        alert('Patient not found. Please check the Patient ID.');
        return;
    }

    const totalAmount = parseFloat(invoiceTotalSpan.textContent);
    const invoiceNumber = `INV-${Date.now()}`;
    const invoiceDate = new Date().toISOString().slice(0, 10);

    const invoiceId = await db.invoices.add({
        invoiceNumber,
        patientId: patient.id,
        date: invoiceDate,
        totalAmount,
        json: JSON.stringify(invoiceItems)
    });

    for (const item of invoiceItems) {
        await db.invoiceItems.add({
            invoiceId,
            itemId: item.id,
            quantity: item.quantity,
            rate: item.rate
        });
        // Deduct from stock (simplified)
        // A more complex system would handle batches and expiry
        const stockItem = await db.pharmacyItems.get(item.id);
        if (stockItem) {
            // Need a proper stock management system here.
            // For now, assume stock is infinite or managed elsewhere.
        }
    }
    
    // Generate PDF invoice
    generatePdfInvoice(invoiceNumber, patient, invoiceItems, totalAmount);

    alert(`Invoice #${invoiceNumber} created successfully!`);
    newInvoiceForm.reset();
    invoiceItems = [];
    itemsContainer.innerHTML = '';
    updateInvoiceTotal();
    renderRecentSales();
});

// Barcode scanner for patient ID
scanQrBtn.addEventListener('click', async () => {
    // This assumes a separate scanner modal or component
    const qrValue = await scanBarcode('scanner-video', 'scanner-canvas');
    if (qrValue) {
        invoicePatientId.value = qrValue;
        alert(`Patient ID scanned: ${qrValue}`);
    } else {
        alert('Could not scan QR code.');
    }
});

// Function to generate and download a simple PDF invoice
function generatePdfInvoice(invoiceNumber, patient, items, total) {
    const doc = new jsPDF();
    doc.text(`Dr. Charan Child Clinic`, 10, 10);
    doc.text(`Invoice Number: ${invoiceNumber}`, 10, 20);
    doc.text(`Patient: ${patient.name}`, 10, 30);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 10, 40);
    
    let y = 50;
    items.forEach((item, index) => {
        const itemText = `Item: ${item.itemName}, Qty: ${item.quantity}, Rate: ₹${item.rate.toFixed(2)}, Total: ₹${(item.quantity * item.rate).toFixed(2)}`;
        doc.text(itemText, 10, y + (index * 10));
    });

    doc.text(`Total Amount: ₹${total.toFixed(2)}`, 10, y + (items.length * 10) + 10);
    doc.save(`Invoice_${invoiceNumber}.pdf`);
}

// Render recent sales on load
async function renderRecentSales() {
    const sales = await db.invoices.reverse().limit(10).toArray();
    recentSalesList.innerHTML = sales.map(s => `
        <div class="card" style="margin-bottom: 0.5rem;">
            <p><strong>Invoice #${s.invoiceNumber}</strong></p>
            <p>Total: ₹${s.totalAmount.toFixed(2)}</p>
            <p>Date: ${s.date}</p>
        </div>
    `).join('');
}

addItemBtn.addEventListener('click', addItemRow);
window.addEventListener('load', () => {
    addItemRow();
    renderRecentSales();
});