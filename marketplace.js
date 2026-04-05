// ============================================
// POOLMARKET — Marketplace JS
// ============================================

let currentCategory = 'all';
let currentSort = 'newest';
let searchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
  renderMarketplace();
  initMarketplaceFilters();
});

function initMarketplaceFilters() {
  // Category chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.dataset.cat;
      renderMarketplace();
    });
  });

  // Sort
  const sortSel = document.getElementById('sortSelect');
  if (sortSel) {
    sortSel.addEventListener('change', () => {
      currentSort = sortSel.value;
      renderMarketplace();
    });
  }

  // Search
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.toLowerCase();
      renderMarketplace();
    });
  }
}

function getFilteredLots() {
  let lots = [...LOTS_DATA];

  // Filter by category
  if (currentCategory !== 'all') {
    lots = lots.filter(l => l.category === currentCategory);
  }

  // Filter by search
  if (searchQuery) {
    lots = lots.filter(l =>
      l.name.toLowerCase().includes(searchQuery) ||
      l.provider.toLowerCase().includes(searchQuery) ||
      l.categoryLabel.toLowerCase().includes(searchQuery) ||
      l.brand.toLowerCase().includes(searchQuery)
    );
  }

  // Sort
  switch (currentSort) {
    case 'ending':
      lots.sort((a, b) => a.hoursLeft - b.hoursLeft);
      break;
    case 'progress':
      lots.sort((a, b) => calcProgress(b) - calcProgress(a));
      break;
    case 'price-asc':
      lots.sort((a, b) => a.unitPrice - b.unitPrice);
      break;
    case 'price-desc':
      lots.sort((a, b) => b.unitPrice - a.unitPrice);
      break;
    default:
      lots.sort((a, b) => b.id - a.id);
  }

  return lots;
}

function renderMarketplace() {
  const container = document.getElementById('marketplaceLots');
  const emptyState = document.getElementById('emptyState');
  const resultsCount = document.getElementById('resultsCount');
  if (!container) return;

  const lots = getFilteredLots();

  container.innerHTML = '';

  if (lots.length === 0) {
    emptyState && (emptyState.style.display = 'block');
    resultsCount && (resultsCount.textContent = '0 lotes encontrados');
    return;
  }

  emptyState && (emptyState.style.display = 'none');
  resultsCount && (resultsCount.textContent = `${lots.length} lote${lots.length !== 1 ? 's' : ''} disponible${lots.length !== 1 ? 's' : ''}`);

  lots.forEach(lot => {
    container.appendChild(renderLotCard(lot, openModal));
  });
}
