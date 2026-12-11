import {
  ICONS,
  closeModal,
  escapeHtml,
  formatNumber,
  formatRupiah,
  openModal,
  showToast,
  statusBadgeHtml
} from '../utils.js';

export function renderBarangView(container, { user, data, api, onDataUpdated, onOpenMutations }) {
  const items = data.items || [];
  const categories = [...new Set(items.map((i) => i.kategori))].sort();

  let search = '';
  let catFilter = '';
  let statusFilter = '';

  function openItemModal(existing = null) {
    const isEdit = Boolean(existing);
    const canEditSellingPrice = user.role === 'manajer_penjualan' || !isEdit;
    openModal({
      title: isEdit ? `Ubah Barang (${existing.kode})` : 'Tambah Barang Baru',
      bodyHtml: `
        <form id="item-form" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="item-kode">Kode Barang</label>
            <input class="input" id="item-kode" value="${escapeHtml(existing?.kode || '')}" placeholder="Otomatis jika dikosongkan" ${isEdit ? 'readonly' : ''} />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-kategori">Kategori *</label>
            <input class="input" id="item-kategori" list="elvora-cat-list" value="${escapeHtml(existing?.kategori || 'Elektronik')}" required />
            <datalist id="elvora-cat-list">
              ${categories.map((c) => `<option value="${escapeHtml(c)}"></option>`).join('')}
              <option value="Elektronik"></option>
              <option value="Aksesoris IT"></option>
              <option value="Perlengkapan Kantor"></option>
            </datalist>
          </div>
          <div class="form-group full">
            <label class="form-label" for="item-nama">Nama Barang *</label>
            <input class="input" id="item-nama" value="${escapeHtml(existing?.nama || '')}" placeholder="Contoh: Monitor LED 27 Inch" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-satuan">Satuan *</label>
            <input class="input" id="item-satuan" value="${escapeHtml(existing?.satuan || 'Unit')}" placeholder="Unit / Pcs / Rim / Box" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-stok-min">Stok Minimum *</label>
            <input class="input" id="item-stok-min" type="number" min="0" value="${Number(existing?.stokMinimum ?? 5)}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-harga-beli">Harga Beli (Rp) *</label>
            <input class="input" id="item-harga-beli" type="number" min="0" value="${Number(existing?.hargaBeli ?? 0)}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-harga-jual">
              Harga Jual (Rp) * ${!canEditSellingPrice ? '<span style="color:var(--burgundy); font-size:0.74rem;">(Ditetapkan Manajer)</span>' : ''}
            </label>
            <input class="input ${!canEditSellingPrice ? 'locked-price' : ''}" id="item-harga-jual" type="number" min="0" value="${Number(existing?.hargaJual ?? 0)}" ${!canEditSellingPrice ? 'readonly' : ''} required />
          </div>
          <div class="form-group">
            <label class="form-label" for="item-stok-awal">Stok Awal</label>
            <input class="input" id="item-stok-awal" type="number" min="0" value="${Number(existing?.stokAwal ?? 0)}" required />
          </div>
          <div id="item-form-err" class="form-group full" style="display:none; color:var(--rose); font-size:0.84rem; font-weight:600;"></div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="item-cancel-btn">Batal</button>
        <button type="submit" form="item-form" class="btn btn-primary">${isEdit ? 'Simpan Perubahan' : 'Simpan Barang'}</button>
      `,
      onMount: () => {
        document.getElementById('item-cancel-btn')?.addEventListener('click', closeModal);
        document.getElementById('item-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = document.getElementById('item-form-err');
          errEl.style.display = 'none';
          const payload = {
            kode: document.getElementById('item-kode').value.trim(),
            nama: document.getElementById('item-nama').value.trim(),
            kategori: document.getElementById('item-kategori').value.trim(),
            satuan: document.getElementById('item-satuan').value.trim(),
            stokMinimum: Number(document.getElementById('item-stok-min').value),
            hargaBeli: Number(document.getElementById('item-harga-beli').value),
            hargaJual: Number(document.getElementById('item-harga-jual').value),
            stokAwal: Number(document.getElementById('item-stok-awal').value)
          };
          try {
            const res = isEdit
              ? await api.updateItem(user, existing.id, payload)
              : await api.createItem(user, payload);
            closeModal();
            showToast(isEdit ? 'Data barang berhasil diperbarui.' : 'Barang baru berhasil ditambahkan.', 'success');
            onDataUpdated(res.data);
          } catch (err) {
            errEl.textContent = err.message;
            errEl.style.display = 'block';
          }
        });
      }
    });
  }

  function render() {
    const q = search.toLowerCase();
    const filtered = (data.items || []).filter((item) => {
      const matchText = !q ||
        item.kode.toLowerCase().includes(q) ||
        item.nama.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      const matchCat = !catFilter || item.kategori === catFilter;
      const matchStatus = !statusFilter || item.status === statusFilter;
      return matchText && matchCat && matchStatus;
    });

    container.innerHTML = `
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-filters">
            <input class="input search-input" id="barang-search" type="search" placeholder="Cari kode atau nama barang..." value="${escapeHtml(search)}" />
            <select class="select" id="barang-cat-filter" style="max-width:190px;">
              <option value="">Semua Kategori</option>
              ${categories.map((c) => `<option value="${escapeHtml(c)}" ${catFilter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
            <select class="select" id="barang-status-filter" style="max-width:160px;">
              <option value="">Semua Status</option>
              <option value="Aman" ${statusFilter === 'Aman' ? 'selected' : ''}>Aman</option>
              <option value="Menipis" ${statusFilter === 'Menipis' ? 'selected' : ''}>Menipis</option>
              <option value="Habis" ${statusFilter === 'Habis' ? 'selected' : ''}>Habis</option>
            </select>
          </div>
          <button class="btn btn-primary" id="btn-add-barang">${ICONS.plus} Tambah Barang</button>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">Tidak ada data barang yang sesuai dengan filter.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Barang</th>
                  <th>Kategori</th>
                  <th class="text-right">Harga Beli</th>
                  <th class="text-right">Harga Jual</th>
                  <th class="text-right">Stok</th>
                  <th>Status</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((item) => `
                  <tr>
                    <td><strong>${escapeHtml(item.kode)}</strong></td>
                    <td>
                      <div style="font-weight:600;">${escapeHtml(item.nama)}</div>
                      <div style="font-size:0.78rem; color:var(--muted);">Min. stok: ${formatNumber(item.stokMinimum)} ${escapeHtml(item.satuan)}</div>
                    </td>
                    <td>${escapeHtml(item.kategori)}</td>
                    <td class="text-right font-mono">${formatRupiah(item.hargaBeli)}</td>
                    <td class="text-right font-mono">${formatRupiah(item.hargaJual)}</td>
                    <td class="text-right"><strong>${formatNumber(item.stokAkhir)}</strong> ${escapeHtml(item.satuan)}</td>
                    <td>${statusBadgeHtml(item.status)}</td>
                    <td class="text-right">
                      <div style="display:inline-flex; gap:6px;">
                        <button class="btn btn-sm btn-outline" data-mutasi="${escapeHtml(item.id)}">Mutasi</button>
                        <button class="btn btn-sm btn-outline" data-edit="${escapeHtml(item.id)}">Ubah</button>
                        <button class="btn btn-sm btn-danger-soft" data-del="${escapeHtml(item.id)}">Hapus</button>
                      </div>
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
                    <div style="font-weight:700; font-size:0.98rem;">${escapeHtml(item.nama)}</div>
                  </div>
                  ${statusBadgeHtml(item.status)}
                </div>
                <div class="mobile-item-meta">
                  <div><span class="mobile-meta-label">Stok Tersedia</span><strong>${formatNumber(item.stokAkhir)} ${escapeHtml(item.satuan)}</strong></div>
                  <div><span class="mobile-meta-label">Stok Minimum</span>${formatNumber(item.stokMinimum)} ${escapeHtml(item.satuan)}</div>
                  <div><span class="mobile-meta-label">Harga Beli</span>${formatRupiah(item.hargaBeli)}</div>
                  <div><span class="mobile-meta-label">Harga Jual</span>${formatRupiah(item.hargaJual)}</div>
                </div>
                <div class="mobile-item-actions">
                  <button class="btn btn-sm btn-outline" data-mutasi="${escapeHtml(item.id)}">Kartu Stok</button>
                  <button class="btn btn-sm btn-outline" data-edit="${escapeHtml(item.id)}">Ubah</button>
                  <button class="btn btn-sm btn-danger-soft" data-del="${escapeHtml(item.id)}">Hapus</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    const searchInput = document.getElementById('barang-search');
    searchInput?.addEventListener('input', (e) => {
      search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('barang-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('barang-cat-filter')?.addEventListener('change', (e) => {
      catFilter = e.target.value;
      render();
    });

    document.getElementById('barang-status-filter')?.addEventListener('change', (e) => {
      statusFilter = e.target.value;
      render();
    });

    document.getElementById('btn-add-barang')?.addEventListener('click', () => openItemModal(null));

    container.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = (data.items || []).find((i) => i.id === btn.getAttribute('data-edit'));
        if (found) openItemModal(found);
      });
    });

    container.querySelectorAll('[data-mutasi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onOpenMutations(btn.getAttribute('data-mutasi'));
      });
    });

    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del');
        const found = (data.items || []).find((i) => i.id === id);
        if (!found || !window.confirm(`Hapus barang "${found.nama}"?`)) return;
        try {
          const res = await api.deleteItem(user, id);
          showToast('Barang berhasil dihapus.', 'success');
          onDataUpdated(res.data);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  render();
}

export function renderPartnerView(container, { kind, title, label, list, user, api, onDataUpdated }) {
  let search = '';

  function openPartnerModal(existing = null) {
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? `Ubah ${label} (${existing.kode})` : `Tambah ${label} Baru`,
      bodyHtml: `
        <form id="partner-form" class="form-grid">
          <div class="form-group">
            <label class="form-label" for="partner-kode">Kode ${label}</label>
            <input class="input" id="partner-kode" value="${escapeHtml(existing?.kode || '')}" placeholder="Otomatis jika dikosongkan" ${isEdit ? 'readonly' : ''} />
          </div>
          <div class="form-group">
            <label class="form-label" for="partner-kontak">Nama PIC / Kontak</label>
            <input class="input" id="partner-kontak" value="${escapeHtml(existing?.kontak || '')}" placeholder="Nama penanggung jawab" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="partner-nama">Nama ${label} *</label>
            <input class="input" id="partner-nama" value="${escapeHtml(existing?.nama || '')}" placeholder="Nama perusahaan atau toko" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="partner-telepon">Telepon / WhatsApp *</label>
            <input class="input" id="partner-telepon" value="${escapeHtml(existing?.telepon || '')}" placeholder="021-xxxxxxx / 08xx" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="partner-email">Email</label>
            <input class="input" id="partner-email" type="email" value="${escapeHtml(existing?.email || '')}" placeholder="nama@perusahaan.id" />
          </div>
          <div class="form-group full">
            <label class="form-label" for="partner-alamat">Alamat</label>
            <textarea class="textarea" id="partner-alamat" placeholder="Alamat lengkap">${escapeHtml(existing?.alamat || '')}</textarea>
          </div>
          <div id="partner-form-err" class="form-group full" style="display:none; color:var(--rose); font-size:0.84rem; font-weight:600;"></div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-outline" id="partner-cancel-btn">Batal</button>
        <button type="submit" form="partner-form" class="btn btn-primary">${isEdit ? 'Simpan Perubahan' : `Simpan ${label}`}</button>
      `,
      onMount: () => {
        document.getElementById('partner-cancel-btn')?.addEventListener('click', closeModal);
        document.getElementById('partner-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = document.getElementById('partner-form-err');
          errEl.style.display = 'none';
          const payload = {
            kode: document.getElementById('partner-kode').value.trim(),
            nama: document.getElementById('partner-nama').value.trim(),
            kontak: document.getElementById('partner-kontak').value.trim(),
            telepon: document.getElementById('partner-telepon').value.trim(),
            email: document.getElementById('partner-email').value.trim(),
            alamat: document.getElementById('partner-alamat').value.trim()
          };
          try {
            const res = isEdit
              ? await api.updatePartner(user, kind, existing.id, payload)
              : await api.createPartner(user, kind, payload);
            closeModal();
            showToast(isEdit ? `Data ${label.toLowerCase()} diperbarui.` : `${label} baru ditambahkan.`, 'success');
            onDataUpdated(res.data);
          } catch (err) {
            errEl.textContent = err.message;
            errEl.style.display = 'block';
          }
        });
      }
    });
  }

  function render() {
    const q = search.toLowerCase();
    const filtered = (list || []).filter((p) => {
      return !q ||
        p.kode.toLowerCase().includes(q) ||
        p.nama.toLowerCase().includes(q) ||
        (p.kontak || '').toLowerCase().includes(q) ||
        (p.alamat || '').toLowerCase().includes(q);
    });

    container.innerHTML = `
      <div class="card">
        <div class="toolbar">
          <div class="toolbar-filters">
            <input class="input search-input" id="partner-search" type="search" placeholder="Cari kode, nama, kontak, atau alamat..." value="${escapeHtml(search)}" />
          </div>
          <button class="btn btn-primary" id="btn-add-partner">${ICONS.plus} Tambah ${escapeHtml(label)}</button>
        </div>

        ${filtered.length === 0 ? `
          <div class="empty-state">Belum ada data ${escapeHtml(label.toLowerCase())} yang sesuai.</div>
        ` : `
          <div class="desktop-table-wrap table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama ${escapeHtml(label)}</th>
                  <th>Kontak PIC</th>
                  <th>Telepon &amp; Email</th>
                  <th>Alamat</th>
                  <th class="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((p) => `
                  <tr>
                    <td><strong>${escapeHtml(p.kode)}</strong></td>
                    <td><strong>${escapeHtml(p.nama)}</strong></td>
                    <td>${escapeHtml(p.kontak || '-')}</td>
                    <td>
                      <div>${escapeHtml(p.telepon)}</div>
                      <div style="font-size:0.78rem; color:var(--muted);">${escapeHtml(p.email || '-')}</div>
                    </td>
                    <td style="max-width:260px;">${escapeHtml(p.alamat || '-')}</td>
                    <td class="text-right">
                      <div style="display:inline-flex; gap:6px;">
                        <button class="btn btn-sm btn-outline" data-edit-partner="${escapeHtml(p.id)}">Ubah</button>
                        <button class="btn btn-sm btn-danger-soft" data-del-partner="${escapeHtml(p.id)}">Hapus</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-card-list">
            ${filtered.map((p) => `
              <div class="mobile-item-card">
                <div class="mobile-item-head">
                  <div>
                    <span style="font-size:0.76rem; color:var(--muted); font-weight:700;">${escapeHtml(p.kode)}</span>
                    <div style="font-weight:700; font-size:0.98rem;">${escapeHtml(p.nama)}</div>
                  </div>
                </div>
                <div class="mobile-item-meta">
                  <div><span class="mobile-meta-label">Kontak PIC</span>${escapeHtml(p.kontak || '-')}</div>
                  <div><span class="mobile-meta-label">Telepon</span>${escapeHtml(p.telepon)}</div>
                  <div style="grid-column:1 / -1;"><span class="mobile-meta-label">Email</span>${escapeHtml(p.email || '-')}</div>
                  <div style="grid-column:1 / -1;"><span class="mobile-meta-label">Alamat</span>${escapeHtml(p.alamat || '-')}</div>
                </div>
                <div class="mobile-item-actions">
                  <button class="btn btn-sm btn-outline" data-edit-partner="${escapeHtml(p.id)}">Ubah</button>
                  <button class="btn btn-sm btn-danger-soft" data-del-partner="${escapeHtml(p.id)}">Hapus</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('partner-search')?.addEventListener('input', (e) => {
      search = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const restored = document.getElementById('partner-search');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(pos, pos);
      }
    });

    document.getElementById('btn-add-partner')?.addEventListener('click', () => openPartnerModal(null));

    container.querySelectorAll('[data-edit-partner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = list.find((p) => p.id === btn.getAttribute('data-edit-partner'));
        if (found) openPartnerModal(found);
      });
    });

    container.querySelectorAll('[data-del-partner]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-partner');
        const found = list.find((p) => p.id === id);
        if (!found || !window.confirm(`Hapus ${label.toLowerCase()} "${found.nama}"?`)) return;
        try {
          const res = await api.deletePartner(user, kind, id);
          showToast(`${label} berhasil dihapus.`, 'success');
          onDataUpdated(res.data);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  render();
}

