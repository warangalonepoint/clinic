import db from './db.js';

const salesReportChart = document.getElementById('sales-report-chart');
const inventoryReportList = document.getElementById('inventory-report-list');

// Function to generate a simple sales report
async function generateSalesReport() {
    const salesData = await db.invoices.toArray();
    
    // Group sales by month (simplified)
    const monthlySales = salesData.reduce((acc, invoice) => {
        const month = invoice.date.substring(0, 7);
        acc[month] = (acc[month] || 0) + invoice.totalAmount;
        return acc;
    }, {});

    const labels = Object.keys(monthlySales);
    const data = Object.values(monthlySales);

    // Render a simple list for the report
    salesReportChart.innerHTML = '<h3>Monthly Sales</h3>';
    labels.forEach((month, index) => {
        const p = document.createElement('p');
        p.textContent = `${month}: ₹${data[index].toFixed(2)}`;
        salesReportChart.appendChild(p);
    });
}

// Function to generate a basic inventory report
async function generateInventoryReport() {
    const items = await db.pharmacyItems.toArray();
    inventoryReportList.innerHTML = '<h3>Item Stock Levels</h3>';
    
    for (const item of items) {
        const stockBatches = await db.stockBatches.where({ itemId: item.id }).toArray();
        const totalStock = stockBatches.reduce((sum, batch) => sum + batch.quantity, 0);
        const p = document.createElement('p');
        p.textContent = `${item.itemName}: ${totalStock} units`;
        inventoryReportList.appendChild(p);
    }
}

window.addEventListener('load', () => {
    generateSalesReport();
    generateInventoryReport();
});