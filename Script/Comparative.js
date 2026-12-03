const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

let dataTithes2025   = new Array(12).fill(null);
let dataOfferings2025 = new Array(12).fill(null);
let dataTithes2026   = new Array(12).fill(null);
let dataOfferings2026 = new Array(12).fill(null);

let currentYear = new Date().getFullYear() - 1;
const _CY = new Date().getFullYear();
const _PY = _CY - 1;

document.addEventListener('DOMContentLoaded', () => {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('thTithes', 'TITHES ' + _PY);   set('thOfferings', 'OFFERINGS ' + _PY);
  set('modalThTithes', 'TITHES ' + _PY); set('modalThOfferings', 'OFFERINGS ' + _PY);
});
let dataTithes = dataTithes2025;
let dataOfferings = dataOfferings2025;

const VISIBLE_MONTHS = 4;
const canvas = document.getElementById('comparativeChart');
const containerWidth = canvas.parentElement.clientWidth;
const containerHeight = canvas.parentElement.clientHeight;
const barWidth = containerWidth / VISIBLE_MONTHS;
canvas.style.width = (barWidth * months.length) + 'px';
canvas.style.minWidth = (barWidth * months.length) + 'px';
canvas.style.height = containerHeight + 'px';

const datasets = [
  { label: 'Tithes 2025',    data: [],    backgroundColor: '#0a1e6e', borderRadius: 4 },
  { label: 'Offerings 2025', data: [], backgroundColor: '#f59e0b', borderRadius: 4 }
];

const chart = new Chart(canvas.getContext('2d'), {
  type: 'bar',
  data: { labels: months, datasets },
  options: {
    responsive: false,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}` } }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { callback: v => v >= 1000000 ? '₱' + (v/1000000).toFixed(1) + 'M' : '₱' + v, font: { weight: '700', size: 11 }, color: '#ffffff' },
        grid: { color: 'rgba(255,255,255,0.5)', lineWidth: 2 }
      },
      x: {
        grid: { display: false },
        ticks: { font: { weight: '700', size: 11 }, color: '#ffffff' }
      }
    }
  }
});

const legendEl = document.getElementById('chartLegend');
datasets.forEach((ds, i) => {
  const item = document.createElement('div');
  item.className = 'legend-item';
  item.innerHTML = `<span class="legend-paren">(</span><span class="legend-dot" style="background:${ds.backgroundColor}"></span><span class="legend-paren">)</span><span class="legend-label">${ds.label}</span>`;
  item.addEventListener('click', () => {
    const meta = chart.getDatasetMeta(i);
    meta.hidden = !meta.hidden;
    item.classList.toggle('legend-hidden');
    chart.update();
  });
  legendEl.appendChild(item);
});

const fmt = v => v != null ? v.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '-';

function renderTable(tithes, offerings) {
  const tbody = document.getElementById('summaryBody');
  let grandTithes = 0, grandOfferings = 0;
  tbody.innerHTML = months.map((m, i) => {
    const t = tithes[i] || 0;
    const o = offerings[i] || 0;
    const total = (tithes[i] != null || offerings[i] != null) ? t + o : null;
    grandTithes += t;
    grandOfferings += o;
    return `<tr>
      <td class="month-cell">${m}</td>
      <td class="cell-tithes">${fmt(tithes[i])}</td>
      <td class="cell-offerings">${fmt(offerings[i])}</td>
      <td class="cell-total">${total != null ? fmt(total) : '-'}</td>
    </tr>`;
  }).join('') + `
    <tr class="total-row">
      <td class="month-cell">TOTAL</td>
      <td class="total-cell">${fmt(grandTithes)}</td>
      <td class="total-cell">${fmt(grandOfferings)}</td>
      <td class="total-cell">${fmt(grandTithes + grandOfferings)}</td>
    </tr>`;
}

function toggleYear() {
  const btn = document.getElementById('yearToggleBtn');
  if (currentYear === _PY) {
    currentYear = _CY;
    chart.data.datasets[0].data = dataTithes2026;
    chart.data.datasets[0].label = 'Tithes ' + _CY;
    chart.data.datasets[1].data = dataOfferings2026;
    chart.data.datasets[1].label = 'Offerings ' + _CY;
    chart.update();
    document.getElementById('thTithes').textContent = 'TITHES ' + _CY;
    document.getElementById('thOfferings').textContent = 'OFFERINGS ' + _CY;
    document.getElementById('modalThTithes').textContent = 'TITHES ' + _CY;
    document.getElementById('modalThOfferings').textContent = 'OFFERINGS ' + _CY;
    renderTable(dataTithes2026, dataOfferings2026);
    btn.innerHTML = 'VIEW ' + _PY + ' &#8592;';
    btn.classList.add('active');
  } else {
    currentYear = _PY;
    chart.data.datasets[0].data = dataTithes2025;
    chart.data.datasets[0].label = 'Tithes ' + _PY;
    chart.data.datasets[1].data = dataOfferings2025;
    chart.data.datasets[1].label = 'Offerings ' + _PY;
    chart.update();
    document.getElementById('thTithes').textContent = 'TITHES ' + _PY;
    document.getElementById('thOfferings').textContent = 'OFFERINGS ' + _PY;
    document.getElementById('modalThTithes').textContent = 'TITHES ' + _PY;
    document.getElementById('modalThOfferings').textContent = 'OFFERINGS ' + _PY;
    renderTable(dataTithes2025, dataOfferings2025);
    btn.innerHTML = 'VIEW ' + _CY + ' &#8594;';
    btn.classList.remove('active');
  }
  const overviewCard = document.getElementById('overviewCard');
  const legendItems = document.querySelectorAll('#chartLegend .legend-label');
  if (legendItems.length >= 2) {
    legendItems[0].textContent = 'Tithes ' + currentYear;
    legendItems[1].textContent = 'Offerings ' + currentYear;
  }
  if (!overviewCard.classList.contains('hidden')) {
    const tithes = currentYear === 2025 ? dataTithes2025 : dataTithes2026;
    const offerings = currentYear === 2025 ? dataOfferings2025 : dataOfferings2026;
    const yr = currentYear;
    const sliced = months.slice(activeFrom, activeTo + 1);
    if (overviewChart) {
      overviewChart.data.labels = sliced;
      overviewChart.data.datasets[0].data = tithes.slice(activeFrom, activeTo + 1);
      overviewChart.data.datasets[0].label = 'Tithes ' + yr;
      overviewChart.data.datasets[1].data = offerings.slice(activeFrom, activeTo + 1);
      overviewChart.data.datasets[1].label = 'Offerings ' + yr;
      overviewChart.update();
    }
    if (lineChart) {
      lineChart.data.labels = sliced;
      lineChart.data.datasets[0].data = tithes.slice(activeFrom, activeTo + 1);
      lineChart.data.datasets[0].label = 'Tithes ' + yr;
      lineChart.data.datasets[1].data = offerings.slice(activeFrom, activeTo + 1);
      lineChart.data.datasets[1].label = 'Offerings ' + yr;
      lineChart.update();
    }
  }
}

async function initData() {
  const [dupTithesRows, dupOfferingsRows] = await Promise.all([
    fetchDupTithes(), fetchDupOfferings()
  ]);
  const tGrouped = groupByMission(dupTithesRows);
  const oGrouped = groupByMission(dupOfferingsRows);
  dataTithes2025    = buildSpucTotal(tGrouped, 2025);
  dataOfferings2025 = buildSpucTotal(oGrouped, 2025);
  dataTithes2026    = buildSpucTotal(tGrouped, 2026);
  dataOfferings2026 = buildSpucTotal(oGrouped, 2026);
  dataTithes   = dataTithes2025;
  dataOfferings = dataOfferings2025;
  chart.data.datasets[0].data = dataTithes2025;
  chart.data.datasets[1].data = dataOfferings2025;
  chart.update();
  renderTable(dataTithes2025, dataOfferings2025);
}
initData();

function openTableModal() {
  document.getElementById('modalSummaryBody').innerHTML = document.getElementById('summaryBody').innerHTML;
  document.getElementById('tableModalOverlay').classList.remove('hidden');
  const modal = document.getElementById('tableModal');
  modal.classList.remove('hidden');
  modal.style.animation = 'tableModalIn 0.35s cubic-bezier(0.4,0,0.2,1) forwards';
}

function closeTableModal() {
  const modal = document.getElementById('tableModal');
  modal.style.animation = 'tableModalOut 0.25s ease forwards';
  setTimeout(() => {
    modal.classList.add('hidden');
    document.getElementById('tableModalOverlay').classList.add('hidden');
  }, 250);
}

updateSideClock();
setInterval(updateSideClock, 1000);

let overviewChart = null, lineChart = null;
let activeFrom = 0, activeTo = 11;

function toggleMonthDropdown() {
  document.getElementById('monthFilterDropdown').classList.toggle('hidden');
}

function applyMonthFilter() {
  resetExtraViews();
  const from = parseInt(document.getElementById('fromMonth').value);
  const to   = parseInt(document.getElementById('toMonth').value);
  if (from > to) { alert('"From" month cannot be after "To" month.'); return; }
  activeFrom = from; activeTo = to;
  document.getElementById('monthFilterDropdown').classList.add('hidden');
  const pill = document.getElementById('filterActivePill');
  if (from === 0 && to === 11) { pill.classList.add('hidden'); }
  else { pill.textContent = months[from] + (from === to ? '' : ' – ' + months[to]); pill.classList.remove('hidden'); }
  const tithes   = currentYear === 2025 ? dataTithes2025   : dataTithes2026;
  const offerings = currentYear === 2025 ? dataOfferings2025 : dataOfferings2026;
  const sliced = months.slice(from, to + 1);
  if (overviewChart) {
    overviewChart.data.labels = sliced;
    overviewChart.data.datasets[0].data = tithes.slice(from, to + 1);
    overviewChart.data.datasets[1].data = offerings.slice(from, to + 1);
    overviewChart.update('active');
  }
  if (lineChart) {
    lineChart.data.labels = sliced;
    lineChart.data.datasets[0].data = tithes.slice(from, to + 1);
    lineChart.data.datasets[1].data = offerings.slice(from, to + 1);
    lineChart.update('active');
  }
}

function resetMonthFilter() {
  document.getElementById('fromMonth').value = '0';
  document.getElementById('toMonth').value   = '11';
  applyMonthFilter();
}

function toggleMain() {
  const mainCard = document.getElementById('mainChartCard');
  const overviewCard = document.getElementById('overviewCard');
  const toggleMainBtn = document.getElementById('toggleMainBtn');
  const isOverview = !overviewCard.classList.contains('hidden');
  if (isOverview) {
    overviewCard.style.animation = 'fadeSlideOut 0.3s ease forwards';
    setTimeout(() => {
      overviewCard.classList.add('hidden'); overviewCard.style.animation = '';
      mainCard.classList.remove('hidden'); mainCard.style.animation = 'fadeSlideIn 0.4s ease forwards';
      toggleMainBtn.innerHTML = '&#9660; VIEW ALL MONTHS';
      setTimeout(() => mainCard.style.animation = '', 400);
    }, 300);
  } else {
    mainCard.style.animation = 'fadeSlideOut 0.3s ease forwards';
    setTimeout(() => {
      mainCard.classList.add('hidden'); mainCard.style.animation = '';
      overviewCard.classList.remove('hidden'); overviewCard.style.animation = 'fadeSlideIn 0.4s ease forwards';
      resetExtraViews();
      toggleMainBtn.innerHTML = '&#9650; BACK TO DETAIL VIEW';
      setTimeout(() => overviewCard.style.animation = '', 400);
      const tithes = currentYear === 2025 ? dataTithes2025 : dataTithes2026;
      const offerings = currentYear === 2025 ? dataOfferings2025 : dataOfferings2026;
      const yr = currentYear;
      const sliced = months.slice(activeFrom, activeTo + 1);
      if (overviewChart) {
        overviewChart.data.labels = sliced;
        overviewChart.data.datasets[0].data = tithes.slice(activeFrom, activeTo + 1);
        overviewChart.data.datasets[0].label = 'Tithes ' + yr;
        overviewChart.data.datasets[1].data = offerings.slice(activeFrom, activeTo + 1);
        overviewChart.data.datasets[1].label = 'Offerings ' + yr;
        overviewChart.update();
      } else {
        const barCanvas = document.getElementById('overviewChart'), barWrap = barCanvas.parentElement;
        barCanvas.style.width = (barWrap.clientWidth - 16) + 'px'; barCanvas.style.height = (barWrap.clientHeight - 30) + 'px';
        overviewChart = new Chart(barCanvas.getContext('2d'), { type: 'bar', data: { labels: sliced, datasets: [{ label: 'Tithes '+yr, data: tithes.slice(activeFrom, activeTo+1), backgroundColor: '#0a1e6e', borderRadius: 4 },{ label: 'Offerings '+yr, data: offerings.slice(activeFrom, activeTo+1), backgroundColor: '#f59e0b', borderRadius: 4 }]}, options: { responsive: false, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'top', labels: { color: '#fff', font: { weight: '700', size: 11 } } }, tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2})}` } } }, scales: { y: { beginAtZero: true, ticks: { callback: v => v >= 1000000 ? '₱'+(v/1000000).toFixed(1)+'M' : '₱'+v, font:{weight:'700',size:11}, color:'#fff' }, grid:{color:'rgba(255,255,255,0.3)'} }, x: { grid:{display:false}, ticks:{font:{weight:'700',size:11},color:'#fff'} } } } });
      }
      if (lineChart) {
        lineChart.data.labels = sliced;
        lineChart.data.datasets[0].data = tithes.slice(activeFrom, activeTo + 1);
        lineChart.data.datasets[0].label = 'Tithes ' + yr;
        lineChart.data.datasets[1].data = offerings.slice(activeFrom, activeTo + 1);
        lineChart.data.datasets[1].label = 'Offerings ' + yr;
        lineChart.update();
      } else {
        const lineCanvas = document.getElementById('lineChart'), lineWrap = lineCanvas.parentElement;
        lineCanvas.style.width = (lineWrap.clientWidth - 16) + 'px'; lineCanvas.style.height = (lineWrap.clientHeight - 30) + 'px';
        lineChart = new Chart(lineCanvas.getContext('2d'), { type: 'line', data: { labels: sliced, datasets: [{ label: 'Tithes '+yr, data: tithes.slice(activeFrom, activeTo+1), borderColor: '#4f7cff', backgroundColor: 'rgba(79,124,255,0.15)', pointBackgroundColor: '#4f7cff', tension: 0.4, fill: true, pointRadius: 4 },{ label: 'Offerings '+yr, data: offerings.slice(activeFrom, activeTo+1), borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.15)', pointBackgroundColor: '#f59e0b', tension: 0.4, fill: true, pointRadius: 4 }]}, options: { responsive: false, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'top', labels: { color: '#fff', font: { weight: '700', size: 11 } } }, tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2})}` } } }, scales: { y: { beginAtZero: true, ticks: { callback: v => v >= 1000000 ? '₱'+(v/1000000).toFixed(1)+'M' : '₱'+v, font:{weight:'700',size:11}, color:'#fff' }, grid:{color:'rgba(255,255,255,0.3)'} }, x: { grid:{color:'rgba(255,255,255,0.1)'}, ticks:{font:{weight:'700',size:11},color:'#fff'} } } } });
      }
    }, 300);
  }
}

// ---- Yearly T&O comparative 2019-2026 (source: Comparative graphs.xlsx) ----
let YEARLY_TO = [
  { y: 2019, t: 1067831503.27, o: 198564097.53 },
  { y: 2020, t: 1040191992.07, o: 192038056.40 },
  { y: 2021, t: 1271886164.78, o: 237976257.53 },
  { y: 2022, t: 1412287889.91, o: 306175617.42 },
  { y: 2023, t: 1468323322.46, o: 508829192.87 },
  { y: 2024, t: 834482736.57,  o: 347936265.93 },
  { y: 2025, t: 869665586.41,  o: 350532660.93 },
  { y: 2026, t: 740053251.43,  o: 287658968.63 }
];
let yearlyChart = null;

function yearlyRows() {
  // 2025 / 2026 follow the live monthly data once loaded
  const sum = a => a.reduce((s, v) => s + (v || 0), 0);
  return YEARLY_TO.map(r => {
    const live = r.y === 2025 ? [dataTithes2025, dataOfferings2025] : r.y === 2026 ? [dataTithes2026, dataOfferings2026] : null;
    if (live && sum(live[0]) > 0) return { y: r.y, t: sum(live[0]), o: sum(live[1]) };
    return r;
  });
}

const MONTH_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
// "(as of October)" for the current year when it is not complete yet
function yearAsOf(y) {
  if (y !== _CY) return '';
  let last = -1;
  dataTithes2026.forEach((v, i) => { if (v) last = i; });
  return (last >= 0 && last < 11) ? `<div class="yr-asof">(as of ${MONTH_FULL[last]})</div>` : '';
}

function toggleYearlyView() {
  const btn = document.getElementById('yearlyBtn');
  const view = document.getElementById('yearlyView');
  const rows = document.querySelectorAll('#overviewCard > .overview-charts-row:not([id])');
  const showing = !view.classList.contains('hidden');
  if (showing) {
    view.classList.add('hidden');
    rows.forEach(r => r.classList.remove('hidden'));
    btn.classList.remove('active');
    btn.innerHTML = 'YEARLY T&O 2019-2026';
    return;
  }
  rows.forEach(r => r.classList.add('hidden'));
  resetNetView();
  view.classList.remove('hidden');
  btn.classList.add('active');
  btn.innerHTML = '&#8592; MONTHLY VIEW';
  const data = yearlyRows();
  document.getElementById('yearlyBody').innerHTML = data.map(r =>
    `<tr><td class="month-cell">${r.y}${yearAsOf(r.y)}</td><td class="cell-tithes">${fmt(r.t)}</td><td class="cell-offerings">${fmt(r.o)}</td></tr>`
  ).join('');
  const labels = data.map(r => String(r.y));
  const tip = { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2})}` } };
  const ds = [
    { label: 'Tithes', data: data.map(r => r.t), borderColor: '#4f7cff', backgroundColor: '#4f7cff', pointRadius: 4, tension: 0 },
    { label: 'Offerings', data: data.map(r => r.o), borderColor: '#f59e0b', backgroundColor: '#f59e0b', pointRadius: 4, tension: 0 }
  ];
  if (yearlyChart) { yearlyChart.data.labels = labels; yearlyChart.data.datasets.forEach((d, i) => d.data = ds[i].data); yearlyChart.update(); return; }
  yearlyChart = new Chart(document.getElementById('yearlyChart').getContext('2d'), {
    type: 'line', data: { labels, datasets: ds },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { title: { display: true, text: 'SWPUC T&O Comparative 2019-2026', color: '#fff', font: { weight: '700', size: 13 } },
                 legend: { display: true, position: 'bottom', labels: { color: '#fff', font: { weight: '700', size: 11 } } }, tooltip: tip },
      scales: { y: { beginAtZero: true, ticks: { callback: v => v >= 1000000 ? '₱' + (v/1000000).toFixed(0) + 'M' : '₱' + v, font: { weight: '700', size: 11 }, color: '#fff' }, grid: { color: 'rgba(255,255,255,0.3)' } },
                x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { font: { weight: '700', size: 11 }, color: '#fff' } } } }
  });
}

function openYearlyModal() {
  const data = yearlyRows();
  document.getElementById('yearlyModalBody').innerHTML = data.map(r =>
    `<tr><td class="month-cell">${r.y}${yearAsOf(r.y)}</td><td class="cell-tithes">${fmt(r.t)}</td><td class="cell-offerings">${fmt(r.o)}</td><td class="cell-total">${fmt(r.t + r.o)}</td></tr>`
  ).join('');
  document.getElementById('yearlyModalOverlay').classList.remove('hidden');
  const modal = document.getElementById('yearlyModal');
  modal.classList.remove('hidden');
  modal.style.animation = 'tableModalIn 0.35s cubic-bezier(0.4,0,0.2,1) forwards';
}

function closeYearlyModal() {
  const modal = document.getElementById('yearlyModal');
  modal.style.animation = 'tableModalOut 0.25s ease forwards';
  setTimeout(() => {
    modal.classList.add('hidden');
    document.getElementById('yearlyModalOverlay').classList.add('hidden');
  }, 250);
}

// ---- Net income vs operating expenses (source: Comparative graphs.xlsx) ----
let NET_VS_OPEX = [
  { y: '2020', n: 198533647, e: 152042057 },
  { y: '2021', n: 241669636, e: 171417426 },
  { y: '2022', n: 268939092, e: 175514522 },
  { y: '2023', n: 275313644, e: 217260627 },
  { y: '2024', n: 156357083, e: 151507120 },
  { y: '2025', n: 155601735, e: 185002622 },
  { y: 'Jan-Nov 2026', n: 134965133, e: 107560980 }
];
let netChart = null;

function resetNetView() {
  document.getElementById('netView').classList.add('hidden');
  const b = document.getElementById('netBtn');
  b.classList.remove('active');
  b.innerHTML = 'NET INCOME VS OPERATING EXPENSES';
}

function showNetView() {
  const view = document.getElementById('netView');
  const btn = document.getElementById('netBtn');
  const rows = document.querySelectorAll('#overviewCard > .overview-charts-row:not([id])');
  const showing = !view.classList.contains('hidden');
  if (showing) {
    resetNetView();
    rows.forEach(r => r.classList.remove('hidden'));
    return;
  }
  rows.forEach(r => r.classList.add('hidden'));
  document.getElementById('yearlyView').classList.add('hidden');
  const yb = document.getElementById('yearlyBtn');
  yb.classList.remove('active'); yb.innerHTML = 'YEARLY T&O 2019-2026';
  view.classList.remove('hidden');
  btn.classList.add('active');
  btn.innerHTML = '&#8592; BACK TO MONTHLY VIEW';
  document.getElementById('netBody').innerHTML = NET_VS_OPEX.map(r =>
    `<tr><td class="month-cell">${r.y}</td><td class="cell-tithes">${fmt(r.n)}</td><td class="cell-offerings">${fmt(r.e)}</td></tr>`
  ).join('');
  if (netChart) return;
  const tip = { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2})}` } };
  netChart = new Chart(document.getElementById('netChart').getContext('2d'), {
    type: 'line',
    data: { labels: NET_VS_OPEX.map(r => r.y), datasets: [
      { label: 'Tithe Income, Net', data: NET_VS_OPEX.map(r => r.n), borderColor: '#4f7cff', backgroundColor: '#4f7cff', pointRadius: 4, tension: 0 },
      { label: 'Operating Expenses', data: NET_VS_OPEX.map(r => r.e), borderColor: '#f59e0b', backgroundColor: '#f59e0b', pointRadius: 4, tension: 0 } ] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { title: { display: true, text: 'SwPUC Net Income Vs Operating Expenses', color: '#fff', font: { weight: '700', size: 13 } },
                 legend: { display: true, position: 'bottom', labels: { color: '#fff', font: { weight: '700', size: 11 } } }, tooltip: tip },
      scales: { y: { beginAtZero: true, ticks: { callback: v => v >= 1000000 ? '₱' + (v/1000000).toFixed(0) + 'M' : '₱' + v, font: { weight: '700', size: 11 }, color: '#fff' }, grid: { color: 'rgba(255,255,255,0.3)' } },
                x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { font: { weight: '700', size: 11 }, color: '#fff' } } } }
  });
}

function toggleNetView() {
  const card = document.getElementById('overviewCard');
  if (card.classList.contains('hidden')) {
    toggleMain();
    setTimeout(showNetView, 450);
  } else {
    showNetView();
  }
}

// back to the two monthly charts (hides the yearly T&O and net income views)
function resetExtraViews() {
  document.getElementById('yearlyView').classList.add('hidden');
  const yb = document.getElementById('yearlyBtn');
  yb.classList.remove('active'); yb.innerHTML = 'YEARLY T&O 2019-2026';
  resetNetView();
  document.querySelectorAll('#overviewCard > .overview-charts-row:not([id])').forEach(r => r.classList.remove('hidden'));
}

function openNetModal() {
  document.getElementById('netModalBody').innerHTML = NET_VS_OPEX.map(r =>
    `<tr><td class="month-cell">${r.y}</td><td class="cell-tithes">${fmt(r.n)}</td><td class="cell-offerings">${fmt(r.e)}</td></tr>`
  ).join('');
  document.getElementById('netModalOverlay').classList.remove('hidden');
  const modal = document.getElementById('netModal');
  modal.classList.remove('hidden');
  modal.style.animation = 'tableModalIn 0.35s cubic-bezier(0.4,0,0.2,1) forwards';
}

function closeNetModal() {
  const modal = document.getElementById('netModal');
  modal.style.animation = 'tableModalOut 0.25s ease forwards';
  setTimeout(() => {
    modal.classList.add('hidden');
    document.getElementById('netModalOverlay').classList.add('hidden');
  }, 250);
}

// ---- Expand a chart into a popup ----
let modalChart = null;
function openChartModal(kind) {
  let labels, series, title;
  if (kind === 'yearly') {
    const d = yearlyRows();
    labels = d.map(r => String(r.y));
    series = [['Tithes', d.map(r => r.t), '#4f7cff'], ['Offerings', d.map(r => r.o), '#f59e0b']];
    title = 'SWPUC T&O COMPARATIVE 2019-2026';
  } else {
    labels = NET_VS_OPEX.map(r => r.y);
    series = [['Tithe Income, Net', NET_VS_OPEX.map(r => r.n), '#4f7cff'], ['Operating Expenses', NET_VS_OPEX.map(r => r.e), '#f59e0b']];
    title = 'SWPUC NET INCOME VS OPERATING EXPENSES';
  }
  document.getElementById('chartModalTitle').textContent = title;
  document.getElementById('chartModalOverlay').classList.remove('hidden');
  const modal = document.getElementById('chartModal');
  modal.classList.remove('hidden');
  modal.style.animation = 'tableModalIn 0.35s cubic-bezier(0.4,0,0.2,1) forwards';
  if (modalChart) { modalChart.destroy(); modalChart = null; }
  const tip = { callbacks: { label: ctx => ` ${ctx.dataset.label}: ₱${ctx.parsed.y.toLocaleString('en-US', {minimumFractionDigits:2,maximumFractionDigits:2})}` } };
  modalChart = new Chart(document.getElementById('chartModalCanvas').getContext('2d'), {
    type: 'line',
    data: { labels, datasets: series.map(s => ({ label: s[0], data: s[1], borderColor: s[2], backgroundColor: s[2], pointRadius: 5, tension: 0 })) },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: true, position: 'bottom', labels: { color: '#fff', font: { weight: '700', size: 13 } } }, tooltip: tip },
      scales: { y: { beginAtZero: true, ticks: { callback: v => v >= 1000000 ? '₱' + (v/1000000).toFixed(0) + 'M' : '₱' + v, font: { weight: '700', size: 12 }, color: '#fff' }, grid: { color: 'rgba(255,255,255,0.3)' } },
                x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { font: { weight: '700', size: 12 }, color: '#fff' } } } }
  });
}

function closeChartModal() {
  const modal = document.getElementById('chartModal');
  modal.style.animation = 'tableModalOut 0.25s ease forwards';
  setTimeout(() => {
    modal.classList.add('hidden');
    document.getElementById('chartModalOverlay').classList.add('hidden');
    if (modalChart) { modalChart.destroy(); modalChart = null; }
  }, 250);
}

// Replace the built-in figures with the ones stored in Supabase (edited from the admin portal).
// If the tables are missing or empty the built-in figures above stay in use.
(async function loadYearlyFromDb() {
  try {
    const [y, n] = await Promise.all([fetchYearlyComparative(), fetchNetIncomeVsOpex()]);
    if (Array.isArray(y) && y.length) YEARLY_TO = y.map(r => ({ y: Number(r.year), t: Number(r.tithes), o: Number(r.offerings) }));
    if (Array.isArray(n) && n.length) NET_VS_OPEX = n.map(r => ({ y: r.label, n: Number(r.tithe_income_net), e: Number(r.operating_expenses) }));
  } catch (e) { /* keep built-in figures */ }
})();
