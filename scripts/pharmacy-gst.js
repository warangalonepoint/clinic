import db from './db.js';

const exportGstr1Btn = document.getElementById('export-gstr1-btn');
const exportGstr2Btn = document.getElementById('export-gstr2-btn');

// Helper function to convert data to CSV and trigger download
function exportToCsv(filename, data) {
    const csvContent = "data:text/csv;charset=utf-8," + data.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// GSTR-1 (Sales)
exportGstr1Btn.addEventListener('click', async () => {
    const invoices = await db.invoices.toArray();
    const headers = ['InvoiceNumber', 'Date', 'PatientID', 'TotalAmount'];
    const data = invoices.map(inv => [inv.invoiceNumber, inv.date, inv.patientId, inv.totalAmount]);
    exportToCsv('GSTR-1.csv', [headers, ...data]);
    alert('GSTR-1 report exported successfully!');
});

// GSTR-2 (Purchases - placeholder)
exportGstr2Btn.addEventListener('click', () => {
    alert('GSTR-2 report export functionality is a placeholder. No purchase data available.');
});