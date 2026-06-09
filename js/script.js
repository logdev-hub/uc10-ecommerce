
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) window.lucide.createIcons();
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  setupFilters();
  setupSlides();
  setupDashboard();
});

function setupFilters() {
  const search = document.getElementById('globalSearch');
  const lesson = document.getElementById('lessonFilter');
  const indicator = document.getElementById('indicatorFilter');
  const apply = () => {
    const q = (search?.value || '').toLowerCase();
    const aula = lesson?.value || '';
    const ind = indicator?.value || '';
    document.querySelectorAll('[data-search-item]').forEach(item => {
      const text = item.textContent.toLowerCase();
      const okText = !q || text.includes(q);
      const okAula = !aula || item.dataset.aula === aula;
      const okInd = !ind || item.dataset.indicador === ind;
      item.style.display = okText && okAula && okInd ? '' : 'none';
    });
  };
  [search, lesson, indicator].filter(Boolean).forEach(el => el.addEventListener('input', apply));
}

function setupSlides() {
  const deck = document.querySelector('[data-slide-deck]');
  if (!deck) return;
  const slides = [...deck.querySelectorAll('.slide')];
  let index = Math.max(0, slides.findIndex(s => s.classList.contains('active')));
  const show = (next) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  };
  document.querySelector('[data-slide-prev]')?.addEventListener('click', () => show(index - 1));
  document.querySelector('[data-slide-next]')?.addEventListener('click', () => show(index + 1));
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ') show(index + 1);
    if (e.key === 'ArrowLeft') show(index - 1);
  });
}

function setupDashboard() {
  if (!window.dashboardData || !window.Chart) return;
  const data = window.dashboardData;
  const kpiLabels = Object.keys(data.kpis);
  const kpiValues = Object.values(data.kpis).map(v => typeof v === 'number' ? v : Number(v) || 0);
  const kpi = document.getElementById('kpiChart');
  if (kpi) {
    new Chart(kpi, {
      type: 'bar',
      data: { labels: kpiLabels, datasets: [{ label: 'Indicadores', data: kpiValues, backgroundColor: '#f47c20' }] },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });
  }
  const trend = document.getElementById('trendChart');
  if (trend) {
    new Chart(trend, {
      type: 'line',
      data: {
        labels: data.series.meses,
        datasets: [
          { label: 'Pedidos', data: data.series.pedidos, borderColor: '#17385f', backgroundColor: 'rgba(23,56,95,.12)', tension: .35 },
          { label: 'Ruptura %', data: data.series.ruptura, borderColor: '#dc3545', backgroundColor: 'rgba(220,53,69,.12)', tension: .35 }
        ]
      },
      options: { responsive: true }
    });
  }
  const channel = document.getElementById('channelChart');
  if (channel) {
    new Chart(channel, {
      type: 'doughnut',
      data: { labels: ['Loja própria', 'Marketplace', 'Social commerce', 'B2B'], datasets: [{ data: data.series.canais, backgroundColor: ['#17385f', '#f47c20', '#198754', '#ffc107'] }] },
      options: { responsive: true }
    });
  }
}
