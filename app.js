const originalDataset = [
    { id: 1001, customer: "John Doe", product: "Laptop", price: 1200.0, qty: 1, revenue: 1200.0, date: "2026-07-01", state: "NY" },
    { id: 1002, customer: "Jane Smith", product: "Smartphone", price: 800.0, qty: 2, revenue: 1600.0, date: "2026-07-02", state: "CA" },
    { id: 1003, customer: "Bob Johnson", product: "Headphones", price: 400.0, qty: 3, revenue: 1200.0, date: "2026-07-03", state: "CA" }, 
    { id: 1004, customer: "Alice Brown", product: "Tablet", price: 400.0, qty: 1, revenue: 400.0, date: "2026-07-04", state: "NY" },
    { id: 1005, customer: "John Doe", product: "Laptop", price: 1200.0, qty: 1, revenue: 1200.0, date: "2026-07-01", state: "NY" }, 
    { id: 1006, customer: "Charlie Green", product: "Smartwatch", price: 250.0, qty: 1, revenue: 250.0, date: "2026-07-06", state: "TX" },
    { id: 1007, customer: "Emily White", product: "Charging Cable", price: 25.0, qty: 5, revenue: 125.0, date: "2026-07-07", state: "TX" },
    { id: 1008, customer: "Frank Black", product: "Laptop", price: 1200.0, qty: 1, revenue: 1200.0, date: "2026-07-08", state: "NY" }, 
    { id: 1009, customer: "Grace Lee", product: "Headphones", price: 150.0, qty: 2, revenue: 300.0, date: "2026-07-09", state: "CA" },
    { id: 1010, customer: "Henry Adams", product: "Tablet", price: 400.0, qty: 1, revenue: 400.0, date: "2026-07-10", state: "NY" }
];

let filteredDataset = [...originalDataset];
let chartInstances = {};

window.addEventListener('DOMContentLoaded', () => {
    initCharts();
    updateDashboard();
});

function applyFilters() {
    const productVal = document.getElementById("productFilter").value;
    const stateVal = document.getElementById("stateFilter").value;

    filteredDataset = originalDataset.filter(row => {
        const matchesProduct = (productVal === "All" || row.product === productVal);
        const matchesState = (stateVal === "All" || row.state === stateVal);
        return matchesProduct && matchesState;
    });

    updateDashboard();
}

function resetFilters() {
    document.getElementById("productFilter").value = "All";
    document.getElementById("stateFilter").value = "All";
    filteredDataset = [...originalDataset];
    updateDashboard();
}

function exportData() {
    let csvContent = "data:text/csv;charset=utf-8,Order_ID,Customer_Name,Product,Price,Quantity,Revenue,Order_Date,Customer_State\n";
    filteredDataset.forEach(row => {
        csvContent += `${row.id},"${row.customer}","${row.product}",${row.price},${row.qty},${row.revenue},"${row.date}","${row.state}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `filtered_sales_data_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

def = updateDashboard;
function updateDashboard() {
    updateTable();
    updateKPIs();
    updateCharts();
}

function updateTable() {
    const tbody = document.getElementById("dataset-body");
    tbody.innerHTML = "";
    
    if (filteredDataset.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No records match the active filter criteria.</td></tr>`;
        return;
    }

    filteredDataset.forEach(row => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>#${row.id}</strong></td>
            <td>${row.customer}</td>
            <td><span class="badge badge-product">${row.product}</span></td>
            <td>$${row.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
            <td>${row.qty}</td>
            <td><strong>$${row.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></td>
            <td>${row.date}</td>
            <td><span class="badge badge-state">${row.state}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function updateKPIs() {
    if (filteredDataset.length === 0) {
        document.getElementById("kpi-revenue").innerText = "$0.00";
        document.getElementById("kpi-units").innerText = "0";
        document.getElementById("kpi-aov").innerText = "$0.00";
        document.getElementById("kpi-best-prod").innerText = "N/A";
        
        document.getElementById("stats-min").innerText = "$0.00";
        document.getElementById("stats-max").innerText = "$0.00";
        document.getElementById("stats-std").innerText = "$0.00";
        return;
    }

    const totalRevenue = filteredDataset.reduce((sum, r) => sum + r.revenue, 0);
    const totalUnits = filteredDataset.reduce((sum, r) => sum + r.qty, 0);
    const aov = totalRevenue / filteredDataset.length;

    document.getElementById("kpi-revenue").innerText = "$" + totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    document.getElementById("kpi-units").innerText = totalUnits.toLocaleString();
    document.getElementById("kpi-aov").innerText = "$" + aov.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});

    const prodRevenues = {};
    filteredDataset.forEach(row => {
        prodRevenues[row.product] = (prodRevenues[row.product] || 0) + row.revenue;
    });
    let bestProduct = "";
    let maxProdRev = -1;
    for (let prod in prodRevenues) {
        if (prodRevenues[prod] > maxProdRev) {
            maxProdRev = prodRevenues[prod];
            bestProduct = prod;
        }
    }
    document.getElementById("kpi-best-prod").innerText = bestProduct || "N/A";
    document.getElementById("kpi-best-prod-footer").innerText = maxProdRev > 0 ? `$${maxProdRev.toLocaleString()} Total` : "By sales revenue";

    const revenues = filteredDataset.map(row => row.revenue);
    const minRev = Math.min(...revenues);
    const maxRev = Math.max(...revenues);
    
    const meanRev = totalRevenue / filteredDataset.length;
    const variance = revenues.reduce((sum, r) => sum + Math.pow(r - meanRev, 2), 0) / filteredDataset.length;
    const stdDev = Math.sqrt(variance);

    document.getElementById("stats-min").innerText = "$" + minRev.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    document.getElementById("stats-max").innerText = "$" + maxRev.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    document.getElementById("stats-std").innerText = "$" + stdDev.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

function initCharts() {
    const trendCtx = document.getElementById('salesTrendChart').getContext('2d');
    const trendGradient = trendCtx.createLinearGradient(0, 0, 0, 300);
    trendGradient.addColorStop(0, 'rgba(99, 102, 241, 0.45)');
    trendGradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    chartInstances.trend = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: ['Jul 01', 'Jul 02', 'Jul 03', 'Jul 04', 'Jul 05', 'Jul 06', 'Jul 07', 'Jul 08', 'Jul 09', 'Jul 10'],
            datasets: [{
                label: 'Daily Revenue ($)',
                data: [],
                borderColor: '#6366f1',
                borderWidth: 3,
                fill: true,
                backgroundColor: trendGradient,
                tension: 0.3,
                pointBackgroundColor: '#818cf8',
                pointBorderColor: '#080b11',
                pointHoverRadius: 7,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: { color: '#94a3b8', callback: val => '$' + val }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });

    const stateCtx = document.getElementById('stateShareChart').getContext('2d');
    chartInstances.state = new Chart(stateCtx, {
        type: 'doughnut',
        data: {
            labels: ['NY', 'CA', 'TX'],
            datasets: [{
                data: [],
                backgroundColor: ['#6366f1', '#d946ef', '#10b981'],
                borderWidth: 2,
                borderColor: '#080b11'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8', boxWidth: 12, font: { family: 'Inter', size: 11 } }
                }
            },
            cutout: '72%'
        }
    });

    const prodCtx = document.getElementById('productPerformanceChart').getContext('2d');
    chartInstances.product = new Chart(prodCtx, {
        type: 'bar',
        data: {
            labels: ['Laptop', 'Smartphone', 'Headphones', 'Tablet', 'Smartwatch', 'Charging Cable'],
            datasets: [
                {
                    label: 'Revenue ($)',
                    data: [],
                    backgroundColor: 'rgba(217, 70, 239, 0.75)',
                    borderColor: '#d946ef',
                    borderWidth: 1,
                    yAxisID: 'y',
                    borderRadius: 6
                },
                {
                    label: 'Units Sold',
                    data: [],
                    type: 'line',
                    borderColor: '#10b981',
                    borderWidth: 3,
                    pointBackgroundColor: '#10b981',
                    fill: false,
                    yAxisID: 'y1',
                    tension: 0.1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#94a3b8', font: { family: 'Inter' } }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: { color: '#94a3b8', callback: val => '$' + val }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { drawOnChartArea: false }, 
                    ticks: { color: '#94a3b8', stepSize: 1 }
                },
                x: {
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });

    const histCtx = document.getElementById('revenueDistributionChart').getContext('2d');
    chartInstances.histogram = new Chart(histCtx, {
        type: 'bar',
        data: {
            labels: ['$0 - $300', '$301 - $600', '$601 - $900', '$901 - $1200', '$1201 - $1500', '$1501+'],
            datasets: [{
                label: 'Number of Orders',
                data: [],
                backgroundColor: 'rgba(99, 102, 241, 0.7)',
                borderColor: '#6366f1',
                borderWidth: 1.5,
                borderRadius: 6,
                barPercentage: 0.95,
                categoryPercentage: 0.95
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: { color: '#94a3b8', stepSize: 1 }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });

    const scatterCtx = document.getElementById('priceQuantityChart').getContext('2d');
    chartInstances.scatter = new Chart(scatterCtx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Individual Orders',
                data: [],
                backgroundColor: '#f59e0b',
                borderColor: '#080b11',
                borderWidth: 1,
                pointRadius: 10,
                pointHoverRadius: 13
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: context => {
                            const pt = context.raw;
                            return `${pt.name} (${pt.product}): Price $${pt.x}, Qty ${pt.y}, Revenue $${pt.revenue}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Unit Price ($)', color: '#94a3b8', font: { weight: 500 } },
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: { color: '#94a3b8' }
                },
                y: {
                    title: { display: true, text: 'Quantity Ordered', color: '#94a3b8', font: { weight: 500 } },
                    grid: { color: 'rgba(255, 255, 255, 0.04)' },
                    ticks: { color: '#94a3b8', stepSize: 1 }
                }
            }
        }
    });
}

function updateCharts() {
    const dates = ['2026-07-01', '2026-07-02', '2026-07-03', '2026-07-04', '2026-07-05', '2026-07-06', '2026-07-07', '2026-07-08', '2026-07-09', '2026-07-10'];
    const trendData = dates.map(dt => {
        return filteredDataset.filter(r => r.date === dt).reduce((sum, r) => sum + r.revenue, 0);
    });
    chartInstances.trend.data.datasets[0].data = trendData;
    chartInstances.trend.update();

    const states = ['NY', 'CA', 'TX'];
    const stateData = states.map(st => {
        return filteredDataset.filter(r => r.state === st).reduce((sum, r) => sum + r.revenue, 0);
    });
    chartInstances.state.data.datasets[0].data = stateData;
    chartInstances.state.update();

    const products = ['Laptop', 'Smartphone', 'Headphones', 'Tablet', 'Smartwatch', 'Charging Cable'];
    const prodRevenues = products.map(prod => {
        return filteredDataset.filter(r => r.product === prod).reduce((sum, r) => sum + r.revenue, 0);
    });
    const prodQuantities = products.map(prod => {
        return filteredDataset.filter(r => r.product === prod).reduce((sum, r) => sum + r.qty, 0);
    });
    chartInstances.product.data.datasets[0].data = prodRevenues;
    chartInstances.product.data.datasets[1].data = prodQuantities;
    chartInstances.product.update();

    let bins = [0, 0, 0, 0, 0, 0];
    filteredDataset.forEach(row => {
        const rev = row.revenue;
        if (rev <= 300) bins[0]++;
        else if (rev <= 600) bins[1]++;
        else if (rev <= 900) bins[2]++;
        else if (rev <= 1200) bins[3]++;
        else if (rev <= 1500) bins[4]++;
        else bins[5]++;
    });
    chartInstances.histogram.data.datasets[0].data = bins;
    chartInstances.histogram.update();

    const scatterPoints = filteredDataset.map(row => ({
        x: row.price,
        y: row.qty,
        revenue: row.revenue,
        name: row.customer,
        product: row.product
    }));
    chartInstances.scatter.data.datasets[0].data = scatterPoints;

    chartInstances.scatter.data.datasets[0].pointRadius = scatterPoints.map(pt => {
        return Math.max(6, Math.min(18, Math.sqrt(pt.revenue) * 0.4));
    });
    chartInstances.scatter.update();
}
