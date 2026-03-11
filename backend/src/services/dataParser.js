const fs = require('fs');
const path = require('path');
const csvParser = require('csv-parser');
const XLSX = require('xlsx');
const logger = require('../config/logger');

/**
 * Parse an uploaded file (.csv or .xlsx) and extract sales insights.
 * @param {string} filePath – absolute path to uploaded file
 * @returns {Promise<object>} structured insights JSON
 */
async function parseDataset(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  let rows;
  if (ext === '.csv') {
    rows = await parseCsv(filePath);
  } else if (ext === '.xlsx' || ext === '.xls') {
    rows = parseXlsx(filePath);
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  logger.info(`Parsed ${rows.length} rows from ${path.basename(filePath)}`);

  const insights = extractInsights(rows);
  return insights;
}

// ── CSV parser ──────────────────────────────────────────────
function parseCsv(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('data', (row) => results.push(row))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

// ── XLSX parser ─────────────────────────────────────────────
function parseXlsx(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(sheet);
}

// ── Insight extraction ──────────────────────────────────────
function extractInsights(rows) {
  if (!rows || rows.length === 0) {
    return {
      total_rows: 0,
      total_revenue: 0,
      average_deal_size: 0,
      top_product: 'N/A',
      top_region: 'N/A',
      columns: [],
      status_breakdown: {},
    };
  }

  const totalRows = rows.length;

  // Detect a revenue-like column
  const revenueKey = detectColumn(rows[0], [
    'Revenue',
    'revenue',
    'Total',
    'total',
    'Amount',
    'amount',
    'Sales',
    'sales',
  ]);
  const unitPriceKey = detectColumn(rows[0], [
    'Unit_Price',
    'UnitPrice',
    'unit_price',
    'Price',
    'price',
  ]);
  const productKey = detectColumn(rows[0], [
    'Product_Category',
    'Product',
    'product',
    'product_category',
    'Category',
    'category',
    'Item',
  ]);
  const regionKey = detectColumn(rows[0], [
    'Region',
    'region',
    'Territory',
    'territory',
    'Area',
  ]);
  const statusKey = detectColumn(rows[0], [
    'Status',
    'status',
    'Order_Status',
    'order_status',
  ]);
  const unitsSoldKey = detectColumn(rows[0], [
    'Units_Sold',
    'UnitsSold',
    'units_sold',
    'Quantity',
    'quantity',
    'Qty',
  ]);

  // Revenue
  let totalRevenue = 0;
  if (revenueKey) {
    totalRevenue = rows.reduce((sum, r) => sum + (parseFloat(r[revenueKey]) || 0), 0);
  }

  // Average deal size
  const averageDealSize = totalRows > 0 ? Math.round(totalRevenue / totalRows) : 0;

  // Top product by revenue
  const topProduct = topByRevenue(rows, productKey, revenueKey);

  // Top region by revenue
  const topRegion = topByRevenue(rows, regionKey, revenueKey);

  // Status breakdown
  const statusBreakdown = {};
  if (statusKey) {
    rows.forEach((r) => {
      const s = r[statusKey] || 'Unknown';
      statusBreakdown[s] = (statusBreakdown[s] || 0) + 1;
    });
  }

  // Total units sold
  let totalUnitsSold = 0;
  if (unitsSoldKey) {
    totalUnitsSold = rows.reduce((sum, r) => sum + (parseInt(r[unitsSoldKey], 10) || 0), 0);
  }

  return {
    total_rows: totalRows,
    total_revenue: totalRevenue,
    average_deal_size: averageDealSize,
    total_units_sold: totalUnitsSold,
    top_product: topProduct,
    top_region: topRegion,
    status_breakdown: statusBreakdown,
    columns: Object.keys(rows[0]),
  };
}

// ── Helpers ─────────────────────────────────────────────────
function detectColumn(sampleRow, candidates) {
  const keys = Object.keys(sampleRow);
  for (const c of candidates) {
    const found = keys.find((k) => k.toLowerCase() === c.toLowerCase());
    if (found) return found;
  }
  return null;
}

function topByRevenue(rows, groupKey, revenueKey) {
  if (!groupKey || !revenueKey) return 'N/A';
  const map = {};
  rows.forEach((r) => {
    const key = r[groupKey] || 'Unknown';
    map[key] = (map[key] || 0) + (parseFloat(r[revenueKey]) || 0);
  });
  const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
  return sorted.length > 0 ? sorted[0][0] : 'N/A';
}

module.exports = { parseDataset };
