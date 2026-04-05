// ============================================
// POOLMARKET — Mi Cuenta JS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initCuentaTabs();
  renderMisReservas();
});

function initCuentaTabs() {
  document.querySelectorAll('.cuenta-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = link.dataset.tab;
      document.querySelectorAll('.cuenta-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      document.querySelectorAll('.cuenta-tab').forEach(t => t.style.display = 'none');
      const tabEl = document.getElementById('tab-' + tab);
      if (tabEl) tabEl.style.display = 'block';
    });
  });
}

function renderMisReservas() {
  const container = document.getElementById('misReservas');
  if (!container) return;

  MY_RESERVATIONS.forEach(res => {
    const lot = LOTS_DATA.find(l => l.id === res.lotId);
    if (!lot) return;

    const pct = calcProgress(lot);
    const card = document.createElement('div');
    card.className = 'reserva-card';
    card.innerHTML = `
      <div class="reserva-header">
        <div class="reserva-emoji">${lot.emoji}</div>
        <div class="reserva-info">
          <h4>${lot.name}</h4>
          <p>por ${lot.provider}</p>
        </div>
      </div>
      <div class="reserva-details">
        <div class="reserva-detail">
          <strong>${res.units}</strong>
          <span>unidades reservadas</span>
        </div>
        <div class="reserva-detail">
          <strong>${formatPrice(res.subtotal)}</strong>
          <span>retenido</span>
        </div>
        <div class="reserva-detail">
          <strong>⏱ ${formatTime(lot)}</strong>
          <span>tiempo restante</span>
        </div>
      </div>
      <div class="reserva-progress">
        <div class="reserva-progress-bar">
          <div class="reserva-progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="reserva-progress-label">Lote ${pct}% completado — faltan ${lot.totalUnits - lot.reservedUnits} unidades más</div>
      </div>
      <div class="reserva-footer">
        <span class="badge badge-blue">🔒 Reservado</span>
        <button class="cancel-btn" onclick="cancelReserva(${lot.id})">Cancelar reserva</button>
      </div>
    `;
    container.appendChild(card);
  });

  if (MY_RESERVATIONS.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛒</div>
        <h3>No tenés reservas activas</h3>
        <p>Explorá los lotes disponibles y hacé tu primera reserva.</p>
        <a href="marketplace.html" class="btn-primary" style="display:inline-flex;margin-top:16px">Ver lotes →</a>
      </div>
    `;
  }
}

function cancelReserva(lotId) {
  if (confirm('¿Cancelar esta reserva? Tu saldo retenido será liberado.')) {
    const idx = MY_RESERVATIONS.findIndex(r => r.lotId === lotId);
    if (idx >= 0) {
      const lot = LOTS_DATA.find(l => l.id === lotId);
      const units = MY_RESERVATIONS[idx].units;
      if (lot) lot.reservedUnits -= units;
      MY_RESERVATIONS.splice(idx, 1);
      showToast('Reserva cancelada. Saldo liberado.', '');
      document.getElementById('misReservas').innerHTML = '';
      renderMisReservas();
    }
  }
}
