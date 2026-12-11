const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {
  APP_META,
  ROLES,
  USERS,
  createSeedData,
  loadDatabase,
  saveDatabase,
  sanitizeDbForRole,
  createItem,
  updateItem,
  deleteItem,
  createPartner,
  updatePartner,
  deletePartner,
  createPurchase,
  createSale,
  createPriceSetting
} = require('./lib/store');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Ukuran permintaan terlalu besar.'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Format JSON tidak valid.'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthContext(req) {
  const role = String(req.headers['x-user-role'] || '').trim().toLowerCase();
  const userId = String(req.headers['x-user-id'] || '').trim();
  const validRoles = [ROLES.PEMBELIAN, ROLES.PENJUALAN, ROLES.MANAJER_PENJUALAN];
  if (!validRoles.includes(role)) {
    return null;
  }
  const user = USERS.find((u) => u.id === userId && u.role === role) ||
    USERS.find((u) => u.role === role);
  return user ? { role: user.role, user } : null;
}

function buildItemMutations(db, itemId) {
  const item = db.items.find((i) => i.id === itemId);
  if (!item) return null;

  const events = [];
  for (const po of db.purchases) {
    for (const line of po.items) {
      if (line.itemId === itemId) {
        events.push({
          tanggal: po.tanggal,
          createdAt: po.createdAt || `${po.tanggal}T00:00:00.000Z`,
          jenis: 'Masuk',
          referensi: po.nomor,
          qtyMasuk: Number(line.qty),
          qtyKeluar: 0,
          keterangan: 'Transaksi Pembelian'
        });
      }
    }
  }
  for (const so of db.sales) {
    for (const line of so.items) {
      if (line.itemId === itemId) {
        events.push({
          tanggal: so.tanggal,
          createdAt: so.createdAt || `${so.tanggal}T00:00:00.000Z`,
          jenis: 'Keluar',
          referensi: so.nomor,
          qtyMasuk: 0,
          qtyKeluar: Number(line.qty),
          keterangan: 'Transaksi Penjualan'
        });
      }
    }
  }

  events.sort((a, b) => (a.tanggal + a.createdAt).localeCompare(b.tanggal + b.createdAt));

  let saldo = Number(item.stokAwal || 0);
  const rows = [
    {
      tanggal: '-',
      jenis: 'Saldo Awal',
      referensi: 'STOK-AWAL',
      qtyMasuk: 0,
      qtyKeluar: 0,
      saldo,
      keterangan: 'Persediaan awal tercatat'
    }
  ];

  for (const ev of events) {
    saldo = saldo + ev.qtyMasuk - ev.qtyKeluar;
    rows.push({
      tanggal: ev.tanggal,
      jenis: ev.jenis,
      referensi: ev.referensi,
      qtyMasuk: ev.qtyMasuk,
      qtyKeluar: ev.qtyKeluar,
      saldo,
      keterangan: ev.keterangan
    });
  }

  return { item, mutations: rows };
}

function createServer(options = {}) {
  const dbFilePath = options.dbFilePath || path.join(__dirname, 'data', 'elvora-db.json');
  const publicDir = options.publicDir || path.join(__dirname, 'public');

  // Pastikan database tersedia saat startup
  loadDatabase(dbFilePath);

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method.toUpperCase();

    try {
      // API Routes
      if (pathname.startsWith('/api/')) {
        if (pathname === '/api/health' && method === 'GET') {
          return sendJson(res, 200, { ok: true, meta: APP_META });
        }

        if (pathname === '/api/auth/users' && method === 'GET') {
          const demoUsers = USERS.map((u) => ({
            id: u.id,
            username: u.username,
            nama: u.nama,
            jabatan: u.jabatan,
            role: u.role,
            roleLabel: u.roleLabel
          }));
          return sendJson(res, 200, { users: demoUsers, meta: APP_META });
        }

        if (pathname === '/api/auth/login' && method === 'POST') {
          const body = await readJsonBody(req);
          const username = String(body.username || '').trim().toLowerCase();
          const password = String(body.password || '');
          const matched = USERS.find(
            (u) => u.username.toLowerCase() === username && u.password === password
          );
          if (!matched) {
            return sendJson(res, 401, { error: 'Username atau kata sandi tidak sesuai.' });
          }
          return sendJson(res, 200, {
            user: {
              id: matched.id,
              username: matched.username,
              nama: matched.nama,
              jabatan: matched.jabatan,
              role: matched.role,
              roleLabel: matched.roleLabel
            }
          });
        }

        // Semua endpoint data memerlukan identitas role
        const auth = getAuthContext(req);
        if (!auth) {
          return sendJson(res, 401, { error: 'Sesi pengguna tidak valid. Silakan login terlebih dahulu.' });
        }

        const db = loadDatabase(dbFilePath);

        if (pathname === '/api/data' && method === 'GET') {
          return sendJson(res, 200, sanitizeDbForRole(db, auth.role));
        }

        if (pathname === '/api/reset' && method === 'POST') {
          const fresh = createSeedData();
          saveDatabase(dbFilePath, fresh);
          return sendJson(res, 200, {
            message: 'Data contoh berhasil dipulihkan.',
            data: sanitizeDbForRole(fresh, auth.role)
          });
        }

        // Kartu mutasi stok (boleh diakses Bagian Pembelian dan Bagian Penjualan)
        if (pathname.startsWith('/api/stock-mutations/') && method === 'GET') {
          const itemId = decodeURIComponent(pathname.slice('/api/stock-mutations/'.length));
          const result = buildItemMutations(db, itemId);
          if (!result) {
            return sendJson(res, 404, { error: 'Barang tidak ditemukan.' });
          }
          return sendJson(res, 200, result);
        }

        // Master Barang (dapat diakses seluruh role; pengubahan harga jual diproteksi di store)
        if (pathname === '/api/barang' && method === 'POST') {
          const body = await readJsonBody(req);
          const item = createItem(db, body, auth.user);
          saveDatabase(dbFilePath, db);
          return sendJson(res, 201, { item, data: sanitizeDbForRole(db, auth.role) });
        }

        if (pathname.startsWith('/api/barang/')) {
          const itemId = decodeURIComponent(pathname.slice('/api/barang/'.length));
          if (method === 'PUT') {
            const body = await readJsonBody(req);
            const item = updateItem(db, itemId, body, auth.user);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { item, data: sanitizeDbForRole(db, auth.role) });
          }
          if (method === 'DELETE') {
            deleteItem(db, itemId);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { ok: true, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        // Master Supplier (hanya Bagian Pembelian)
        if (pathname === '/api/supplier' || pathname.startsWith('/api/supplier/')) {
          if (auth.role !== ROLES.PEMBELIAN) {
            return sendJson(res, 403, { error: 'Akses ditolak. Master Supplier hanya untuk Bagian Pembelian.' });
          }
          if (pathname === '/api/supplier' && method === 'POST') {
            const body = await readJsonBody(req);
            const supplier = createPartner(db.suppliers, 'SUP', 'supplier', body);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 201, { supplier, data: sanitizeDbForRole(db, auth.role) });
          }
          const supId = decodeURIComponent(pathname.slice('/api/supplier/'.length));
          if (method === 'PUT') {
            const body = await readJsonBody(req);
            const supplier = updatePartner(db.suppliers, supId, 'Supplier', body);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { supplier, data: sanitizeDbForRole(db, auth.role) });
          }
          if (method === 'DELETE') {
            deletePartner(db.suppliers, supId, 'Supplier', db.purchases, 'supplierId');
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { ok: true, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        // Master Customer (Bagian Penjualan & Manajer Penjualan)
        if (pathname === '/api/customer' || pathname.startsWith('/api/customer/')) {
          if (auth.role !== ROLES.PENJUALAN && auth.role !== ROLES.MANAJER_PENJUALAN) {
            return sendJson(res, 403, { error: 'Akses ditolak. Master Customer hanya untuk tim Penjualan.' });
          }
          if (pathname === '/api/customer' && method === 'POST') {
            const body = await readJsonBody(req);
            const customer = createPartner(db.customers, 'CUS', 'customer', body);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 201, { customer, data: sanitizeDbForRole(db, auth.role) });
          }
          const cusId = decodeURIComponent(pathname.slice('/api/customer/'.length));
          if (method === 'PUT') {
            const body = await readJsonBody(req);
            const customer = updatePartner(db.customers, cusId, 'Customer', body);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { customer, data: sanitizeDbForRole(db, auth.role) });
          }
          if (method === 'DELETE') {
            deletePartner(db.customers, cusId, 'Customer', db.sales, 'customerId');
            saveDatabase(dbFilePath, db);
            return sendJson(res, 200, { ok: true, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        // Transaksi Penetapan Harga Jual (HANYA Manajer Penjualan)
        if (pathname === '/api/penetapan-harga') {
          if (auth.role !== ROLES.MANAJER_PENJUALAN) {
            return sendJson(res, 403, { error: 'Akses ditolak. Transaksi penetapan harga jual hanya dapat diakses oleh Manajer Penjualan.' });
          }
          if (method === 'GET') {
            return sendJson(res, 200, { priceSettings: sanitizeDbForRole(db, auth.role).priceSettings });
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const priceSetting = createPriceSetting(db, body, auth.user);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 201, { priceSetting, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        // Transaksi Pembelian (HANYA Bagian Pembelian)
        if (pathname === '/api/pembelian') {
          if (auth.role !== ROLES.PEMBELIAN) {
            return sendJson(res, 403, { error: 'Akses ditolak. Transaksi dan laporan pembelian hanya dapat diakses oleh Bagian Pembelian.' });
          }
          if (method === 'GET') {
            return sendJson(res, 200, { purchases: sanitizeDbForRole(db, auth.role).purchases });
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const purchase = createPurchase(db, body, auth.user);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 201, { purchase, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        // Transaksi Penjualan (Bagian Penjualan & Manajer Penjualan)
        if (pathname === '/api/penjualan') {
          if (auth.role !== ROLES.PENJUALAN && auth.role !== ROLES.MANAJER_PENJUALAN) {
            return sendJson(res, 403, { error: 'Akses ditolak. Transaksi dan laporan penjualan hanya dapat diakses oleh Bagian Penjualan dan Manajer Penjualan.' });
          }
          if (method === 'GET') {
            return sendJson(res, 200, { sales: sanitizeDbForRole(db, auth.role).sales });
          }
          if (method === 'POST') {
            const body = await readJsonBody(req);
            const sale = createSale(db, body, auth.user);
            saveDatabase(dbFilePath, db);
            return sendJson(res, 201, { sale, data: sanitizeDbForRole(db, auth.role) });
          }
        }

        return sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
      }

      // Static Files
      let reqPath = pathname === '/' ? '/index.html' : pathname;
      reqPath = path.posix.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      const filePath = path.join(publicDir, reqPath);

      if (!filePath.startsWith(publicDir)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        return fs.createReadStream(filePath).pipe(res);
      }

      // SPA Fallback
      const indexFile = path.join(publicDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return fs.createReadStream(indexFile).pipe(res);
      }

      res.writeHead(404);
      res.end('Not Found');
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Terjadi kesalahan pada server.' });
    }
  });
}

function getLanUrls(port) {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';
  const server = createServer();
  server.listen(port, host, () => {
    console.log(`\n==================================================`);
    console.log(`  ${APP_META.fullName}`);
    console.log(`  Version: ${APP_META.version} | Author: ${APP_META.author}`);
    console.log(`==================================================`);
    console.log(`  Lokal      : http://localhost:${port}`);
    for (const lanUrl of getLanUrls(port)) {
      console.log(`  Smartphone : ${lanUrl}`);
    }
    console.log(`==================================================\n`);
  });
}

module.exports = { createServer };

