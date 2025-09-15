import Dexie from 'https://cdn.jsdelivr.net/npm/dexie@3.2.3/dist/dexie.mjs';

const db = new Dexie('CharanClinicDB');

db.version(1).stores({
  patients: '++id, uniqueId, name, phone, dob, address, barcode',
  pins: 'pin, role',
  bookings: '++id, patientId, date, reason, status',
  appointments: '++id, patientId, date, status',
  pharmacyItems: '++id, itemName, hsn, stock, mrp, purchasePrice, gst',
  stockBatches: '++id, itemId, batch, expiry, quantity',
  invoices: '++id, invoiceNumber, patientId, date, totalAmount, json',
  invoiceItems: '++id, invoiceId, itemId, quantity, rate',
  labInvoices: '++id, patientId, date, totalAmount, notes',
  staff: '++id, name, role, phone',
  attendance: '++id, staffId, date, type',
  patientNotes: '++id, patientId, date, textNote, handwriting'
});

export default db;