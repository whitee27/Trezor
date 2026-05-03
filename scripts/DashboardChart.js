// --- Range definitions -------------------------------------------------
// Each range has its own categories (X-axis labels) and value scale.
const RANGES = {
  '1D': {
    categories: Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`),
    max: 5000,
  },
  '1W': {
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    max: 25000,
  },
  '1M': {
    categories: [
      '2 Apr',  '4 Apr',  '6 Apr',  '8 Apr',  '10 Apr',
      '12 Apr', '14 Apr', '16 Apr', '18 Apr', '20 Apr',
      '22 Apr', '24 Apr', '26 Apr', '28 Apr', '30 Apr',
    ],
    max: 100000,
  },
  '1Y': {
    categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    max: 1200000,
  },
  'ALL': {
    categories: ['2021', '2022', '2023', '2024', '2025', '2026'],
    max: 6000000,
  },
};

// Generate a random series of `n` values between `min*max` and `max`.
// `min` is a fraction (0..1) — keeps bars from being too tiny.
const randomSeries = (n, max, min = 0.1) =>
  Array.from({ length: n }, () =>
    Math.round((min + Math.random() * (1 - min)) * max)
  );

// Build series + Y-axis max for a given range.
const dataForRange = (key) => {
  const { categories, max } = RANGES[key];
  return {
    categories,
    yMax: max,
    series: [
      { name: 'Income',  data: randomSeries(categories.length, max) },
      { name: 'Expense', data: randomSeries(categories.length, max) },
    ],
  };
};

// Format Y-axis tick label depending on magnitude.
const formatY = (v) => {
  if (v === 0) return '$0';
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)}M`;
  if (v >= 1_000)     return `$${Math.round(v / 1_000)}k`;
  return `$${v}`;
};

// --- Initial render (1M is active) -------------------------------------
const initial = dataForRange('1M');

const options = {
  chart: {
    type: 'bar',
    height: 280,
    toolbar: { show: false },
    fontFamily: 'Inter, system-ui, -apple-system, Arial, sans-serif',
    animations: { enabled: true, speed: 400 },
  },
  series: initial.series,
  colors: ['#45b375', '#b33030'],
  plotOptions: {
    bar: {
      columnWidth: '55%',
      borderRadius: 3,
      borderRadiusApplication: 'end',
    },
  },
  dataLabels: { enabled: false },
  grid: {
    borderColor: '#E5E7EB',
    strokeDashArray: 0,
    yaxis: { lines: { show: true } },
    xaxis: { lines: { show: false } },
    padding: { left: 10, right: 10 },
  },
  xaxis: {
    categories: initial.categories,
    axisBorder: { show: false },
    axisTicks:  { show: false },
    labels: { style: { colors: '#A0A4AC', fontSize: '11px' } },
  },
  yaxis: {
    opposite: true,
    min: 0,
    max: initial.yMax,
    tickAmount: 4,
    labels: {
      style: { colors: '#A0A4AC', fontSize: '11px' },
      formatter: formatY,
    },
  },
  legend: { show: false },
  tooltip: {
    shared: true,
    intersect: false,
    y: { formatter: v => `$${v.toLocaleString('en-US')}` },
  },
};

const chart = new ApexCharts(document.getElementById('dashboard-chart'), options);
chart.render();

// --- Range button switching with random data --------------------------
document.querySelectorAll('.dashboard__chart-button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.dashboard__chart-button')
      .forEach(b => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    const range = btn.dataset.range;
    const next  = dataForRange(range);

    // Update categories + Y-axis max, then push new series.
    chart.updateOptions({
      xaxis: { categories: next.categories },
      yaxis: { opposite: true, min: 0, max: next.yMax, tickAmount: 4,
        labels: { style: { colors: '#A0A4AC', fontSize: '11px' },
          formatter: formatY } },
    }, false, false);
    chart.updateSeries(next.series, true);
  });
});