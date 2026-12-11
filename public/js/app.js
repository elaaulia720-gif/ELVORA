import { api, getSavedUser, saveUser } from './api.js';
import { ELVORA_CREST_SVG, ICONS, escapeHtml, glitterLayerHtml, showToast } from './utils.js';
import { renderLoginView } from './views/auth.js';
import { renderDashboardView } from './views/dashboard.js';
import { renderBarangView, renderPartnerView } from './views/masters.js';
import { renderPriceSettingView, renderTransactionView } from './views/transactions.js';
import {
  openStockMutationsModal,
  renderStockReportView,
  renderTransactionReportView
} from './views/reports.js';

const appRoot = document.getElementById('app');

const MENU_CONFIG = {
  pembelian: [
    { id: 'dashboard', label: 'Dashboard', section: 'Utama', icon: ICONS.dashboard, title: 'Dashboard Pembelian', subtitle: 'Ringkasan persediaan dan aktivitas pengadaan barang' },
    { id: 'barang', label: 'Master Barang', section: 'Data Master', icon: ICONS.box, title: 'Master Barang', subtitle: 'Kelola daftar barang, harga beli, dan pantau stok' },
    { id: 'supplier', label: 'Master Supplier', section: 'Data Master', icon: ICONS.truck, title: 'Master Supplier', subtitle: 'Data pemasok resmi untuk pengadaan barang' },
    { id: 'pembelian', label: 'Transaksi Pembelian', section: 'Operasional', icon: ICONS.cartIn, title: 'Transaksi Pembelian', subtitle: 'Catat barang masuk dari supplier (stok bertambah otomatis)' },
    { id: 'laporan-pembelian', label: 'Laporan Pembelian', section: 'Laporan', icon: ICONS.chart, title: 'Laporan Pembelian', subtitle: 'Rekapitulasi transaksi pembelian berdasarkan periode dan supplier' },
    { id: 'laporan-stok', label: 'Laporan Stok', section: 'Laporan', icon: ICONS.clipboard, title: 'Laporan Stok Persediaan', subtitle: 'Pergerakan stok awal, masuk, keluar, dan stok akhir terintegrasi' }
  ],
  penjualan: [
    { id: 'dashboard', label: 'Dashboard', section: 'Utama', icon: ICONS.dashboard, title: 'Dashboard Penjualan', subtitle: 'Ringkasan persediaan dan aktivitas penjualan barang' },
    { id: 'barang', label: 'Master Barang', section: 'Data Master', icon: ICONS.box, title: 'Master Barang', subtitle: 'Daftar barang, stok tersedia, dan harga jual resmi' },
    { id: 'customer', label: 'Master Customer', section: 'Data Master', icon: ICONS.users, title: 'Master Customer', subtitle: 'Data pelanggan resmi untuk transaksi penjualan' },
    { id: 'penjualan', label: 'Transaksi Penjualan', section: 'Operasional', icon: ICONS.cartOut, title: 'Transaksi Penjualan', subtitle: 'Catat barang keluar ke customer dengan harga jual resmi' },
    { id: 'laporan-penjualan', label: 'Laporan Penjualan', section: 'Laporan', icon: ICONS.chart, title: 'Laporan Penjualan', subtitle: 'Rekapitulasi omzet dan estimasi laba berdasarkan periode dan customer' },
    { id: 'laporan-stok', label: 'Laporan Stok', section: 'Laporan', icon: ICONS.clipboard, title: 'Laporan Stok Persediaan', subtitle: 'Pergerakan stok awal, masuk, keluar, dan stok akhir terintegrasi' }
  ],
  manajer_penjualan: [
    { id: 'dashboard', label: 'Dashboard', section: 'Utama', icon: ICONS.dashboard, title: 'Dashboard Manajer Penjualan', subtitle: 'Kendali penetapan harga jual resmi dan performa penjualan' },
    { id: 'penetapan-harga', label: 'Penetapan Harga Jual', section: 'Otorisasi Manajer', icon: ICONS.tag, title: 'Transaksi Penetapan Harga Jual', subtitle: 'Tetapkan harga jual resmi barang untuk seluruh transaksi penjualan' },
    { id: 'penjualan', label: 'Transaksi Penjualan', section: 'Operasional', icon: ICONS.cartOut, title: 'Transaksi Penjualan', subtitle: 'Catat dan pantau transaksi penjualan barang ke customer' },
    { id: 'laporan-penjualan', label: 'Laporan Penjualan', section: 'Laporan', icon: ICONS.chart, title: 'Laporan Penjualan', subtitle: 'Rekapitulasi omzet dan estimasi laba kotor penjualan' },
    { id: 'customer', label: 'Master Customer', section: 'Data Pendukung', icon: ICONS.users, title: 'Master Customer', subtitle: 'Data pelanggan resmi perusahaan' },
    { id: 'barang', label: 'Master Barang', section: 'Data Pendukung', icon: ICONS.box, title: 'Master Barang', subtitle: 'Daftar barang, harga beli, dan harga jual resmi' },
    { id: 'laporan-stok', label: 'Laporan Stok', section: 'Laporan', icon: ICONS.clipboard, title: 'Laporan Stok Persediaan', subtitle: 'Pergerakan stok awal, masuk, keluar, dan stok akhir terintegrasi' }
  ]
};

const state = {
  user: getSavedUser(),
  data: null,
  route: 'dashboard',
  drawerOpen: false
};

function getRouteFromHash() {
  const h = window.location.hash.replace(/^#\/?/, '').trim();
  return h || 'dashboard';
}

function navigate(route) {
  state.route = route;
  state.drawerOpen = false;
  if (window.location.hash !== `#${route}`) {
    window.location.hash = `#${route}`;
  } else {
    renderApp();
  }
}

async function loadRoleData() {
  if (!state.user) return;
  state.data = await api.fetchData(state.user);
}

function renderAccessDenied(container, route) {
  const role = state.user.role;
  const targetDesc = role === 'pembelian'
    ? 'Transaksi Penjualan, Penetapan Harga Jual, Master Customer, dan Laporan Penjualan tidak tersedia untuk Bagian Pembelian.'
    : role === 'penjualan'
      ? 'Transaksi Pembelian, Master Supplier, Laporan Pembelian, dan Penetapan Harga Jual (khusus Manajer Penjualan) dibatasi untuk peran Anda.'
      : 'Transaksi Pembelian, Master Supplier, dan Laporan Pembelian hanya dapat diakses oleh Bagian Pembelian.';

  container.innerHTML = `
    <div class="card access-denied-box">
      <div class="kpi-icon rose" style="width:54px; height:54px; margin:0 auto 14px; border-radius:16px;">
        ${ICONS.shield}
      </div>
      <h2 style="margin:0 0 8px;">Akses Halaman Dibatasi</h2>
      <p style="color:var(--muted); margin:0 0 20px;">
        Halaman <code>#${escapeHtml(route)}</code> tidak tersedia untuk peran <strong>${escapeHtml(state.user.roleLabel)}</strong>.
        ${escapeHtml(targetDesc)}
      </p>
      <button class="btn btn-primary" id="denied-back-btn">Kembali ke Dashboard</button>
    </div>
  `;
  document.getElementById('denied-back-btn')?.addEventListener('click', () => navigate('dashboard'));
}

function renderPageContent(container) {
  const menus = MENU_CONFIG[state.user.role] || [];
  const allowedIds = new Set(menus.map((m) => m.id));

  if (!allowedIds.has(state.route)) {
    renderAccessDenied(container, state.route);
    return;
  }

  const onDataUpdated = (newData) => {
    state.data = newData;
    renderApp();
  };

  switch (state.route) {
    case 'dashboard':
      renderDashboardView(container, { user: state.user, data: state.data, navigate });
      break;
    case 'barang':
      renderBarangView(container, {
        user: state.user,
        data: state.data,
        api,
        onDataUpdated,
        onOpenMutations: (itemId) => openStockMutationsModal({ user: state.user, api, itemId })
      });
      break;
    case 'supplier':
      renderPartnerView(container, {
        kind: 'supplier',
        title: 'Master Supplier',
        label: 'Supplier',
        list: state.data.suppliers || [],
        user: state.user,
        api,
        onDataUpdated
      });
      break;
    case 'customer':
      renderPartnerView(container, {
        kind: 'customer',
        title: 'Master Customer',
        label: 'Customer',
        list: state.data.customers || [],
        user: state.user,
        api,
        onDataUpdated
      });
      break;
    case 'penetapan-harga':
      renderPriceSettingView(container, {
        user: state.user,
        data: state.data,
        api,
        onDataUpdated
      });
      break;
    case 'pembelian':
      renderTransactionView(container, {
        mode: 'pembelian',
        user: state.user,
        data: state.data,
        api,
        onDataUpdated
      });
      break;
    case 'penjualan':
      renderTransactionView(container, {
        mode: 'penjualan',
        user: state.user,
        data: state.data,
        api,
        onDataUpdated
      });
      break;
    case 'laporan-pembelian':
      renderTransactionReportView(container, { mode: 'pembelian', data: state.data });
      break;
    case 'laporan-penjualan':
      renderTransactionReportView(container, { mode: 'penjualan', data: state.data });
      break;
    case 'laporan-stok':
      renderStockReportView(container, { user: state.user, data: state.data, api });
      break;
    default:
      navigate('dashboard');
  }
}

function renderApp() {
  if (!state.user) {
    renderLoginView(appRoot, {
      onLogin: async (username, password) => {
        const res = await api.login(username, password);
        state.user = res.user;
        saveUser(res.user);
        state.route = 'dashboard';
        window.location.hash = '#dashboard';
        await loadRoleData();
        showToast(`Masuk sebagai ${res.user.nama} (${res.user.roleLabel})`, 'success');
        renderApp();
      }
    });
    return;
  }

  if (!state.data) {
    appRoot.innerHTML = `<div style="padding:48px; text-align:center; color:var(--muted);">Memuat data ELVORA...</div>`;
    return;
  }

  const menus = MENU_CONFIG[state.user.role] || [];
  const activeMenu = menus.find((m) => m.id === state.route) || {
    title: 'Akses Dibatasi',
    subtitle: `Peran aktif: ${state.user.roleLabel}`
  };
  const roleClass = state.user.role === 'manajer_penjualan'
    ? 'manager'
    : state.user.role === 'penjualan'
      ? 'sales'
      : '';
  const topBadgeClass = state.user.role === 'manajer_penjualan'
    ? 'badge-gold'
    : state.user.role === 'penjualan'
      ? 'badge-silver'
      : 'badge-blue';

  const sections = [];
  for (const m of menus) {
    let sec = sections.find((s) => s.name === m.section);
    if (!sec) {
      sec = { name: m.section, items: [] };
      sections.push(sec);
    }
    sec.items.push(m);
  }

  const bottomTabs = state.user.role === 'manajer_penjualan'
    ? [
        menus.find((m) => m.id === 'dashboard'),
        menus.find((m) => m.id === 'penetapan-harga'),
        menus.find((m) => m.id === 'penjualan'),
        menus.find((m) => m.id === 'laporan-penjualan')
      ].filter(Boolean)
    : [
        menus.find((m) => m.id === 'dashboard'),
        menus.find((m) => m.id === 'barang'),
        menus.find((m) => m.id === (state.user.role === 'penjualan' ? 'penjualan' : 'pembelian')),
        menus.find((m) => m.id === 'laporan-stok')
      ].filter(Boolean);

  appRoot.innerHTML = `
    <div class="app-shell">
      <div class="sidebar-backdrop ${state.drawerOpen ? 'open' : ''}" id="sidebar-backdrop"></div>
      <aside class="sidebar ${state.drawerOpen ? 'open' : ''}" id="app-sidebar">
        ${glitterLayerHtml(9)}
        <div class="sidebar-header">
          <div class="sidebar-brand">
            <div class="brand-crest sm floating-crest">${ELVORA_CREST_SVG}</div>
            <div>
              <div class="sidebar-brand-title">ELVORA</div>
              <div class="sidebar-brand-sub">Inventory &amp; Trading</div>
            </div>
          </div>
          <button class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Tutup Menu">&times;</button>
        </div>

        <div class="sidebar-user-box">
          <div class="sidebar-user-name">${escapeHtml(state.user.nama)}</div>
          <div class="sidebar-user-role ${roleClass}">${escapeHtml(state.user.roleLabel)}</div>
        </div>

        <nav class="sidebar-nav" aria-label="Menu Utama">
          ${sections.map((sec) => `
            <div class="nav-section-label">${escapeHtml(sec.name)}</div>
            ${sec.items.map((item) => `
              <button class="nav-btn ${state.route === item.id ? 'active' : ''}" data-nav="${escapeHtml(item.id)}">
                ${item.icon}
                <span>${escapeHtml(item.label)}</span>
              </button>
            `).join('')}
          `).join('')}
        </nav>

        <div class="sidebar-footer">
          <button class="btn btn-sm btn-ghost-dark" id="btn-reset-seed" title="Pulihkan data contoh awal">
            ${ICONS.refresh} Reset Data Contoh
          </button>
          <button class="btn btn-sm btn-ghost-dark" id="btn-logout-sidebar">
            ${ICONS.logout} Ganti Role / Keluar
          </button>
          <div class="sidebar-meta">
            ELVORA v2026.001<br />Author: Ela Aulia
          </div>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="menu-toggle-btn" id="menu-toggle-btn" aria-label="Buka Menu">
              ${ICONS.menu}
            </button>
            <div class="topbar-title-group">
              <h1 class="topbar-title">${escapeHtml(activeMenu.title)}</h1>
              <div class="topbar-subtitle">${escapeHtml(activeMenu.subtitle)}</div>
            </div>
          </div>
          <div class="topbar-actions">
            <span class="badge ${topBadgeClass}">${escapeHtml(state.user.roleLabel)}</span>
            <button class="btn btn-sm btn-outline" id="btn-logout-top" title="Keluar / Ganti Akun">
              ${ICONS.logout} <span class="hide-xs">Keluar</span>
            </button>
          </div>
        </header>

        <main class="page-content" id="page-content"></main>
      </div>

      <nav class="mobile-bottom-nav no-print" aria-label="Navigasi Cepat">
        ${bottomTabs.map((tab) => `
          <button class="bottom-nav-btn ${state.route === tab.id ? 'active' : ''}" data-nav="${escapeHtml(tab.id)}">
            ${tab.icon}
            <span>${escapeHtml(tab.label.replace('Transaksi ', '').replace('Master ', '').replace('Laporan ', '').replace('Penetapan ', ''))}</span>
          </button>
        `).join('')}
      </nav>
    </div>
  `;

  const pageContainer = document.getElementById('page-content');
  renderPageContent(pageContainer);

  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.getAttribute('data-nav'));
    });
  });

  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const toggleDrawer = (open) => {
    state.drawerOpen = open;
    sidebar?.classList.toggle('open', open);
    backdrop?.classList.toggle('open', open);
  };

  document.getElementById('menu-toggle-btn')?.addEventListener('click', () => toggleDrawer(true));
  document.getElementById('sidebar-close-btn')?.addEventListener('click', () => toggleDrawer(false));
  backdrop?.addEventListener('click', () => toggleDrawer(false));

  const doLogout = () => {
    state.user = null;
    state.data = null;
    state.drawerOpen = false;
    saveUser(null);
    window.location.hash = '';
    renderApp();
  };

  document.getElementById('btn-logout-sidebar')?.addEventListener('click', doLogout);
  document.getElementById('btn-logout-top')?.addEventListener('click', doLogout);

  document.getElementById('btn-reset-seed')?.addEventListener('click', async () => {
    if (!window.confirm('Kembalikan seluruh data barang, partner, harga jual, dan transaksi ke data contoh awal?')) return;
    try {
      const res = await api.resetData(state.user);
      state.data = res.data;
      showToast('Data contoh berhasil dipulihkan.', 'success');
      renderApp();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

window.addEventListener('hashchange', () => {
  if (state.user) {
    state.route = getRouteFromHash();
    renderApp();
  }
});

async function init() {
  if (state.user) {
    state.route = getRouteFromHash();
    try {
      await loadRoleData();
    } catch {
      state.user = null;
      saveUser(null);
    }
  }
  renderApp();
}

init();
