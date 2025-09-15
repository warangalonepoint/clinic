import db from './db.js';
import { scanBarcode } from './barcode.js'; // Import the scanning function

const stockList = document.getElementById('stock-list');
const expiryAlertsList = document.getElementById('expiry-alerts-list');
const manageStockForm = document.getElementById('manage-stock-form');
const scanInventoryQrBtn = document.getElementById('scan-inventory-qr-btn');
const inventoryScannerContainer = document.getElementById('inventory-scanner-container');
const itemDetailsDiv = document.getElementById('item-details');
const itemNameSpan = document.getElementById('item-name');
const currentStockQtySpan = document.getElementById('current-stock-qty');
const itemMrpSpan = document.getElementById('item-mrp');
const addStockBtn = document.getElementById('add-stock-btn');
const deductStockBtn = document.getElementById('deduct-stock-btn');

let currentItemId = null;

// Function to handle the barcode scan
scanInventoryQrBtn.addEventListener('click', async () => {
    inventoryScannerContainer.style.display = 'block';

    try {
        const barcodeValue = await scanBarcode('inventory-reader'); // The ID of the container
        inventoryScannerContainer.style.display = 'none';

        const item = await db.pharmacyItems.where({ hsn: barcodeValue }).first(); // Assuming HSN is the barcode
        if (item) {
            currentItemId = item.id;
            itemNameSpan.textContent = item.itemName;
            itemMrpSpan.textContent = item.mrp;
            await updateItemStock(currentItemId);
            itemDetailsDiv.style.display = 'block';
        } else {
            alert('Item not found in database.');
            itemDetailsDiv.style.display = 'none';
        }
    } catch (error) {
        console.error("Scanning failed:", error);
        alert('Failed to start the scanner.');
        inventoryScannerContainer.style.display = 'none';
    }
});

// Function to update item stock display
async function updateItemStock(itemId) {
    const batches = await db.stockBatches.where({ itemId }).toArray();
    const totalStock = batches.reduce((sum, batch) => sum + batch.quantity, 0);
    currentStockQtySpan.textContent = totalStock;
}

// Event listener for adding stock
addStockBtn.addEventListener('click', async () => {
    const quantity = prompt("Enter quantity to add:");
    if (quantity && !isNaN(quantity)) {
        // A real system would require batch and expiry info. This is a simplified demo.
        const newBatch = {
            itemId: currentItemId,
            batch: `B-${Date.now()}`,
            expiry: '2030-01-01', // Placeholder
            quantity: parseInt(quantity, 10)
        };
        await db.stockBatches.add(newBatch);
        alert(`${quantity} units added.`);
        updateItemStock(currentItemId);
        renderCurrentStock();
    }
});

// Event listener for deducting stock
deductStockBtn.addEventListener('click', async () => {
    const quantity = prompt("Enter quantity to deduct:");
    if (quantity && !isNaN(quantity)) {
        const currentStock = parseInt(currentStockQtySpan.textContent, 10);
        const qtyToDeduct = parseInt(quantity, 10);
        if (qtyToDeduct > currentStock) {
            alert('Not enough stock to deduct.');
            return;
        }

        // A real system would deduct from batches with the earliest expiry.
        // This is a simplified deduction from the total.
        const firstBatch = await db.stockBatches.where({ itemId: currentItemId }).first();
        if (firstBatch) {
            firstBatch.quantity -= qtyToDeduct;
            if (firstBatch.quantity <= 0) {
                await db.stockBatches.delete(firstBatch.id);
            } else {
                await db.stockBatches.put(firstBatch);
            }
            alert(`${quantity} units deducted.`);
            updateItemStock(currentItemId);
            renderCurrentStock();
        }
    }
});


// Function to render current stock (remains the same as before)
async function renderCurrentStock() {
    const items = await db.pharmacyItems.toArray();
    stockList.innerHTML = '<table><thead><tr><th>Item</th><th>Batch</th><th>Expiry</th><th>Quantity</th></tr></thead><tbody></tbody></table>';
    const tbody = stockList.querySelector('tbody');

    for (const item of items) {
        const batches = await db.stockBatches.where({ itemId: item.id }).toArray();
        batches.forEach(batch => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.itemName}</td>
                <td>${batch.batch}</td>
                <td>${batch.expiry}</td>
                <td>${batch.quantity}</td>
            `;
            tbody.appendChild(row);
        });
    }
}

// Function to render near-expiry alerts (remains the same)
async function renderExpiryAlerts() {
    const today = new Date();
    const expiryThreshold = new Date();
    expiryThreshold.setMonth(today.getMonth() + 3);

    const batches = await db.stockBatches
        .where('expiry').below(expiryThreshold.toISOString().slice(0, 10))
        .toArray();

    if (batches.length === 0) {
        expiryAlertsList.innerHTML = '<p>No items nearing expiry.</p>';
        return;
    }

    expiryAlertsList.innerHTML = '<ul></ul>';
    const ul = expiryAlertsList.querySelector('ul');
    for (const batch of batches) {
        const item = await db.pharmacyItems.get(batch.itemId);
        const li = document.createElement('li');
        li.textContent = `${item.itemName} (Batch: ${batch.batch}) expires on ${batch.expiry}`;
        ul.appendChild(li);
    }
}

window.addEventListener('load', () => {
    renderCurrentStock();
    renderExpiryAlerts();
});