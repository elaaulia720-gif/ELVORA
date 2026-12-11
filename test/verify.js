const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server');

function invokeServer(server, route, options = {}, role = null) {
  return new Promise((resolve, reject) => {
    const req = new EventEmitter();
    req.url = route;
    req.method = options.method || 'GET';
    req.headers = {
      host: 'localhost:3000',
      'content-type': 'application/json',
      ...(options.headers || {})
    };
    if (role) {
      req.headers['x-user-role'] = role;
      req.headers['x-user-id'] = role === 'pembelian'
        ? 'USR-001'
        : role === 'manajer_penjualan'
          ? 'USR-003'
          : 'USR-002';
    }
    req.destroy = () => {};

    const chunks = [];
    let statusCode = 200;
    const res = {
      writeHead(code) {
        statusCode = code;
      },
      write(chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        const raw = Buffer.concat(chunks).toString('utf8');
        let body = raw;
        try {
          body = JSON.parse(raw);
        } catch {
          // Non-JSON response
        }
        resolve({ status: statusCode, body });
      },
      on() { return this; },
      once() { return this; },
      emit() { return true; }
    };

    try {
      server.emit('request', req, res);
      process.nextTick(() => {
        if (options.body) {
          req.emit('data', Buffer.from(options.body));
        }
        req.emit('end');
      });
    } catch (err) {
      reject(err);
    }
  });
}

async function run() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'elvora-test-'));
  const dbPath = path.join(tempDir, 'test-db.json');
  const server = createServer({ dbFilePath: dbPath });

  try {
    // 1. Health & meta check
    const health = await invokeServer(server, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.meta.name, 'ELVORA');
    assert.equal(health.body.meta.author, 'Ela Aulia');
    assert.equal(health.body.meta.version, '2026.001');

    // 2. Login simulation for all 3 roles
    const loginPembelian = await invokeServer(server, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'pembelian', password: '123' })
    });
    assert.equal(loginPembelian.status, 200);
    assert.equal(loginPembelian.body.user.role, 'pembelian');

    const loginPenjualan = await invokeServer(server, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'penjualan', password: '123' })
    });
    assert.equal(loginPenjualan.status, 200);
    assert.equal(loginPenjualan.body.user.role, 'penjualan');

    const loginManajer = await invokeServer(server, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'manajer', password: '123' })
    });
    assert.equal(loginManajer.status, 200);
    assert.equal(loginManajer.body.user.role, 'manajer_penjualan');

    const loginFail = await invokeServer(server, '/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'manajer', password: 'salah' })
    });
    assert.equal(loginFail.status, 401);

    // 3. Role isolation checks
    const dataPembelian = await invokeServer(server, '/api/data', {}, 'pembelian');
    assert.equal(dataPembelian.status, 200);
    assert.ok(Array.isArray(dataPembelian.body.suppliers));
    assert.ok(Array.isArray(dataPembelian.body.purchases));
    assert.equal(dataPembelian.body.sales, undefined);
    assert.equal(dataPembelian.body.customers, undefined);

    const dataPenjualan = await invokeServer(server, '/api/data', {}, 'penjualan');
    assert.equal(dataPenjualan.status, 200);
    assert.ok(Array.isArray(dataPenjualan.body.customers));
    assert.ok(Array.isArray(dataPenjualan.body.sales));
    assert.equal(dataPenjualan.body.purchases, undefined);
    assert.equal(dataPenjualan.body.suppliers, undefined);

    const dataManajer = await invokeServer(server, '/api/data', {}, 'manajer_penjualan');
    assert.equal(dataManajer.status, 200);
    assert.ok(Array.isArray(dataManajer.body.priceSettings));
    assert.ok(Array.isArray(dataManajer.body.sales));
    assert.ok(Array.isArray(dataManajer.body.customers));
    assert.equal(dataManajer.body.purchases, undefined);
    assert.equal(dataManajer.body.suppliers, undefined);

    // Cross-role 403 enforcement
    assert.equal((await invokeServer(server, '/api/penjualan', {}, 'pembelian')).status, 403);
    assert.equal((await invokeServer(server, '/api/customer', { method: 'POST', body: '{}' }, 'pembelian')).status, 403);
    assert.equal((await invokeServer(server, '/api/penetapan-harga', {}, 'pembelian')).status, 403);
    assert.equal((await invokeServer(server, '/api/penetapan-harga', {}, 'penjualan')).status, 403);
    assert.equal((await invokeServer(server, '/api/pembelian', {}, 'penjualan')).status, 403);
    assert.equal((await invokeServer(server, '/api/pembelian', {}, 'manajer_penjualan')).status, 403);
    assert.equal((await invokeServer(server, '/api/supplier', { method: 'POST', body: '{}' }, 'manajer_penjualan')).status, 403);

    // 4. Stock consistency on seed data
    for (const row of dataPembelian.body.stockReport) {
      assert.equal(
        row.stokAkhir,
        row.stokAwal + row.totalMasuk - row.totalKeluar,
        `Stok tidak konsisten untuk ${row.kode}`
      );
    }

    // 5. Manajer Penjualan sets selling price via Transaksi Penetapan Harga Jual
    const setPriceRes = await invokeServer(
      server,
      '/api/penetapan-harga',
      {
        method: 'POST',
        body: JSON.stringify({
          tanggal: '2026-12-11',
          catatan: 'Kenaikan harga katalog akhir tahun',
          items: [{ itemId: 'BRG-001', hargaJualBaru: 9500000 }]
        })
      },
      'manajer_penjualan'
    );
    assert.equal(setPriceRes.status, 201);
    const updatedBrg1 = setPriceRes.body.data.items.find((i) => i.kode === 'BRG-001');
    assert.equal(updatedBrg1.hargaJual, 9500000);

    // 6. Bagian Penjualan cannot change established selling price on Master Barang or Penjualan
    const forbidMasterPrice = await invokeServer(
      server,
      '/api/barang/BRG-001',
      {
        method: 'PUT',
        body: JSON.stringify({ hargaJual: 9000000 })
      },
      'penjualan'
    );
    assert.equal(forbidMasterPrice.status, 400);

    const forbidSalePrice = await invokeServer(
      server,
      '/api/penjualan',
      {
        method: 'POST',
        body: JSON.stringify({
          customerId: 'CUS-001',
          tanggal: '2026-12-11',
          items: [{ itemId: 'BRG-001', qty: 1, harga: 9000000 }]
        })
      },
      'penjualan'
    );
    assert.equal(forbidSalePrice.status, 400);

    // Bagian Penjualan selling at official price succeeds & updates stock
    const validSaleByStaff = await invokeServer(
      server,
      '/api/penjualan',
      {
        method: 'POST',
        body: JSON.stringify({
          customerId: 'CUS-001',
          tanggal: '2026-12-11',
          items: [{ itemId: 'BRG-001', qty: 1, harga: 9500000 }]
        })
      },
      'penjualan'
    );
    assert.equal(validSaleByStaff.status, 201);
    assert.equal(validSaleByStaff.body.sale.total, 9500000);

    // 7. Manajer Penjualan can also perform Transaksi Penjualan
    const saleByManager = await invokeServer(
      server,
      '/api/penjualan',
      {
        method: 'POST',
        body: JSON.stringify({
          customerId: 'CUS-002',
          tanggal: '2026-12-11',
          items: [{ itemId: 'BRG-001', qty: 1, harga: 9500000 }]
        })
      },
      'manajer_penjualan'
    );
    assert.equal(saleByManager.status, 201);

    // 8. Purchase increases stock automatically across all roles
    const createPo = await invokeServer(
      server,
      '/api/pembelian',
      {
        method: 'POST',
        body: JSON.stringify({
          supplierId: 'SUP-004',
          tanggal: '2026-12-11',
          items: [{ itemId: 'BRG-008', qty: 5, harga: 640000 }]
        })
      },
      'pembelian'
    );
    assert.equal(createPo.status, 201);

    const afterPoManajer = await invokeServer(server, '/api/data', {}, 'manajer_penjualan');
    const routerAfterPo = afterPoManajer.body.stockReport.find((i) => i.kode === 'BRG-008');
    assert.equal(routerAfterPo.stokAkhir, 5);

    // 9. Selling out-of-stock or excess qty blocked
    const exceedSale = await invokeServer(
      server,
      '/api/penjualan',
      {
        method: 'POST',
        body: JSON.stringify({
          customerId: 'CUS-001',
          tanggal: '2026-12-11',
          items: [{ itemId: 'BRG-008', qty: 99, harga: 850000 }]
        })
      },
      'penjualan'
    );
    assert.equal(exceedSale.status, 400);

    console.log('SEMUA PENGUJIAN ELVORA BERHASIL (SELURUH 3 ROLE, PENETAPAN HARGA, KUNCI HARGA, & STOK LULUS)');
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error('PENGUJIAN GAGAL:', err);
  process.exit(1);
});
