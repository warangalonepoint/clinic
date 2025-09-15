import db from './db.js';

// Assume an API endpoint for synchronization
const API_ENDPOINT = 'https://your-api.com/sync';

export async function syncData() {
    console.log('Starting data synchronization...');

    const unsyncedPatients = await db.patients.where('synced').equals(0).toArray();
    const unsyncedBookings = await db.bookings.where('synced').equals(0).toArray();
    const unsyncedInvoices = await db.invoices.where('synced').equals(0).toArray();
    const unsyncedStockBatches = await db.stockBatches.where('synced').equals(0).toArray();
    const unsyncedStaff = await db.staff.where('synced').equals(0).toArray();
    const unsyncedAttendance = await db.attendance.where('synced').equals(0).toArray();

    const payload = {
        patients: unsyncedPatients,
        bookings: unsyncedBookings,
        invoices: unsyncedInvoices,
        stockBatches: unsyncedStockBatches,
        staff: unsyncedStaff,
        attendance: unsyncedAttendance
    };

    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            console.log('Synchronization successful.');
            // Mark all sent items as synced
            await db.patients.where('synced').equals(0).modify({ synced: 1 });
            await db.bookings.where('synced').equals(0).modify({ synced: 1 });
            await db.invoices.where('synced').equals(0).modify({ synced: 1 });
            await db.stockBatches.where('synced').equals(0).modify({ synced: 1 });
            await db.staff.where('synced').equals(0).modify({ synced: 1 });
            await db.attendance.where('synced').equals(0).modify({ synced: 1 });
        } else {
            console.error('Synchronization failed:', response.statusText);
        }
    } catch (error) {
        console.error('Network or API error during synchronization:', error);
    }
}