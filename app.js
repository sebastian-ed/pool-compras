// ============================================
// POOLMARKET — Core App JS
// ============================================

// NAV
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollEffects();
  initFAQ();
  renderFeaturedLots();
  animateStats();
  setLastUpdate();
});

function initNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
      }
    });
  }
}

function initScrollEffects() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

// ---- RENDER LOT CARD ----
function renderLotCard(lot, onClick) {
  const pct = calcProgress(lot);
  const isUrgent = lot.hoursLeft < 8;
  const isAlmostFull = pct >= 80;
  const available = lot.totalUnits - lot.reservedUnits;

  const card = document.createElement('div');
  card.className = 'lot-card';
  card.addEventListener('click', () => onClick && onClick(lot));

  card.innerHTML = `
    <div class="lot-card-img">
      <span>${lot.emoji}</span>
      <div class="lot-card-badge ${isUrgent ? 'badge-urgent' : 'badge-live'}">
        ${isUrgent ? '🔥 Termina pronto' : '● EN VIVO'}
      </div>
      <div class="lot-card-time">⏱ ${formatTime(lot)}</div>
    </div>
    <div class="lot-card-body">
      <div class="lot-cat">${lot.categoryLabel}</div>
      <h3>${lot.name}</h3>
      <p class="lot-provider">por ${lot.provider}</p>
      <div class="lot-progress">
        <div class="lot-progress-bar">
          <div class="lot-progress-fill ${isAlmostFull ? 'almost' : ''}" style="width:${pct}%"></div>
        </div>
        <div class="lot-progress-labels">
          <span><strong>${pct}%</strong> completado</span>
          <span><strong>${available}</strong> disponibles</span>
        </div>
      </div>
      <div class="lot-footer">
        <div class="lot-price">
          <strong>${formatPrice(lot.unitPrice)}</strong>
          <span>por unidad</span>
        </div>
        <button class="lot-reserve-btn">Reservar →</button>
      </div>
    </div>
  `;
  return card;
}

// ---- FEATURED LOTS (homepage) ----
function renderFeaturedLots() {
  const container = document.getElementById('featuredLots');
  if (!container) return;
  const featured = LOTS_DATA.slice(0, 3);
  featured.forEach(lot => {
    container.appendChild(renderLotCard(lot, openModal));
  });
}

// ---- COUNTER ANIMATION ----
function animateStats() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const increment = target / 60;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.floor(current).toLocaleString('es-AR');
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

// ---- MODAL ----
function openModal(lot) {
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');
  if (!overlay || !content) return;

  const pct = calcProgress(lot);
  const available = lot.totalUnits - lot.reservedUnits;
  let selectedQty = 1;

  const render = () => {
    content.innerHTML = `
      <div class="modal-img"><span style="font-size:5rem">${lot.emoji}</span></div>
      <div style="padding:24px">
        <div class="modal-category">${lot.categoryLabel}</div>
        <div class="modal-header">
          <div>
            <h2 class="modal-title">${lot.name}</h2>
            <p class="modal-provider">por ${lot.provider} · ${lot.address}</p>
          </div>
        </div>
        <div class="modal-progress-section">
          <div class="modal-progress-nums">
            <span>Completado: <strong>${pct}%</strong></span>
            <span>⏱ ${formatTime(lot)}</span>
          </div>
          <div class="modal-progress-bar">
            <div class="modal-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="modal-slots-info">
            <div class="slot-info-item reserved">
              <strong>${lot.reservedUnits}</strong><span>reservadas</span>
            </div>
            <div class="slot-info-item available">
              <strong>${available}</strong><span>disponibles</span>
            </div>
            <div class="slot-info-item">
              <strong>${lot.totalUnits}</strong><span>total del lote</span>
            </div>
          </div>
        </div>
        <p class="modal-desc">${lot.description}</p>
        <div class="qty-selector">
          <label>¿Cuántas unidades querés reservar? (máx. ${available})</label>
          <div class="qty-row">
            <button class="qty-btn" id="qtyMinus">−</button>
            <span class="qty-display" id="qtyDisplay">${selectedQty}</span>
            <button class="qty-btn" id="qtyPlus">+</button>
            <span class="qty-max">de ${available} disponibles</span>
          </div>
        </div>
        <div class="modal-pricing">
          <div class="pricing-row"><span>Precio por unidad:</span><span>${formatPrice(lot.unitPrice)}</span></div>
          <div class="pricing-row"><span>Cantidad seleccionada:</span><span id="pricingQty">${selectedQty} u.</span></div>
          <div class="pricing-row total"><span>Total a retener:</span><strong id="pricingTotal">${formatPrice(lot.unitPrice * selectedQty)}</strong></div>
        </div>
        <div class="how-note" style="margin-bottom:16px">
          ⚡ Tu saldo queda <strong>retenido</strong>, no debitado. Solo se cobra si el lote llega al 100%.
        </div>
        <button class="modal-reserve-btn" id="reserveBtn">🔒 Reservar ${selectedQty} unidad${selectedQty > 1 ? 'es' : ''} — ${formatPrice(lot.unitPrice * selectedQty)}</button>
      </div>
    `;

    document.getElementById('qtyMinus').addEventListener('click', () => {
      if (selectedQty > 1) { selectedQty--; updateQty(); }
    });
    document.getElementById('qtyPlus').addEventListener('click', () => {
      if (selectedQty < available) { selectedQty++; updateQty(); }
    });
    document.getElementById('reserveBtn').addEventListener('click', () => {
      handleReserve(lot, selectedQty);
    });
  };

  const updateQty = () => {
    document.getElementById('qtyDisplay').textContent = selectedQty;
    document.getElementById('pricingQty').textContent = selectedQty + ' u.';
    const total = lot.unitPrice * selectedQty;
    document.getElementById('pricingTotal').textContent = formatPrice(total);
    document.getElementById('reserveBtn').textContent = `🔒 Reservar ${selectedQty} unidad${selectedQty > 1 ? 'es' : ''} — ${formatPrice(total)}`;
  };

  render();
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function handleReserve(lot, qty) {
  const overlay = document.getElementById('modalOverlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';

  // Simulate reservation
  lot.reservedUnits = Math.min(lot.reservedUnits + qty, lot.totalUnits);

  const total = lot.unitPrice * qty;
  const pct = calcProgress(lot);

  if (pct >= 100) {
    showToast('🎉 ¡Lote completo! Reserva confirmada. Se procederá al cobro.', 'success');
  } else {
    showToast(`✅ Reserva exitosa: ${qty} unidad${qty > 1 ? 'es' : ''} por ${formatPrice(total)}`, 'success');
  }

  // Refresh cards if marketplace
  if (typeof renderMarketplace === 'function') renderMarketplace();
}

document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
});

// ---- TOAST ----
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast show ' + type;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

// ---- LAST UPDATE ----
function setLastUpdate() {
  const el = document.getElementById('lastUpdate');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

// ---- LIVE COUNTDOWN ----
function startCountdowns() {
  setInterval(() => {
    LOTS_DATA.forEach(lot => {
      if (lot.timeLeft.s > 0) lot.timeLeft.s--;
      else if (lot.timeLeft.m > 0) { lot.timeLeft.m--; lot.timeLeft.s = 59; }
      else if (lot.timeLeft.h > 0) { lot.timeLeft.h--; lot.timeLeft.m = 59; lot.timeLeft.s = 59; }
    });
  }, 1000);
}
startCountdowns();
