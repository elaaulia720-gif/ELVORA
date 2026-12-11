import {
  ICONS,
  closeModal,
  escapeHtml,
  exportCsv,
  formatDate,
  formatNumber,
  formatRupiah,
  openModal,
  showToast,
  statusBadgeHtml
} from '../utils.js';

export function renderTransactionReportView(container, { mode, data }) {
  const isPurchase = mode === 'pembelian';
  const list = isPurchase ? (data.purchases || []) : (data.sales || []);
  const partners = isPurchase ? (data.suppliers || []) : (data.customers || []);
  const partnerLabel = isPurchase ? 'Supplier' : 'Customer';

  let startDate = '';
  let endDate = '';
  let partnerId = '';

  function getFiltered() {
    return list.filter((tx) => {
      if (startDate && tx.tanggal < startDate) return false;
      if (endDate && tx.tanggal > endDate) return false;
      if (partnerId) {
        const txPartnerId = isPurchase ? tx.supplierId : tx.customerId;
        if (txPartnerId !== partnerId) return false;
      }
      return true;
    });
  }

  function render() {
    const filtered = getFiltered();
    const totalNilai = filtered.reduce((sum, tx) => sum + Number(tx.total || 0), 0);
    const totalUnit = filtered.reduce(
      (sum, tx) => sum + tx.items.reduce((s, l) => s + Number(l.qty || 0), 0),
      0
    );

    let totalCost = 0;
    if (!isPurchase) {
      for (const tx of filtered) {
        for (const l of tx.items) {
          totalCost += Number(l.hargaBeli || 0) * Number(l.qty || 0);
        }
      }
    }
    const estimasiLaba = totalNilai - totalCost;

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Jumlah Transaksi</span>
            <span class="kpi-icon blue">${ICONS.clipboard}</span>
          </div>
          <div class="kpi-value">${formatNumber(filtered.length)}</div>
          <div class="kpi-note">Sesuai filter aktif</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">${isPurchase ? 'Total Unit Masuk' : 'Total Unit Terjual'}</span>
            <span class="kpi-icon green">${ICONS.box}</span>
          </div>
          <div class="kpi-value">${formatNumber(totalUnit)}</div>
          <div class="kpi-note">Akumulasi seluruh item</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">${isPurchase ? 'Total Nilai Pembelian' : 'Total Omzet Penjualan'}</span>
            <span class="kpi-icon ${isPurchase ? 'blue' : 'green'}">${isPurchase ? ICONS.cartIn : ICONS.cartOut}</span>
          </div>
          <div class="kpi-value">${formatRupiah(totalNilai)}</div>
          <div class="kpi-note">Nilai transaksi bruto</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">${isPurchase ? 'Rata-rata / Transaksi' : 'Estimasi Laba Kotor'}</span>
            <span class="kpi-icon amber">${ICONS.chart}</span>
          </div>
          <div class="kpi-value">${formatRupiah(isPurchase ? (filtered.length ? Math.round(totalNilai / filtered.length) : 0) : estimasiLaba)}</div>
          <div class="kpi-note">${isPurchase ? 'Per nota pembelian' : 'Selisih harga jual & beli'}</div>
        </div>
      </div>

      <div class="card">
        <div class="toolbar no-print">
          <div class="toolbar-filters">
            <div style="display:flex; align-items:center; gap:6px;">
              <label style="font-size:0.8rem; color:var(--muted);">Dari</label>
              <input class="input" id="rep-start" type="date" value="${escapeHtml(startDate)}" style="width:auto;" />
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <label style="font-size:0.8rem; color:var(--muted);">Sampai</label>
              <input class="input" id="rep-end" type="date" value="${escapeHtml(endDate)}" style="width:auto;" />
            </div>
            <select class="select" id="rep-partner" style="max-width:240px;">
              <option value="">Semua ${partnerLabel}</option>
              ${partners.map((p) => `<option value="${escapeHtml(p.id)}" ${partnerId === p.id ? 'selected' : ''}>${escapeHtml(p.nama)}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-outline" id="rep-export-csv">${ICONS.download} Ekspor CSV</button>
            <button class="btn btn-primary" id="rep-print">${ICONS.printer} Cetak</button>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">Tidak ada transaksi pada rentang filter yang dipilih.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No. Nota</th>
                  <th>Tanggal</th>
                  <th>${partnerLabel}</th>
                  <th>Rincian Barang</th>
                  <th class="text-right">Total Unit</th>
                  <th class="text-right">Nilai Transaksi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((tx) => {
                  const units = tx.items.reduce((s, l) => s + Number(l.qty || 0), 0);
                  const summaryItems = tx.items.map((l) => `${l.nama} (${l.qty} ${l.satuan})`).join(', ');
                  return `
                    <tr>
                      <td><strong>${escapeHtml(tx.nomor)}</strong></td>
                      <td>${formatDate(tx.tanggal)}</td>
                      <td>${escapeHtml(isPurchase ? tx.supplierNama : tx.customerNama)}</td>
                      <td style="max-width:320px; font-size:0.83rem; color:var(--text-secondary);">${escapeHtml(summaryItems)}</td>
                      <td class="text-right">${formatNumber(units)}</td>
                      <td class="text-right font-mono"><strong>${formatRupiah(tx.total)}</strong></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filtered.map((tx) => {
              const units = tx.items.reduce((s, l) => s + Number(l.qty || 0), 0);
              return `
                <div class="mobile-item-card">
                  <div class="mobile-item-head">
                    <div>
                      <span style="font-size:0.76rem; color:var(--muted);">${formatDate(tx.tanggal)}</span>
                      <div style="font-weight:700;">${escapeHtml(tx.nomor)}</div>
                    </div>
                    <strong class="font-mono" style="color:var(--primary);">${formatRupiah(tx.total)}</strong>
                  </div>
                  <div style="font-size:0.86rem; font-weight:600;">${escapeHtml(isPurchase ? tx.supplierNama : tx.customerNama)}</div>
                  <div style="font-size:0.8rem; color:var(--muted);">
                    ${tx.items.map((l) => `${escapeHtml(l.nama)} (${l.qty} ${escapeHtml(l.satuan)})`).join(' • ')}
                  </div>
                  <div style="font-size:0.78rem; color:var(--text-secondary);">Total: <strong>${formatNumber(units)} unit</strong></div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('rep-start')?.addEventListener('change', (e) => {
      startDate = e.target.value;
      render();
    });
    document.getElementById('rep-end')?.addEventListener('change', (e) => {
      endDate = e.target.value;
      render();
    });
    document.getElementById('rep-partner')?.addEventListener('change', (e) => {
      partnerId = e.target.value;
      render();
    });
    document.getElementById('rep-print')?.addEventListener('click', () => window.print());
    document.getElementById('rep-export-csv')?.addEventListener('click', () => {
      const headers = ['No Nota', 'Tanggal', partnerLabel, 'Petugas', 'Rincian Barang', 'Total Unit', 'Total Nilai (Rp)'];
      const rows = filtered.map((tx) => [
        tx.nomor,
        tx.tanggal,
        isPurchase ? tx.supplierNama : tx.customerNama,
        tx.petugas,
        tx.items.map((l) => `${l.nama} x${l.qty}`).join('; '),
        tx.items.reduce((s, l) => s + Number(l.qty || 0), 0),
        tx.total
      ]);
      exportCsv(`laporan-${mode}-elvora.csv`, headers, rows);
      showToast('Laporan berhasil diekspor ke CSV.', 'success');
    });
  }

  render();
}

export async function openStockMutationsModal({ user, api, itemId }) {
  try {
    const res = await api.getStockMutations(user, itemId);
    const { item, mutations } = res;
    openModal({
      title: `Kartu Mutasi Stok — ${item.kode} (${item.nama})`,
      wide: true,
      bodyHtml: `
        <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px; padding:12px 14px; border-radius:12px; background:var(--surface-soft); border:1px solid var(--border);">
          <div><span class="mobile-meta-label">Kategori</span><strong>${escapeHtml(item.kategori)}</strong></div>
          <div><span class="mobile-meta-label">Stok Awal</span><strong>${formatNumber(item.stokAwal)} ${escapeHtml(item.satuan)}</strong></div>
          <div><span class="mobile-meta-label">Stok Minimum</span><strong>${formatNumber(item.stokMinimum)} ${escapeHtml(item.satuan)}</strong></div>
          <div><span class="mobile-meta-label">Stok Saat Ini</span><strong style="color:var(--primary);">${formatNumber(item.stok)} ${escapeHtml(item.satuan)}</strong></div>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jenis</th>
                <th>No. Referensi</th>
                <th class="text-right">Masuk</th>
                <th class="text-right">Keluar</th>
                <th class="text-right">Saldo</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              ${mutations.map((m) => `
                <tr>
                  <td>${formatDate(m.tanggal)}</td>
                  <td>
                    <span class="badge ${m.jenis === 'Masuk' ? 'badge-aman' : m.jenis === 'Keluar' ? 'badge-habis' : 'badge-blue'}">
                      ${escapeHtml(m.jenis)}
                    </span>
                  </td>
                  <td><strong>${escapeHtml(m.referensi)}</strong></td>
                  <td class="text-right font-mono">${m.qtyMasuk ? `+${formatNumber(m.qtyMasuk)}` : '-'}</td>
                  <td class="text-right font-mono">${m.qtyKeluar ? `-${formatNumber(m.qtyKeluar)}` : '-'}</td>
                  <td class="text-right font-mono"><strong>${formatNumber(m.saldo)}</strong></td>
                  <td style="font-size:0.82rem; color:var(--muted);">${escapeHtml(m.keterangan)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `,
      footerHtml: `<button type="button" class="btn btn-primary" id="mutasi-close-btn">Tutup</button>`,
      onMount: () => {
        document.getElementById('mutasi-close-btn')?.addEventListener('click', closeModal);
      }
    });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

export function renderStockReportView(container, { user, data, api }) {
  const report = data.stockReport || [];
  const categories = [...new Set(report.map((i) => i.kategori))].sort();

  let search = '';
  let catFilter = '';
  let statusFilter = '';

  function render() {
    const q = search.toLowerCase();
    const filtered = report.filter((item) => {
      const matchText = !q || item.kode.toLowerCase().includes(q) || item.nama.toLowerCase().includes(q);
      const matchCat = !catFilter || item.kategori === catFilter;
      const matchStatus = !statusFilter || item.status === statusFilter;
      return matchText && matchCat && matchStatus;
    });

    const totalAwal = filtered.reduce((s, i) => s + Number(i.stokAwal || 0), 0);
    const totalMasuk = filtered.reduce((s, i) => s + Number(i.totalMasuk || 0), 0);
    const totalKeluar = filtered.reduce((s, i) => s + Number(i.totalKeluar || 0), 0);
    const totalAkhir = filtered.reduce((s, i) => s + Number(i.stokAkhir || 0), 0);
    const totalNilai = filtered.reduce((s, i) => s + Number(i.nilaiPersediaan || 0), 0);

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Masuk (Pembelian)</span>
            <span class="kpi-icon blue">${ICONS.cartIn}</span>
          </div>
          <div class="kpi-value">+${formatNumber(totalMasuk)}</div>
          <div class="kpi-note">Stok awal: ${formatNumber(totalAwal)} unit</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Total Keluar (Penjualan)</span>
            <span class="kpi-icon rose">${ICONS.cartOut}</span>
          </div>
          <div class="kpi-value">-${formatNumber(totalKeluar)}</div>
          <div class="kpi-note">Mengurangi persediaan otomatis</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Stok Akhir Tersedia</span>
            <span class="kpi-icon green">${ICONS.box}</span>
          </div>
          <div class="kpi-value">${formatNumber(totalAkhir)} Unit</div>
          <div class="kpi-note">Rumus: Awal + Masuk - Keluar</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">Nilai Persediaan Akhir</span>
            <span class="kpi-icon amber">${ICONS.clipboard}</span>
          </div>
          <div class="kpi-value">${formatRupiah(totalNilai)}</div>
          <div class="kpi-note">Dapat diakses Pembelian &amp; Penjualan</div>
        </div>
      </div>

      <div class="card">
        <div class="toolbar no-print">
          <div class="toolbar-filters">
            <input class="input search-input" id="stock-search" type="search" placeholder="Cari kode atau nama barang..." value="${escapeHtml(search)}" />
            <select class="select" id="stock-cat" style="max-width:190px;">
              <option value="">Semua Kategori</option>
              ${categories.map((c) => `<option value="${escapeHtml(c)}" ${catFilter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
            <select class="select" id="stock-status" style="max-width:160px;">
              <option value="">Semua Status</option>
              <option value="Aman" ${statusFilter === 'Aman' ? 'selected' : ''}>Aman</option>
              <option value="Menipis" ${statusFilter === 'Menipis' ? 'selected' : ''}>Menipis</option>
              <option value="Habis" ${statusFilter === 'Habis' ? 'selected' : ''}>Habis</option>
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-outline" id="stock-export-csv">${ICONS.download} Ekspor CSV</button>
            <button class="btn btn-primary" id="stock-print">${ICONS.printer} Cetak</button>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">Tidak ada data stok yang sesuai filter.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Barang</th>
                  <th>Kategori</th>
                  <th class="text-right">Stok Awal</th>
                  <th class="text-right">Masuk</th>
                  <th class="text-right">Keluar</th>
                  <th class="text-right">Stok Akhir</th>
                  <th class="text-right">Nilai Persediaan</th>
                  <th>Status</th>
                  <th class="text-right no-print">Mutasi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((item) => `
                  <tr>
                    <td><strong>${escapeHtml(item.kode)}</strong></td>
                    <td>
                      <div style="font-weight:600;">${escapeHtml(item.nama)}</div>
                      <div style="font-size:0.78rem; color:var(--muted);">Min: ${formatNumber(item.stokMinimum)} ${escapeHtml(item.satuan)}</div>
                    </td>
                    <td>${escapeHtml(item.kategori)}</td>
                    <td class="text-right font-mono">${formatNumber(item.stokAwal)}</td>
                    <td class="text-right font-mono" style="color:var(--emerald);">+${formatNumber(item.totalMasuk)}</td>
                    <td class="text-right font-mono" style="color:var(--rose);">-${formatNumber(item.totalKeluar)}</td>
                    <td class="text-right font-mono"><strong>${formatNumber(item.stokAkhir)} ${escapeHtml(item.satuan)}</strong></td>
                    <td class="text-right font-mono">${formatRupiah(item.nilaiPersediaan)}</td>
                    <td>${statusBadgeHtml(item.status)}</td>
                    <td class="text-right no-print">
                      <button class="btn btn-sm btn-outline" data-stock-mutasi="${escapeHtml(item.id)}">Kartu</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filtered.map((item) => `
              <div class="mobile-item-card">
                <div class="mobile-item-head">
                  <div>
                    <span style="font-size:0.76rem; color:var(--muted); font-weight:700;">${escapeHtml(item.kode)} &bull; ${escapeHtml(item.kategori)}</span>
                    <div style="font-weight:700;">${escapeHtml(item.nama)}</div>
                  </div>
                  ${statusBadgeHtml(item.status)}
                </div>
                <div class="mobile-item-meta">
                  <div><span class="mobile-meta-label">Awal</span>${formatNumber(item.stokAwal)}</div>
                  <div><span class="mobile-meta-label">Masuk / Keluar</span><span style="color:var(--emerald);">+${formatNumber(item.totalMasuk)}</span> / <span style="color:var(--rose);">-${formatNumber(item.totalKeluar)}</span></div>
                  <div><span class="mobile-meta-label">Stok Akhir</span><strong>${formatNumber(item.stokAkhir)} ${escapeHtml(item.satuan)}</strong></div>
                  <div><span class="mobile-meta-label">Nilai Persediaan</span>${formatRupiah(item.nilaiPersediaan)}</div>
                </div>
                <div class="mobile-item-actions no-print">
                  <button class="btn btn-sm btn-outline" data-stock-mutasi="${escapeHtml(item.id)}">Lihat Kartu Mutasi</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    const searchInput = document.getElementById('stock-search');
    searchInput?.addEventListener('input', (e) => {
      search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('stock-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('stock-cat')?.addEventListener('change', (e) => {
      catFilter = e.target.value;
      render();
    });
    document.getElementById('stock-status')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      render();
    });
    document.getElementById('stock-print')?.addEventListener('click', () => window.print());
    document.getElementById('stock-export-csv')?.addEventListener('click', () => {
      const headers = ['Kode', 'Nama Barang', 'Kategori', 'Satuan', 'Stok Awal', 'Masuk', 'Keluar', 'Stok Akhir', 'Stok Min', 'Nilai Persediaan (Rp)', 'Status'];
      const rows = filtered.map((i) => [
        i.kode, i.nama, i.kategori, i.satuan, i.stokAwal, i.totalMasuk, i.totalKeluar, i.stokAkhir, i.stokMinimum, i.nilaiPersediaan, i.status
      ]);
      exportCsv('laporan-stok-elvora.csv', headers, rows);
      showToast('Laporan stok berhasil diekspor ke CSV.', 'success');
    });

    container.querySelectorAll('[data-stock-mutasi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openStockMutationsModal({ user, api, itemId: btn.getAttribute('data-stock-mutasi') });
      });
    });
  }

  render();
}

