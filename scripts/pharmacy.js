import db from './db.js';

// Function to check for near-expiry items and display a notification
async function checkNearExpiry() {
    const today = new Date();
    const expiryThreshold = new Date();
    expiryThreshold.setMonth(today.getMonth() + 3); // 3 months from now

    const batches = await db.stockBatches
        .where('expiry').below(expiryThreshold.toISOString().slice(0, 10))
        .toArray();
    
    if (batches.length > 0) {
        let alertMessage = `Alert: ${batches.length} item batches are nearing expiry!\n\n`;
        batches.forEach(batch => {
            alertMessage += `- Item ID: ${batch.itemId}, Batch: ${batch.batch}, Expires: ${batch.expiry}\n`;
        });
        console.warn(alertMessage); // Log to console for now, could be a UI alert
    }
}

// Initial check on page load
window.addEventListener('load', checkNearExpiry);

// The primary pharmacy.js page doesn't do much beyond navigation,
// as the sub-pages handle the heavy lifting.
// We can use this file for global pharmacy-related logic if needed.
console.log('Pharmacy dashboard script loaded.');