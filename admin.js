// ============================================
// POOLMARKET — Admin Panel JS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initAdminNav();
  renderAdminActiveLots();
  renderLotsTable();
  renderReservasTable();
  initPriceCalculator();
  setLastUpdate();
});

// ---- SIDEBAR NAVIGATION ----
function initAdminNav() {
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('adminSidebar');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.dataset.section;
      switchSection(section);
      if (sidebar) sidebar.classList.remove('open');
    });
  });
}

function switchSection(name) {
  // Update sidebar links
  document.querySelectorAll('.sidebar-link').forEach(l => {
    l.classList.toggle('active', l.dataset.section === name);
  });

  // Update sections
  document.querySelectorAll('.admin-section').forEach(s => {
    s.style.display = s.id === 'section-' + name ? 'block' : 'none';
    if (s.id === 'section-' + name) s.classList.add('active');
  });

  // Update topbar title
  const titles = {
    dashboard: 'Dashboard',
    lotes: 'Mis Lotes',
    'nuevo-lote': 'Nuevo Lote',
    reservas: 'Reservas',
    ventas: 'Ventas',
    perfil: 'Mi Perfil',
    configuracion: 'Configuración'
  };
  const topbarTitle = document.getElementById('topbarTitle');
  if (topbarTitle) topbarTitle.textContent = titles[name] || name;
}

// ---- ACTIVE LOTS LIST ----
function renderAdminActiveLots() {
  const container = document.getElementById('adminActiveLots');
  if (!container) return;

  const active = LOTS_DATA.slice(0, 4);
  container.innerHTML = '';

  active.forEach(lot => {
    const pct = calcProgress(lot);
    const item = document.createElement('div');
    item.className = 'admin-lot-item';
    item.innerHTML = `
      <div class="admin-lot-emoji">${lot.emoji}</div>
      <div class="admin-lot-info">
        <h4>${lot.name}</h4>
        <div class="admin-lot-bar">
          <div class="admin-lot-fill" style="width:${pct}%"></div>
        </div>
      </div>
      <div class="admin-lot-pct">${pct}%</div>
    `;
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => switchSection('lotes'));
    container.appendChild(item);
  });
}

// ---- LOTS TABLE ----
function renderLotsTable() {
  const container = document.getElementById('lotsAdminTable');
  if (!container) return;

  const table = document.createElement('table');
  table.className = 'admin-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>Producto</th>
        <th>Categoría</th>
        <th>Progreso</th>
        <th>Precio unit.</th>
        <th>Total lote</th>
        <th>Vence en</th>
        <th>Estado</th>
        <th>Acciones</th>
      </tr>
    </thead>
    <tbody id="lotsTableBody"></tbody>
  `;
  container.appendChild(table);

  const tbody = document.getElementById('lotsTableBody');
  LOTS_DATA.forEach(lot => {
    const pct = calcProgress(lot);
    const available = lot.totalUnits - lot.reservedUnits;
    const statusBadge = pct >= 100
      ? '<span class="badge badge-green">Completado</span>'
      : lot.hoursLeft < 8
        ? '<span class="badge badge-orange">Urgente</span>'
        : '<span class="badge badge-blue">Activo</span>';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <span>${lot.emoji}</span>
          <span class="table-lot-name">${lot.name}</span>
        </div>
      </td>
      <td>${lot.categoryLabel}</td>
      <td>
        <div class="table-progress">
          <div class="table-progress-bar">
            <div class="table-progress-fill" style="width:${pct}%"></div>
          </div>
          <span style="font-size:0.78rem;font-weight:700;color:var(--c-primary-light)">${pct}%</span>
        </div>
      </td>
      <td>${formatPrice(lot.unitPrice)}</td>
      <td>${formatPrice(lot.totalPrice)}</td>
      <td>${formatTime(lot)}</td>
      <td>${statusBadge}</td>
      <td>
        <div class="table-actions">
          <button class="table-btn" onclick="showToast('Ver lote: ${lot.name}', '')">Ver</button>
          <button class="table-btn" onclick="extendLot(${lot.id})">Extender</button>
          <button class="table-btn danger" onclick="cancelLot(${lot.id})">Cancelar</button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });

  // Tab filtering
  document.querySelectorAll('.admin-tab[data-filter]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab[data-filter]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      showToast('Filtro: ' + tab.dataset.filter, '');
    });
  });
}

// ---- RESERVAS TABLE ----
function renderReservasTable() {
  const tbody = document.getElementById('reservasTable');
  if (!tbody) return;

  const names = ['María González', 'Carlos Rodríguez', 'Ana López', 'Diego Martínez', 'Lucía Fernández', 'Pablo Sánchez'];
  const reservations = [];

  LOTS_DATA.forEach(lot => {
    const count = Math.floor(lot.reservedUnits / 8) + 1;
    for (let i = 0; i < count; i++) {
      const qty = Math.floor(Math.random() * 15) + 3;
      reservations.push({
        buyer: names[Math.floor(Math.random() * names.length)],
        lot: lot,
        qty: qty,
        subtotal: qty * lot.unitPrice,
        date: '0' + (Math.floor(Math.random() * 3) + 1) + '/04/2025'
      });
    }
  });

  reservations.slice(0, 12).forEach(r => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${r.buyer}</td>
      <td><span>${r.lot.emoji}</span> ${r.lot.name.substring(0, 25)}...</td>
      <td>${r.qty} u.</td>
      <td>${formatPrice(r.subtotal)}</td>
      <td>${r.date}</td>
      <td><span class="badge badge-blue">Activa</span></td>
    `;
    tbody.appendChild(row);
  });
}

// ---- PRICE CALCULATOR ----
function initPriceCalculator() {}

let priceMode = 'unit';

function setPriceMode(mode) {
  priceMode = mode;
  document.getElementById('toggleUnit').classList.toggle('active', mode === 'unit');
  document.getElementById('toggleTotal').classList.toggle('active', mode === 'total');
  document.getElementById('precioUnitarioGroup').style.display = mode === 'unit' ? 'block' : 'none';
  document.getElementById('precioTotalGroup').style.display = mode === 'total' ? 'block' : 'none';
}

function recalcPrice() {
  const qty = parseFloat(document.getElementById('lotCantidad').value) || 0;
  const unitPrice = parseFloat(document.getElementById('lotPrecioUnit').value) || 0;
  if (qty > 0 && unitPrice > 0) {
    const total = qty * unitPrice;
    document.getElementById('summaryUnit').textContent = formatPrice(unitPrice);
    document.getElementById('summaryTotal').textContent = formatPrice(total);
    document.getElementById('summaryGanancia').textContent = formatPrice(total * 0.9);
    document.getElementById('lotPrecioTotal').value = total;
  }
}

function recalcFromTotal() {
  const qty = parseFloat(document.getElementById('lotCantidad').value) || 0;
  const total = parseFloat(document.getElementById('lotPrecioTotal').value) || 0;
  if (qty > 0 && total > 0) {
    const unitPrice = Math.round(total / qty);
    document.getElementById('summaryUnit').textContent = formatPrice(unitPrice);
    document.getElementById('summaryTotal').textContent = formatPrice(total);
    document.getElementById('summaryGanancia').textContent = formatPrice(total * 0.9);
    document.getElementById('lotPrecioUnit').value = unitPrice;
  }
}

function selectTime(btn) {
  document.querySelectorAll('.time-preset').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('customTime').value = btn.dataset.hours;
}

function updateMinPercent(val) {
  const label = document.getElementById('minPercentLabel');
  if (label) label.textContent = val + '% ' + (val == 100 ? '(lote completo)' : '(mínimo para activar)');
}

// ---- ACTIONS ----
function extendLot(id) {
  const lot = LOTS_DATA.find(l => l.id === id);
  if (lot) {
    lot.timeLeft.h += 24;
    lot.hoursLeft += 24;
    showToast(`⏰ Lote extendido 24hs más`, 'success');
  }
}

function cancelLot(id) {
  if (confirm('¿Cancelar este lote? Se liberarán todas las reservas.')) {
    showToast('Lote cancelado. Reservas liberadas.', '');
  }
}

function saveDraft() {
  showToast('Borrador guardado ✓', 'success');
}

function publishLot() {
  const nombre = document.getElementById('lotNombre').value;
  const categoria = document.getElementById('lotCategoria').value;
  const cantidad = document.getElementById('lotCantidad').value;
  const precio = document.getElementById('lotPrecioUnit').value;

  if (!nombre || !categoria || !cantidad || !precio) {
    showToast('Completá todos los campos obligatorios', 'error');
    return;
  }

  showToast('🚀 ¡Lote publicado! Ya está disponible para compradores.', 'success');
  setTimeout(() => switchSection('lotes'), 1500);
}
