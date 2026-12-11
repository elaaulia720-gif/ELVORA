import { ICONS, escapeHtml, formatDate, formatNumber, formatRupiah, glitterLayerHtml, statusBadgeHtml } from '../utils.js';

export function renderDashboardView(container, { user, data, navigate }) {
  const isPembelian = user.role === 'pembelian';
  const isManajer = user.role === 'manajer_penjualan';
  const items = data.stockReport || [];
  const totalJenis = items.length;
  const totalUnit = items.reduce((sum, i) => sum + Number(i.stokAkhir || 0), 0);
  const lowItems = items.filter((i) => i.status === 'Menipis' || i.status === 'Habis');
  const nilaiPersediaan = items.reduce((sum, i) => sum + Number(i.nilaiPersediaan || 0), 0);

  const txList = isPembelian ? (data.purchases || []) : (data.sales || []);
  const txTotalNilai = txList.reduce((sum, t) => sum + Number(t.total || 0), 0);
  const txCount = txList.length;

  const topCategoriesMap = new Map();
  for (const item of items) {
    topCategoriesMap.set(item.kategori, (topCategoriesMap.get(item.kategori) || 0) + Number(item.stokAkhir || 0));
  }
  const categories = [...topCategoriesMap.entries()].sort((a, b) => b[1] - a[1]);
  const maxCatQty = Math.max(1, ...categories.map((c) => c[1]));

  const roleSummaryText = isPembelian
    ? 'Anda dapat mengelola Master Barang, Master Supplier, Transaksi Pembelian, Laporan Pembelian, dan Laporan Stok.'
    : isManajer
      ? 'Anda berwenang menetapkan Harga Jual resmi, serta mengelola Transaksi Penjualan, Laporan Penjualan, dan Laporan Stok.'
      : 'Anda dapat mengakses Transaksi Penjualan (dengan harga jual resmi terkunci), Laporan Penjualan, Master Customer, Master Barang, dan Laporan Stok.';

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Total Jenis Barang</span>
          <span class="kpi-icon blue">${ICONS.box}</span>
        </div>
        <div class="kpi-value">${formatNumber(totalJenis)}</div>
        <div class="kpi-note">Total ${formatNumber(totalUnit)} unit stok tersedia</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Nilai Persediaan</span>
          <span class="kpi-icon green">${ICONS.clipboard}</span>
        </div>
        <div class="kpi-value">${formatRupiah(nilaiPersediaan)}</div>
        <div class="kpi-note">Valuasi berdasarkan harga beli</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">Peringatan Stok</span>
          <span class="kpi-icon ${lowItems.length ? 'rose' : 'green'}">${ICONS.alert}</span>
        </div>
        <div class="kpi-value">${formatNumber(lowItems.length)} Item</div>
        <div class="kpi-note">${items.filter((i) => i.status === 'Habis').length} habis &bull; ${items.filter((i) => i.status === 'Menipis').length} menipis</div>
      </div>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${isPembelian ? 'Total Pembelian' : 'Total Penjualan'}</span>
          <span class="kpi-icon ${isPembelian ? 'blue' : 'green'}">${isPembelian ? ICONS.cartIn : ICONS.cartOut}</span>
        </div>
        <div class="kpi-value">${formatRupiah(txTotalNilai)}</div>
        <div class="kpi-note">Dari ${formatNumber(txCount)} transaksi tercatat</div>
      </div>
    </div>

    <div class="card luxury-banner" style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">
      ${glitterLayerHtml(10)}
      <div style="max-width:680px;">
        <h2 class="card-title">Selamat datang, ${escapeHtml(user.nama)}</h2>
        <p class="card-subtitle">
          Peran aktif: <strong style="color:#fff;">${escapeHtml(user.roleLabel)}</strong>. ${escapeHtml(roleSummaryText)}
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        ${isManajer ? `
          <button class="btn btn-gold" id="dash-go-pricing">
            ${ICONS.tag} Tetapkan Harga Jual
          </button>
        ` : ''}
        <button class="btn ${isManajer ? 'btn-ghost-dark' : 'btn-gold'}" id="dash-quick-tx">
          ${ICONS.plus} ${isPembelian ? 'Buat Pembelian' : 'Buat Penjualan'}
        </button>
        <button class="btn btn-ghost-dark" id="dash-go-stock">
          ${ICONS.clipboard} Laporan Stok
        </button>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">Stok Perlu Perhatian</h3>
            <p class="card-subtitle">Barang dengan status habis atau mendekati batas minimum</p>
          </div>
          <button class="btn btn-sm btn-outline" id="dash-view-all-stock">Lihat Semua</button>
        </div>
        ${lowItems.length === 0 ? `
          <div class="empty-state">Semua persediaan barang berada pada level aman.</div>
        ` : `
          <div class="bar-list">
            ${lowItems.map((item) => `
              <div class="bar-row">
                <div class="bar-row-head">
                  <span><strong>${escapeHtml(item.nama)}</strong> <span style="color:var(--muted);">(${escapeHtml(item.kode)})</span></span>
                  <span>${statusBadgeHtml(item.status)} <strong>${formatNumber(item.stokAkhir)}</strong> / min ${formatNumber(item.stokMinimum)} ${escapeHtml(item.satuan)}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill ${item.status === 'Habis' ? 'rose' : 'amber'}" style="width:${Math.min(100, Math.max(4, Math.round((item.stokAkhir / Math.max(1, item.stokMinimum)) * 100)))}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        `}

        <div style="margin-top:22px; padding-top:16px; border-top:1px solid var(--border);">
          <h4 style="margin:0 0 12px; font-size:0.9rem;">Distribusi Unit per Kategori</h4>
          <div class="bar-list">
            ${categories.map(([cat, qty]) => `
              <div class="bar-row">
                <div class="bar-row-head">
                  <span>${escapeHtml(cat)}</span>
                  <strong>${formatNumber(qty)} unit</strong>
                </div>
                <div class="bar-track">
                  <div class="bar-fill ${isPembelian ? '' : 'emerald'}" style="width:${Math.round((qty / maxCatQty) * 100)}%"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${isPembelian ? 'Transaksi Pembelian Terbaru' : 'Transaksi Penjualan Terbaru'}</h3>
            <p class="card-subtitle">5 aktivitas terakhir pada modul ${isPembelian ? 'pembelian' : 'penjualan'}</p>
          </div>
          <button class="btn btn-sm btn-outline" id="dash-view-all-tx">Buka Modul</button>
        </div>

        <div class="desktop-table-wrap table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>No. Transaksi</th>
                <th>Tanggal</th>
                <th>${isPembelian ? 'Supplier' : 'Customer'}</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${txList.slice(0, 5).map((tx) => `
                <tr>
                  <td><strong>${escapeHtml(tx.nomor)}</strong></td>
                  <td>${formatDate(tx.tanggal)}</td>
                  <td>${escapeHtml(isPembelian ? tx.supplierNama : tx.customerNama)}</td>
                  <td class="text-right font-mono"><strong>${formatRupiah(tx.total)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="mobile-card-list">
          ${txList.slice(0, 5).map((tx) => `
            <div class="mobile-item-card">
              <div class="mobile-item-head">
                <div>
                  <strong>${escapeHtml(tx.nomor)}</strong>
                  <div style="font-size:0.8rem; color:var(--muted);">${formatDate(tx.tanggal)}</div>
                </div>
                <span class="badge badge-blue">${tx.items.length} item</span>
              </div>
              <div style="font-size:0.86rem;">${escapeHtml(isPembelian ? tx.supplierNama : tx.customerNama)}</div>
              <div style="font-weight:700; color:var(--burgundy);">${formatRupiah(tx.total)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('dash-go-pricing')?.addEventListener('click', () => navigate('penetapan-harga'));
  document.getElementById('dash-quick-tx')?.addEventListener('click', () => {
    navigate(isPembelian ? 'pembelian' : 'penjualan');
  });
  document.getElementById('dash-go-stock')?.addEventListener('click', () => navigate('laporan-stok'));
  document.getElementById('dash-view-all-stock')?.addEventListener('click', () => navigate('laporan-stok'));
  document.getElementById('dash-view-all-tx')?.addEventListener('click', () => {
    navigate(isPembelian ? 'pembelian' : 'penjualan');
  });
}
