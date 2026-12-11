import { ELVORA_CREST_SVG, ICONS, glitterLayerHtml } from '../utils.js';

export function renderLoginView(root, { onLogin }) {
  root.innerHTML = `
    <div class="login-shell">
      ${glitterLayerHtml(18)}
      <div class="login-wrapper">
        <div class="login-hero">
          ${glitterLayerHtml(12)}
          <div>
            <div class="brand-lockup">
              <div class="brand-crest floating-crest">${ELVORA_CREST_SVG}</div>
              <div>
                <div class="brand-name">ELVORA</div>
                <div class="brand-tagline">Elegant Inventory &amp; Trading Management</div>
              </div>
            </div>

            <div class="hero-copy" style="margin-top: 26px;">
              <h1>Kendali Persediaan, Harga Jual, dan Transaksi dalam Harmoni Elegan.</h1>
              <p>
                Terintegrasi secara otomatis antara Bagian Pembelian, Manajer Penjualan, dan Bagian Penjualan untuk akurasi stok serta kepastian harga resmi.
              </p>
            </div>
          </div>

          <div class="hero-features">
            <div class="hero-feature">
              ${ICONS.cartIn}
              <div>
                <strong>Bagian Pembelian</strong>
                <span>Master Barang, Master Supplier, Transaksi &amp; Laporan Pembelian, serta Laporan Stok.</span>
              </div>
            </div>
            <div class="hero-feature">
              ${ICONS.crown}
              <div>
                <strong>Manajer Penjualan</strong>
                <span>Transaksi Penetapan Harga Jual resmi, serta Transaksi &amp; Laporan Penjualan.</span>
              </div>
            </div>
            <div class="hero-feature">
              ${ICONS.cartOut}
              <div>
                <strong>Bagian Penjualan</strong>
                <span>Transaksi &amp; Laporan Penjualan dengan harga jual resmi terkunci, plus Laporan Stok.</span>
              </div>
            </div>
          </div>

          <div class="hero-meta">
            <span>Author: <strong>Ela Aulia</strong></span>
            <span>Version: <strong>2026.001</strong></span>
          </div>
        </div>

        <div class="login-panel">
          <div>
            <h2>Simulasi Login Role</h2>
            <p class="subtitle">Pilih peran pengguna di bawah ini atau masuk dengan username &amp; sandi.</p>
          </div>

          <div class="role-quick-grid">
            <button type="button" class="role-card-btn" data-quick-role="pembelian">
              <span class="role-badge">${ICONS.truck} Pembelian</span>
              <strong>Raka Pratama</strong>
              <span>User: <code>pembelian</code> &bull; <code>123</code></span>
            </button>
            <button type="button" class="role-card-btn manager" data-quick-role="manajer">
              <span class="role-badge">${ICONS.crown} Manajer</span>
              <strong>Aurelia Wijaya</strong>
              <span>User: <code>manajer</code> &bull; <code>123</code></span>
            </button>
            <button type="button" class="role-card-btn sales" data-quick-role="penjualan">
              <span class="role-badge">${ICONS.cartOut} Penjualan</span>
              <strong>Sinta Maharani</strong>
              <span>User: <code>penjualan</code> &bull; <code>123</code></span>
            </button>
          </div>

          <div class="divider-label">atau masuk manual</div>

          <form id="login-form" class="form-grid" style="grid-template-columns: 1fr;">
            <div class="form-group">
              <label class="form-label" for="login-username">Username</label>
              <input class="input" id="login-username" name="username" type="text" placeholder="pembelian / manajer / penjualan" autocomplete="username" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="login-password">Kata Sandi</label>
              <input class="input" id="login-password" name="password" type="password" placeholder="Masukkan kata sandi (123)" autocomplete="current-password" required />
            </div>
            <div id="login-error" style="display:none; color: var(--rose); font-size: 0.85rem; font-weight: 600;"></div>
            <button type="submit" class="btn btn-primary" id="login-submit-btn">Masuk ke ELVORA</button>
          </form>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const errBox = document.getElementById('login-error');

  async function attemptLogin(username, password) {
    errBox.style.display = 'none';
    try {
      await onLogin(username, password);
    } catch (err) {
      errBox.textContent = err.message || 'Gagal masuk.';
      errBox.style.display = 'block';
    }
  }

  root.querySelectorAll('[data-quick-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-quick-role');
      attemptLogin(role, '123');
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    attemptLogin(username, password);
  });
}
