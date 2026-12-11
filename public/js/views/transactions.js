import {
  ICONS,
  closeModal,
  escapeHtml,
  formatDate,
  formatNumber,
  formatRupiah,
  openModal,
  showToast,
  todayIso
} from '../utils.js';

export function renderTransactionView(container, { mode, user, data, api, onDataUpdated }) {
  const isPurchase = mode === 'pembelian';
  const isPriceLocked = !isPurchase && user.role === 'penjualan';
  const partners = isPurchase ? (data.suppliers || []) : (data.customers || []);
  const items = data.items || [];
  const transactions = isPurchase ? (data.purchases || []) : (data.sales || []);

  const partnerLabel = isPurchase ? 'Supplier' : 'Customer';
  const defaultPriceField = isPurchase ? 'hargaBeli' : 'hargaJual';

  let search = '';
  const availableInitialItem = isPurchase
    ? items[0]
    : (items.find((i) => i.stokAkhir > 0) || items[0]);

  let draftLines = availableInitialItem
    ? [{
        itemId: availableInitialItem.id,
        qty: 1,
        harga: Number(availableInitialItem[defaultPriceField] || 0)
      }]
    : [];

  let draftPartnerId = partners[0]?.id || '';
  let draftDate = todayIso();
  let draftCatatan = '';

  function openDetailModal(tx) {
    openModal({
      title: `Nota ${isPurchase ? 'Pembelian' : 'Penjualan'} — ${tx.nomor}`,
      wide: true,
      bodyHtml: `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:16px; padding:14px; border-radius:12px; background:var(--surface-soft); border:1px solid var(--border);">
          <div>
            <span class="mobile-meta-label">No. Dokumen</span>
            <strong>${escapeHtml(tx.nomor)}</strong>
          </div>
          <div>
            <span class="mobile-meta-label">Tanggal</span>
            <strong>${formatDate(tx.tanggal)}</strong>
          </div>
          <div>
            <span class="mobile-meta-label">${partnerLabel}</span>
            <strong>${escapeHtml(isPurchase ? tx.supplierNama : tx.customerNama)}</strong>
          </div>
          <div>
            <span class="mobile-meta-label">Petugas</span>
            <strong>${escapeHtml(tx.petugas)}</strong>
          </div>
          ${tx.catatan ? `<div style="grid-column:1 / -1;"><span class="mobile-meta-label">Catatan</span>${escapeHtml(tx.catatan)}</div>` : ''}
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Barang</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Harga Satuan</th>
                <th class="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${tx.items.map((line) => `
                <tr>
                  <td>${escapeHtml(line.kode)}</td>
                  <td><strong>${escapeHtml(line.nama)}</strong></td>
                  <td class="text-right">${formatNumber(line.qty)} ${escapeHtml(line.satuan)}</td>
                  <td class="text-right font-mono">${formatRupiah(line.harga)}</td>
                  <td class="text-right font-mono"><strong>${formatRupiah(line.subtotal)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="tx-total-bar">
          <span>Total ${isPurchase ? 'Pembelian' : 'Penjualan'} (${tx.items.length} jenis barang)</span>
          <span class="tx-total-amount font-mono">${formatRupiah(tx.total)}</span>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline no-print" id="tx-print-btn">${ICONS.printer} Cetak Nota</button>
        <button type="button" class="btn btn-primary no-print" id="tx-close-btn">Tutup</button>
      `,
      onMount: () => {
        document.getElementById('tx-close-btn')?.addEventListener('click', closeModal);
        document.getElementById('tx-print-btn')?.addEventListener('click', () => window.print());
      }
    });
  }

  function calculateDraftTotal() {
    return draftLines.reduce((sum, l) => sum + (Number(l.qty || 0) * Number(l.harga || 0)), 0);
  }

  function updateTotalDisplay() {
    const totalEl = document.getElementById('tx-draft-total');
    if (totalEl) totalEl.textContent = formatRupiah(calculateDraftTotal());
  }

  function render() {
    const q = search.toLowerCase();
    const filteredTx = transactions.filter((tx) => {
      const pName = isPurchase ? tx.supplierNama : tx.customerNama;
      return !q ||
        tx.nomor.toLowerCase().includes(q) ||
        pName.toLowerCase().includes(q) ||
        (tx.catatan || '').toLowerCase().includes(q);
    });

    container.innerHTML = `
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Input Transaksi ${isPurchase ? 'Pembelian (Stok Masuk)' : 'Penjualan (Stok Keluar)'}</h2>
            <p class="card-subtitle">
              ${isPurchase
                ? 'Menyimpan transaksi pembelian akan menambah stok barang secara otomatis.'
                : isPriceLocked
                  ? 'Stok berkurang otomatis. Harga jual resmi ditetapkan oleh Manajer Penjualan dan tidak dapat diubah.'
                  : 'Menyimpan transaksi penjualan akan mengurangi stok barang secara otomatis.'}
            </p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${isPriceLocked ? `<span class="badge badge-gold">${ICONS.lock} Harga Jual Terkunci</span>` : ''}
            <span class="badge ${isPurchase ? 'badge-blue' : 'badge-aman'}">
              ${isPurchase ? '+ Stok Bertambah Otomatis' : '- Stok Berkurang Otomatis'}
            </span>
          </div>
        </div>

        <form id="tx-create-form">
          <div class="form-grid" style="margin-bottom: 14px;">
            <div class="form-group">
              <label class="form-label" for="tx-partner">${partnerLabel} *</label>
              <select class="select" id="tx-partner" required>
                <option value="">-- Pilih ${partnerLabel} --</option>
                ${partners.map((p) => `<option value="${escapeHtml(p.id)}" ${draftPartnerId === p.id ? 'selected' : ''}>${escapeHtml(p.kode)} — ${escapeHtml(p.nama)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tx-date">Tanggal Transaksi *</label>
              <input class="input" id="tx-date" type="date" value="${escapeHtml(draftDate)}" required />
            </div>
            <div class="form-group full">
              <label class="form-label" for="tx-notes">Catatan Transaksi</label>
              <input class="input" id="tx-notes" type="text" value="${escapeHtml(draftCatatan)}" placeholder="Opsional: nomor PO/referensi atau keterangan pengiriman" />
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:10px; flex-wrap:wrap;">
            <strong style="font-size:0.9rem;">Daftar Barang</strong>
            <button type="button" class="btn btn-sm btn-outline" id="tx-add-line">${ICONS.plus} Tambah Baris Barang</button>
          </div>

          <div class="tx-line-list" id="tx-line-list">
            ${draftLines.map((line, idx) => {
              const selectedItem = items.find((i) => i.id === line.itemId);
              const subtotal = Number(line.qty || 0) * Number(line.harga || 0);
              return `
                <div class="tx-line-row" data-line-idx="${idx}">
                  <div class="form-group">
                    <label class="form-label">Barang</label>
                    <select class="select tx-item-select" data-idx="${idx}" required>
                      ${items.map((item) => `
                        <option value="${escapeHtml(item.id)}" ${line.itemId === item.id ? 'selected' : ''}>
                          ${escapeHtml(item.kode)} — ${escapeHtml(item.nama)} (Stok: ${formatNumber(item.stokAkhir)} ${escapeHtml(item.satuan)})
                        </option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Qty (${escapeHtml(selectedItem?.satuan || 'Unit')})</label>
                    <input class="input tx-qty-input" data-idx="${idx}" type="number" min="1" ${!isPurchase && selectedItem ? `max="${Math.max(1, selectedItem.stokAkhir)}"` : ''} value="${Number(line.qty || 1)}" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">${isPriceLocked ? 'Harga Resmi (Terkunci)' : 'Harga Satuan (Rp)'}</label>
                    <input class="input tx-price-input ${isPriceLocked ? 'locked-price' : ''}" data-idx="${idx}" type="number" min="0" value="${Number(line.harga || 0)}" ${isPriceLocked ? 'readonly' : ''} required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Subtotal</label>
                    <div class="input font-mono" style="background:#fff; display:flex; align-items:center; font-weight:700;" id="tx-subtotal-${idx}">${formatRupiah(subtotal)}</div>
                  </div>
                  <button type="button" class="btn btn-danger-soft tx-remove-line" data-idx="${idx}" title="Hapus baris" ${draftLines.length <= 1 ? 'disabled' : ''}>&times;</button>
                </div>
              `;
            }).join('')}
          </div>

          <div id="tx-form-error" style="display:none; margin-top:12px; color:var(--rose); font-weight:600; font-size:0.88rem;"></div>

          <div class="tx-total-bar">
            <div>
              <div style="font-size:0.78rem; color:#cbd5e1;">Total Nilai Transaksi</div>
              <div class="tx-total-amount font-mono" id="tx-draft-total">${formatRupiah(calculateDraftTotal())}</div>
            </div>
            <button type="submit" class="btn btn-gold" id="tx-submit-btn">
              ${ICONS.plus} Simpan Transaksi ${isPurchase ? 'Pembelian' : 'Penjualan'}
            </button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="toolbar">
          <div>
            <h3 class="card-title">Riwayat Transaksi ${isPurchase ? 'Pembelian' : 'Penjualan'}</h3>
            <p class="card-subtitle">Menampilkan ${formatNumber(filteredTx.length)} transaksi tercatat</p>
          </div>
          <input class="input search-input" id="tx-search" type="search" placeholder="Cari nomor nota atau ${partnerLabel.toLowerCase()}..." value="${escapeHtml(search)}" />
        </div>

        ${filteredTx.length === 0 ? `
          <div class="empty-state">Belum ada transaksi yang sesuai.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No. Transaksi</th>
                  <th>Tanggal</th>
                  <th>${partnerLabel}</th>
                  <th>Petugas</th>
                  <th class="text-center">Item</th>
                  <th class="text-right">Total</th>
                  <th class="text-right">Detail</th>
                </tr>
              </thead>
              <tbody>
                ${filteredTx.map((tx) => `
                  <tr>
                    <td><strong>${escapeHtml(tx.nomor)}</strong></td>
                    <td>${formatDate(tx.tanggal)}</td>
                    <td>
                      <div style="font-weight:600;">${escapeHtml(isPurchase ? tx.supplierNama : tx.customerNama)}</div>
                      ${tx.catatan ? `<div style="font-size:0.78rem; color:var(--muted);">${escapeHtml(tx.catatan)}</div>` : ''}
                    </td>
                    <td>${escapeHtml(tx.petugas)}</td>
                    <td class="text-center"><span class="badge badge-blue">${tx.items.length} jenis</span></td>
                    <td class="text-right font-mono"><strong>${formatRupiah(tx.total)}</strong></td>
                    <td class="text-right">
                      <button class="btn btn-sm btn-outline" data-tx-detail="${escapeHtml(tx.id)}">Lihat Nota</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filteredTx.map((tx) => `
              <div class="mobile-item-card">
                <div class="mobile-item-head">
                  <div>
                    <span style="font-size:0.76rem; color:var(--muted); font-weight:700;">${formatDate(tx.tanggal)}</span>
                    <div style="font-weight:700;">${escapeHtml(tx.nomor)}</div>
                  </div>
                  <span class="badge badge-blue">${tx.items.length} jenis</span>
                </div>
                <div style="font-size:0.88rem; font-weight:600;">${escapeHtml(isPurchase ? tx.supplierNama : tx.customerNama)}</div>
                ${tx.catatan ? `<div style="font-size:0.8rem; color:var(--muted);">${escapeHtml(tx.catatan)}</div>` : ''}
                <div style="display:flex; align-items:center; justify-content:space-between; padding-top:8px; border-top:1px dashed var(--border);">
                  <strong class="font-mono" style="color:var(--burgundy);">${formatRupiah(tx.total)}</strong>
                  <button class="btn btn-sm btn-outline" data-tx-detail="${escapeHtml(tx.id)}">Lihat Nota</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('tx-partner')?.addEventListener('change', (e) => {
      draftPartnerId = e.target.value;
    });
    document.getElementById('tx-date')?.addEventListener('change', (e) => {
      draftDate = e.target.value;
    });
    document.getElementById('tx-notes')?.addEventListener('input', (e) => {
      draftCatatan = e.target.value;
    });

    document.getElementById('tx-add-line')?.addEventListener('click', () => {
      const nextItem = isPurchase
        ? items[0]
        : (items.find((i) => i.stokAkhir > 0) || items[0]);
      if (!nextItem) return;
      draftLines.push({
        itemId: nextItem.id,
        qty: 1,
        harga: Number(nextItem[defaultPriceField] || 0)
      });
      render();
    });

    container.querySelectorAll('.tx-item-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = Number(e.target.getAttribute('data-idx'));
        const item = items.find((i) => i.id === e.target.value);
        if (item) {
          draftLines[idx].itemId = item.id;
          draftLines[idx].harga = Number(item[defaultPriceField] || 0);
        }
        render();
      });
    });

    container.querySelectorAll('.tx-qty-input').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.getAttribute('data-idx'));
        draftLines[idx].qty = Number(e.target.value || 0);
        const subEl = document.getElementById(`tx-subtotal-${idx}`);
        if (subEl) {
          subEl.textContent = formatRupiah(draftLines[idx].qty * draftLines[idx].harga);
        }
        updateTotalDisplay();
      });
    });

    if (!isPriceLocked) {
      container.querySelectorAll('.tx-price-input').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const idx = Number(e.target.getAttribute('data-idx'));
          draftLines[idx].harga = Number(e.target.value || 0);
          const subEl = document.getElementById(`tx-subtotal-${idx}`);
          if (subEl) {
            subEl.textContent = formatRupiah(draftLines[idx].qty * draftLines[idx].harga);
          }
          updateTotalDisplay();
        });
      });
    }

    container.querySelectorAll('.tx-remove-line').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (draftLines.length <= 1) return;
        const idx = Number(btn.getAttribute('data-idx'));
        draftLines.splice(idx, 1);
        render();
      });
    });

    document.getElementById('tx-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('tx-form-error');
      errEl.style.display = 'none';

      const payload = {
        [isPurchase ? 'supplierId' : 'customerId']: draftPartnerId,
        tanggal: draftDate,
        catatan: draftCatatan,
        items: draftLines.map((l) => ({
          itemId: l.itemId,
          qty: Number(l.qty),
          harga: Number(l.harga)
        }))
      };

      try {
        const res = isPurchase
          ? await api.createPurchase(user, payload)
          : await api.createSale(user, payload);
        const created = isPurchase ? res.purchase : res.sale;
        showToast(`Transaksi ${created.nomor} tersimpan & stok otomatis diperbarui.`, 'success');
        onDataUpdated(res.data);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });

    const searchInput = document.getElementById('tx-search');
    searchInput?.addEventListener('input', (e) => {
      search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('tx-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll('[data-tx-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-tx-detail');
        const found = transactions.find((t) => t.id === id);
        if (found) openDetailModal(found);
      });
    });
  }

  render();
}

export function renderPriceSettingView(container, { user, data, api, onDataUpdated }) {
  const items = data.items || [];
  const priceSettings = data.priceSettings || [];

  let search = '';
  let draftDate = todayIso();
  let draftCatatan = '';
  let draftLines = items.length > 0
    ? [{ itemId: items[0].id, hargaJualBaru: Number(items[0].hargaJual || 0) }]
    : [];

  function openPriceDocModal(doc) {
    openModal({
      title: `Dokumen Penetapan Harga Jual — ${doc.nomor}`,
      wide: true,
      bodyHtml: `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:12px; margin-bottom:16px; padding:14px; border-radius:12px; background:var(--surface-soft); border:1px solid var(--border);">
          <div>
            <span class="mobile-meta-label">No. Dokumen</span>
            <strong>${escapeHtml(doc.nomor)}</strong>
          </div>
          <div>
            <span class="mobile-meta-label">Tanggal Berlaku</span>
            <strong>${formatDate(doc.tanggal)}</strong>
          </div>
          <div>
            <span class="mobile-meta-label">Ditetapkan Oleh</span>
            <strong>${escapeHtml(doc.petugas)}</strong>
          </div>
          ${doc.catatan ? `<div style="grid-column:1 / -1;"><span class="mobile-meta-label">Catatan</span>${escapeHtml(doc.catatan)}</div>` : ''}
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Barang</th>
                <th class="text-right">Harga Beli</th>
                <th class="text-right">Harga Lama</th>
                <th class="text-right">Harga Jual Baru</th>
                <th class="text-right">Selisih</th>
              </tr>
            </thead>
            <tbody>
              ${doc.items.map((line) => `
                <tr>
                  <td>${escapeHtml(line.kode)}</td>
                  <td><strong>${escapeHtml(line.nama)}</strong></td>
                  <td class="text-right font-mono">${formatRupiah(line.hargaBeli)}</td>
                  <td class="text-right font-mono">${formatRupiah(line.hargaJualLama)}</td>
                  <td class="text-right font-mono"><strong>${formatRupiah(line.hargaJualBaru)}</strong></td>
                  <td class="text-right font-mono" style="color:${line.selisih >= 0 ? 'var(--emerald)' : 'var(--rose)'};">
                    ${line.selisih >= 0 ? '+' : ''}${formatRupiah(line.selisih)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline no-print" id="ps-print-btn">${ICONS.printer} Cetak</button>
        <button type="button" class="btn btn-primary no-print" id="ps-close-btn">Tutup</button>
      `,
      onMount: () => {
        document.getElementById('ps-close-btn')?.addEventListener('click', closeModal);
        document.getElementById('ps-print-btn')?.addEventListener('click', () => window.print());
      }
    });
  }

  function render() {
    const q = search.toLowerCase();
    const filtered = priceSettings.filter((doc) => {
      return !q ||
        doc.nomor.toLowerCase().includes(q) ||
        (doc.catatan || '').toLowerCase().includes(q) ||
        doc.items.some((l) => l.nama.toLowerCase().includes(q));
    });

    container.innerHTML = `
      <div class="card" style="margin-bottom: 20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Transaksi Penetapan Harga Jual Resmi</h2>
            <p class="card-subtitle">
              Harga jual yang ditetapkan di sini langsung berlaku pada Master Barang dan terkunci bagi Bagian Penjualan.
            </p>
          </div>
          <span class="badge badge-gold">${ICONS.crown} Wewenang Manajer Penjualan</span>
        </div>

        <form id="ps-create-form">
          <div class="form-grid" style="margin-bottom: 14px;">
            <div class="form-group">
              <label class="form-label" for="ps-date">Tanggal Berlaku *</label>
              <input class="input" id="ps-date" type="date" value="${escapeHtml(draftDate)}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="ps-notes">Keterangan Penetapan Harga</label>
              <input class="input" id="ps-notes" type="text" value="${escapeHtml(draftCatatan)}" placeholder="Contoh: Penyesuaian harga katalog akhir tahun" />
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:10px; flex-wrap:wrap;">
            <strong style="font-size:0.9rem;">Daftar Barang yang Ditetapkan Harganya</strong>
            <button type="button" class="btn btn-sm btn-outline" id="ps-add-line">${ICONS.plus} Tambah Barang</button>
          </div>

          <div class="tx-line-list">
            ${draftLines.map((line, idx) => {
              const item = items.find((i) => i.id === line.itemId);
              const hargaBeli = Number(item?.hargaBeli || 0);
              const hargaLama = Number(item?.hargaJual || 0);
              const hargaBaru = Number(line.hargaJualBaru || 0);
              const marginPct = hargaBeli > 0 ? Math.round(((hargaBaru - hargaBeli) / hargaBeli) * 100) : 0;
              return `
                <div class="tx-line-row price-set-row">
                  <div class="form-group">
                    <label class="form-label">Barang (Harga Beli: ${formatRupiah(hargaBeli)})</label>
                    <select class="select ps-item-select" data-idx="${idx}" required>
                      ${items.map((it) => `
                        <option value="${escapeHtml(it.id)}" ${line.itemId === it.id ? 'selected' : ''}>
                          ${escapeHtml(it.kode)} — ${escapeHtml(it.nama)}
                        </option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Harga Jual Lama</label>
                    <div class="input font-mono locked-price" style="display:flex; align-items:center;">${formatRupiah(hargaLama)}</div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Harga Jual Baru (Rp) *</label>
                    <input class="input ps-new-price" data-idx="${idx}" type="number" min="1" value="${hargaBaru}" required />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Margin vs Beli</label>
                    <div class="input font-mono" id="ps-margin-${idx}" style="background:#fff; display:flex; align-items:center; font-weight:700; color:${marginPct >= 0 ? 'var(--emerald)' : 'var(--rose)'};">
                      ${marginPct}%
                    </div>
                  </div>
                  <button type="button" class="btn btn-danger-soft ps-remove-line" data-idx="${idx}" ${draftLines.length <= 1 ? 'disabled' : ''}>&times;</button>
                </div>
              `;
            }).join('')}
          </div>

          <div id="ps-form-error" style="display:none; margin-top:12px; color:var(--rose); font-weight:600; font-size:0.88rem;"></div>

          <div class="tx-total-bar">
            <div>
              <div style="font-size:0.78rem; color:#cbd5e1;">Total Barang Diperbarui</div>
              <div class="tx-total-amount">${formatNumber(draftLines.length)} Produk</div>
            </div>
            <button type="submit" class="btn btn-gold" id="ps-submit-btn">
              ${ICONS.tag} Tetapkan Harga Jual Resmi
            </button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="toolbar">
          <div>
            <h3 class="card-title">Riwayat Penetapan Harga Jual</h3>
            <p class="card-subtitle">Menampilkan ${formatNumber(filtered.length)} dokumen penetapan harga</p>
          </div>
          <input class="input search-input" id="ps-search" type="search" placeholder="Cari nomor dokumen atau nama barang..." value="${escapeHtml(search)}" />
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">Belum ada riwayat penetapan harga jual.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>No. Dokumen</th>
                  <th>Tanggal</th>
                  <th>Manajer</th>
                  <th>Keterangan</th>
                  <th class="text-center">Produk</th>
                  <th class="text-right">Detail</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((doc) => `
                  <tr>
                    <td><strong>${escapeHtml(doc.nomor)}</strong></td>
                    <td>${formatDate(doc.tanggal)}</td>
                    <td>${escapeHtml(doc.petugas)}</td>
                    <td style="max-width:300px; font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(doc.catatan || '-')}</td>
                    <td class="text-center"><span class="badge badge-gold">${doc.items.length} item</span></td>
                    <td class="text-right">
                      <button class="btn btn-sm btn-outline" data-ps-detail="${escapeHtml(doc.id)}">Lihat Dokumen</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filtered.map((doc) => `
              <div class="mobile-item-card">
                <div class="mobile-item-head">
                  <div>
                    <span style="font-size:0.76rem; color:var(--muted);">${formatDate(doc.tanggal)}</span>
                    <div style="font-weight:700;">${escapeHtml(doc.nomor)}</div>
                  </div>
                  <span class="badge badge-gold">${doc.items.length} item</span>
                </div>
                <div style="font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(doc.catatan || 'Penetapan harga resmi')}</div>
                <div class="mobile-item-actions">
                  <button class="btn btn-sm btn-outline" data-ps-detail="${escapeHtml(doc.id)}">Lihat Dokumen</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('ps-date')?.addEventListener('change', (e) => {
      draftDate = e.target.value;
    });
    document.getElementById('ps-notes')?.addEventListener('input', (e) => {
      draftCatatan = e.target.value;
    });

    document.getElementById('ps-add-line')?.addEventListener('click', () => {
      const usedIds = new Set(draftLines.map((l) => l.itemId));
      const next = items.find((i) => !usedIds.has(i.id)) || items[0];
      if (!next) return;
      draftLines.push({ itemId: next.id, hargaJualBaru: Number(next.hargaJual || 0) });
      render();
    });

    container.querySelectorAll('.ps-item-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = Number(e.target.getAttribute('data-idx'));
        const item = items.find((i) => i.id === e.target.value);
        if (item) {
          draftLines[idx].itemId = item.id;
          draftLines[idx].hargaJualBaru = Number(item.hargaJual || 0);
        }
        render();
      });
    });

    container.querySelectorAll('.ps-new-price').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.getAttribute('data-idx'));
        const val = Number(e.target.value || 0);
        draftLines[idx].hargaJualBaru = val;
        const item = items.find((i) => i.id === draftLines[idx].itemId);
        const hargaBeli = Number(item?.hargaBeli || 0);
        const marginPct = hargaBeli > 0 ? Math.round(((val - hargaBeli) / hargaBeli) * 100) : 0;
        const marginEl = document.getElementById(`ps-margin-${idx}`);
        if (marginEl) {
          marginEl.textContent = `${marginPct}%`;
          marginEl.style.color = marginPct >= 0 ? 'var(--emerald)' : 'var(--rose)';
        }
      });
    });

    container.querySelectorAll('.ps-remove-line').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (draftLines.length <= 1) return;
        const idx = Number(btn.getAttribute('data-idx'));
        draftLines.splice(idx, 1);
        render();
      });
    });

    document.getElementById('ps-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('ps-form-error');
      errEl.style.display = 'none';
      try {
        const res = await api.createPriceSetting(user, {
          tanggal: draftDate,
          catatan: draftCatatan,
          items: draftLines
        });
        showToast(`Harga jual resmi ${res.priceSetting.nomor} berhasil ditetapkan.`, 'success');
        onDataUpdated(res.data);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });

    const searchInput = document.getElementById('ps-search');
    searchInput?.addEventListener('input', (e) => {
      search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('ps-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll('[data-ps-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const doc = priceSettings.find((d) => d.id === btn.getAttribute('data-ps-detail'));
        if (doc) openPriceDocModal(doc);
      });
    });
  }

  render();
}
