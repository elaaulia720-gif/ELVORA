const fs = require('node:fs');
const path = require('node:path');

const APP_META = {
  name: 'ELVORA',
  fullName: 'ELVORA – Elegant Inventory & Trading Management',
  author: 'Ela Aulia',
  version: '2026.001'
};

const ROLES = {
  PEMBELIAN: 'pembelian',
  PENJUALAN: 'penjualan',
  MANAJER_PENJUALAN: 'manajer_penjualan'
};

const USERS = [
  {
    id: 'USR-001',
    username: 'pembelian',
    password: '123',
    nama: 'Raka Pratama',
    jabatan: 'Kepala Bagian Pembelian',
    role: ROLES.PEMBELIAN,
    roleLabel: 'Bagian Pembelian'
  },
  {
    id: 'USR-002',
    username: 'penjualan',
    password: '123',
    nama: 'Sinta Maharani',
    jabatan: 'Staf Bagian Penjualan',
    role: ROLES.PENJUALAN,
    roleLabel: 'Bagian Penjualan'
  },
  {
    id: 'USR-003',
    username: 'manajer',
    password: '123',
    nama: 'Aurelia Wijaya',
    jabatan: 'Manajer Penjualan',
    role: ROLES.MANAJER_PENJUALAN,
    roleLabel: 'Manajer Penjualan'
  }
];

function createSeedData() {
  const suppliers = [
    {
      id: 'SUP-001',
      kode: 'SUP-001',
      nama: 'PT Nusantara Elektronik Sejahtera',
      kontak: 'Budi Santoso',
      telepon: '021-5550192',
      email: 'order@nusantara-elektronik.co.id',
      alamat: 'Jl. Mangga Dua Raya No. 45, Jakarta Pusat'
    },
    {
      id: 'SUP-002',
      kode: 'SUP-002',
      nama: 'PT Sinar Aksesoris Teknologi',
      kontak: 'Dewi Lestari',
      telepon: '031-8432110',
      email: 'sales@sinartek.id',
      alamat: 'Jl. Basuki Rahmat No. 88, Surabaya'
    },
    {
      id: 'SUP-003',
      kode: 'SUP-003',
      nama: 'CV Prima Office Supplies',
      kontak: 'Hendra Wijaya',
      telepon: '022-4209871',
      email: 'cs@primaoffice.co.id',
      alamat: 'Jl. Asia Afrika No. 112, Bandung'
    },
    {
      id: 'SUP-004',
      kode: 'SUP-004',
      nama: 'UD Karya Mandiri Jaringan',
      kontak: 'Arif Rahman',
      telepon: '024-7612340',
      email: 'arif@karyamandiri.net',
      alamat: 'Jl. Pandanaran No. 29, Semarang'
    }
  ];

  const customers = [
    {
      id: 'CUS-001',
      kode: 'CUS-001',
      nama: 'Toko Maju Jaya Digital',
      kontak: 'Andi Kurniawan',
      telepon: '021-6298811',
      email: 'pembelian@majujayadigital.id',
      alamat: 'Jl. Gajah Mada No. 19, Jakarta Barat'
    },
    {
      id: 'CUS-002',
      kode: 'CUS-002',
      nama: 'PT Cipta Solusi Bisnis',
      kontak: 'Nadia Putri',
      telepon: '021-5314409',
      email: 'procurement@ciptasolusi.co.id',
      alamat: 'BSD Green Office Park Blok C2, Tangerang'
    },
    {
      id: 'CUS-003',
      kode: 'CUS-003',
      nama: 'CV Anugerah Kreatif',
      kontak: 'Dimas Saputra',
      telepon: '0274-512908',
      email: 'dimas@anugerahkreatif.id',
      alamat: 'Jl. Kaliurang KM 6, Yogyakarta'
    },
    {
      id: 'CUS-004',
      kode: 'CUS-004',
      nama: 'Koperasi Sejahtera Bersama',
      kontak: 'Ratna Sari',
      telepon: '021-8890123',
      email: 'logistik@koperasisejahtera.org',
      alamat: 'Jl. Ahmad Yani No. 74, Bekasi'
    }
  ];

  const items = [
    {
      id: 'BRG-001',
      kode: 'BRG-001',
      nama: 'Laptop Bisnis Pro 14"',
      kategori: 'Elektronik',
      satuan: 'Unit',
      hargaBeli: 7800000,
      hargaJual: 9250000,
      hargaJualUpdatedAt: '2026-12-01',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 8,
      stokMinimum: 5,
      stok: 8
    },
    {
      id: 'BRG-002',
      kode: 'BRG-002',
      nama: 'Monitor IPS 24" Full HD',
      kategori: 'Elektronik',
      satuan: 'Unit',
      hargaBeli: 1650000,
      hargaJual: 2100000,
      hargaJualUpdatedAt: '2026-12-01',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 10,
      stokMinimum: 6,
      stok: 10
    },
    {
      id: 'BRG-003',
      kode: 'BRG-003',
      nama: 'Keyboard Mekanikal Wireless',
      kategori: 'Aksesoris IT',
      satuan: 'Pcs',
      hargaBeli: 380000,
      hargaJual: 520000,
      hargaJualUpdatedAt: '2026-12-01',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 15,
      stokMinimum: 8,
      stok: 15
    },
    {
      id: 'BRG-004',
      kode: 'BRG-004',
      nama: 'Mouse Ergonomis Silent',
      kategori: 'Aksesoris IT',
      satuan: 'Pcs',
      hargaBeli: 145000,
      hargaJual: 225000,
      hargaJualUpdatedAt: '2026-12-01',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 12,
      stokMinimum: 10,
      stok: 12
    },
    {
      id: 'BRG-005',
      kode: 'BRG-005',
      nama: 'Printer Laser Monokrom',
      kategori: 'Perlengkapan Kantor',
      satuan: 'Unit',
      hargaBeli: 2150000,
      hargaJual: 2680000,
      hargaJualUpdatedAt: '2026-12-01',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 5,
      stokMinimum: 4,
      stok: 5
    },
    {
      id: 'BRG-006',
      kode: 'BRG-006',
      nama: 'Kertas HVS A4 80gsm',
      kategori: 'Perlengkapan Kantor',
      satuan: 'Rim',
      hargaBeli: 48000,
      hargaJual: 62000,
      hargaJualUpdatedAt: '2026-12-02',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 40,
      stokMinimum: 25,
      stok: 40
    },
    {
      id: 'BRG-007',
      kode: 'BRG-007',
      nama: 'SSD NVMe 1TB Gen4',
      kategori: 'Aksesoris IT',
      satuan: 'Unit',
      hargaBeli: 920000,
      hargaJual: 1240000,
      hargaJualUpdatedAt: '2026-12-02',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 6,
      stokMinimum: 5,
      stok: 6
    },
    {
      id: 'BRG-008',
      kode: 'BRG-008',
      nama: 'Router Wi-Fi 6 Dual Band',
      kategori: 'Elektronik',
      satuan: 'Unit',
      hargaBeli: 640000,
      hargaJual: 850000,
      hargaJualUpdatedAt: '2026-12-02',
      hargaJualUpdatedBy: 'Aurelia Wijaya',
      stokAwal: 4,
      stokMinimum: 4,
      stok: 4
    }
  ];

  const priceSettings = [
    {
      id: 'HJ-202612-001',
      nomor: 'HJ-202612-001',
      tanggal: '2026-12-01',
      petugas: 'Aurelia Wijaya',
      catatan: 'Penetapan harga jual standar katalog periode Desember 2026',
      items: [
        { itemId: 'BRG-001', kode: 'BRG-001', nama: 'Laptop Bisnis Pro 14"', satuan: 'Unit', hargaBeli: 7800000, hargaJualLama: 9100000, hargaJualBaru: 9250000, selisih: 150000 },
        { itemId: 'BRG-002', kode: 'BRG-002', nama: 'Monitor IPS 24" Full HD', satuan: 'Unit', hargaBeli: 1650000, hargaJualLama: 2050000, hargaJualBaru: 2100000, selisih: 50000 },
        { itemId: 'BRG-003', kode: 'BRG-003', nama: 'Keyboard Mekanikal Wireless', satuan: 'Pcs', hargaBeli: 380000, hargaJualLama: 500000, hargaJualBaru: 520000, selisih: 20000 },
        { itemId: 'BRG-004', kode: 'BRG-004', nama: 'Mouse Ergonomis Silent', satuan: 'Pcs', hargaBeli: 145000, hargaJualLama: 210000, hargaJualBaru: 225000, selisih: 15000 },
        { itemId: 'BRG-005', kode: 'BRG-005', nama: 'Printer Laser Monokrom', satuan: 'Unit', hargaBeli: 2150000, hargaJualLama: 2600000, hargaJualBaru: 2680000, selisih: 80000 }
      ],
      createdAt: '2026-12-01T08:00:00.000Z'
    },
    {
      id: 'HJ-202612-002',
      nomor: 'HJ-202612-002',
      tanggal: '2026-12-02',
      petugas: 'Aurelia Wijaya',
      catatan: 'Penyesuaian harga jual perlengkapan kantor, SSD, & router',
      items: [
        { itemId: 'BRG-006', kode: 'BRG-006', nama: 'Kertas HVS A4 80gsm', satuan: 'Rim', hargaBeli: 48000, hargaJualLama: 60000, hargaJualBaru: 62000, selisih: 2000 },
        { itemId: 'BRG-007', kode: 'BRG-007', nama: 'SSD NVMe 1TB Gen4', satuan: 'Unit', hargaBeli: 920000, hargaJualLama: 1200000, hargaJualBaru: 1240000, selisih: 40000 },
        { itemId: 'BRG-008', kode: 'BRG-008', nama: 'Router Wi-Fi 6 Dual Band', satuan: 'Unit', hargaBeli: 640000, hargaJualLama: 820000, hargaJualBaru: 850000, selisih: 30000 }
      ],
      createdAt: '2026-12-02T08:30:00.000Z'
    }
  ];

  const purchases = [
    {
      id: 'PO-202612-001',
      nomor: 'PO-202612-001',
      tanggal: '2026-12-01',
      supplierId: 'SUP-001',
      supplierNama: 'PT Nusantara Elektronik Sejahtera',
      petugas: 'Raka Pratama',
      catatan: 'Pengadaan stok perangkat utama awal Desember',
      items: [
        { itemId: 'BRG-001', kode: 'BRG-001', nama: 'Laptop Bisnis Pro 14"', satuan: 'Unit', qty: 10, harga: 7800000, subtotal: 78000000 },
        { itemId: 'BRG-002', kode: 'BRG-002', nama: 'Monitor IPS 24" Full HD', satuan: 'Unit', qty: 12, harga: 1650000, subtotal: 19800000 }
      ],
      total: 97800000,
      createdAt: '2026-12-01T09:15:00.000Z'
    },
    {
      id: 'PO-202612-002',
      nomor: 'PO-202612-002',
      tanggal: '2026-12-03',
      supplierId: 'SUP-002',
      supplierNama: 'PT Sinar Aksesoris Teknologi',
      petugas: 'Raka Pratama',
      catatan: 'Restok aksesoris input wireless',
      items: [
        { itemId: 'BRG-003', kode: 'BRG-003', nama: 'Keyboard Mekanikal Wireless', satuan: 'Pcs', qty: 20, harga: 380000, subtotal: 7600000 },
        { itemId: 'BRG-004', kode: 'BRG-004', nama: 'Mouse Ergonomis Silent', satuan: 'Pcs', qty: 25, harga: 145000, subtotal: 3625000 }
      ],
      total: 11225000,
      createdAt: '2026-12-03T10:30:00.000Z'
    },
    {
      id: 'PO-202612-003',
      nomor: 'PO-202612-003',
      tanggal: '2026-12-05',
      supplierId: 'SUP-003',
      supplierNama: 'CV Prima Office Supplies',
      petugas: 'Raka Pratama',
      catatan: 'Pengadaan printer & kertas kantor',
      items: [
        { itemId: 'BRG-005', kode: 'BRG-005', nama: 'Printer Laser Monokrom', satuan: 'Unit', qty: 6, harga: 2150000, subtotal: 12900000 },
        { itemId: 'BRG-006', kode: 'BRG-006', nama: 'Kertas HVS A4 80gsm', satuan: 'Rim', qty: 60, harga: 48000, subtotal: 2880000 }
      ],
      total: 15780000,
      createdAt: '2026-12-05T13:45:00.000Z'
    },
    {
      id: 'PO-202612-004',
      nomor: 'PO-202612-004',
      tanggal: '2026-12-07',
      supplierId: 'SUP-001',
      supplierNama: 'PT Nusantara Elektronik Sejahtera',
      petugas: 'Raka Pratama',
      catatan: 'Tambahan unit laptop & SSD NVMe',
      items: [
        { itemId: 'BRG-001', kode: 'BRG-001', nama: 'Laptop Bisnis Pro 14"', satuan: 'Unit', qty: 5, harga: 7800000, subtotal: 39000000 },
        { itemId: 'BRG-007', kode: 'BRG-007', nama: 'SSD NVMe 1TB Gen4', satuan: 'Unit', qty: 10, harga: 920000, subtotal: 9200000 }
      ],
      total: 48200000,
      createdAt: '2026-12-07T11:20:00.000Z'
    },
    {
      id: 'PO-202612-005',
      nomor: 'PO-202612-005',
      tanggal: '2026-12-09',
      supplierId: 'SUP-004',
      supplierNama: 'UD Karya Mandiri Jaringan',
      petugas: 'Raka Pratama',
      catatan: 'Pengadaan router jaringan & kertas tambahan',
      items: [
        { itemId: 'BRG-008', kode: 'BRG-008', nama: 'Router Wi-Fi 6 Dual Band', satuan: 'Unit', qty: 8, harga: 640000, subtotal: 5120000 },
        { itemId: 'BRG-006', kode: 'BRG-006', nama: 'Kertas HVS A4 80gsm', satuan: 'Rim', qty: 40, harga: 48000, subtotal: 1920000 }
      ],
      total: 7040000,
      createdAt: '2026-12-09T14:10:00.000Z'
    }
  ];

  const sales = [
    {
      id: 'SO-202612-001',
      nomor: 'SO-202612-001',
      tanggal: '2026-12-02',
      customerId: 'CUS-001',
      customerNama: 'Toko Maju Jaya Digital',
      petugas: 'Sinta Maharani',
      catatan: 'Pengiriman paket workstation korporat',
      items: [
        { itemId: 'BRG-001', kode: 'BRG-001', nama: 'Laptop Bisnis Pro 14"', satuan: 'Unit', qty: 6, harga: 9250000, hargaBeli: 7800000, subtotal: 55500000 },
        { itemId: 'BRG-002', kode: 'BRG-002', nama: 'Monitor IPS 24" Full HD', satuan: 'Unit', qty: 5, harga: 2100000, hargaBeli: 1650000, subtotal: 10500000 },
        { itemId: 'BRG-007', kode: 'BRG-007', nama: 'SSD NVMe 1TB Gen4', satuan: 'Unit', qty: 6, harga: 1240000, hargaBeli: 920000, subtotal: 7440000 }
      ],
      total: 73440000,
      createdAt: '2026-12-02T15:00:00.000Z'
    },
    {
      id: 'SO-202612-002',
      nomor: 'SO-202612-002',
      tanggal: '2026-12-04',
      customerId: 'CUS-002',
      customerNama: 'PT Cipta Solusi Bisnis',
      petugas: 'Sinta Maharani',
      catatan: 'Kebutuhan divisi operasional kantor baru',
      items: [
        { itemId: 'BRG-003', kode: 'BRG-003', nama: 'Keyboard Mekanikal Wireless', satuan: 'Pcs', qty: 12, harga: 520000, hargaBeli: 380000, subtotal: 6240000 },
        { itemId: 'BRG-004', kode: 'BRG-004', nama: 'Mouse Ergonomis Silent', satuan: 'Pcs', qty: 15, harga: 225000, hargaBeli: 145000, subtotal: 3375000 },
        { itemId: 'BRG-006', kode: 'BRG-006', nama: 'Kertas HVS A4 80gsm', satuan: 'Rim', qty: 50, harga: 62000, hargaBeli: 48000, subtotal: 3100000 }
      ],
      total: 12715000,
      createdAt: '2026-12-04T11:40:00.000Z'
    },
    {
      id: 'SO-202612-003',
      nomor: 'SO-202612-003',
      tanggal: '2026-12-06',
      customerId: 'CUS-003',
      customerNama: 'CV Anugerah Kreatif',
      petugas: 'Sinta Maharani',
      catatan: 'Upgrade ruang studio & jaringan kantor',
      items: [
        { itemId: 'BRG-002', kode: 'BRG-002', nama: 'Monitor IPS 24" Full HD', satuan: 'Unit', qty: 4, harga: 2100000, hargaBeli: 1650000, subtotal: 8400000 },
        { itemId: 'BRG-005', kode: 'BRG-005', nama: 'Printer Laser Monokrom', satuan: 'Unit', qty: 4, harga: 2680000, hargaBeli: 2150000, subtotal: 10720000 },
        { itemId: 'BRG-008', kode: 'BRG-008', nama: 'Router Wi-Fi 6 Dual Band', satuan: 'Unit', qty: 7, harga: 850000, hargaBeli: 640000, subtotal: 5950000 }
      ],
      total: 25070000,
      createdAt: '2026-12-06T16:15:00.000Z'
    },
    {
      id: 'SO-202612-004',
      nomor: 'SO-202612-004',
      tanggal: '2026-12-08',
      customerId: 'CUS-004',
      customerNama: 'Koperasi Sejahtera Bersama',
      petugas: 'Sinta Maharani',
      catatan: 'Order rutin anggota & administrasi',
      items: [
        { itemId: 'BRG-001', kode: 'BRG-001', nama: 'Laptop Bisnis Pro 14"', satuan: 'Unit', qty: 3, harga: 9250000, hargaBeli: 7800000, subtotal: 27750000 },
        { itemId: 'BRG-004', kode: 'BRG-004', nama: 'Mouse Ergonomis Silent', satuan: 'Pcs', qty: 14, harga: 225000, hargaBeli: 145000, subtotal: 3150000 },
        { itemId: 'BRG-006', kode: 'BRG-006', nama: 'Kertas HVS A4 80gsm', satuan: 'Rim', qty: 30, harga: 62000, hargaBeli: 48000, subtotal: 1860000 }
      ],
      total: 32760000,
      createdAt: '2026-12-08T09:50:00.000Z'
    },
    {
      id: 'SO-202612-005',
      nomor: 'SO-202612-005',
      tanggal: '2026-12-10',
      customerId: 'CUS-002',
      customerNama: 'PT Cipta Solusi Bisnis',
      petugas: 'Sinta Maharani',
      catatan: 'Pengadaan tahap 2 proyek cabang Bekasi',
      items: [
        { itemId: 'BRG-003', kode: 'BRG-003', nama: 'Keyboard Mekanikal Wireless', satuan: 'Pcs', qty: 8, harga: 520000, hargaBeli: 380000, subtotal: 4160000 },
        { itemId: 'BRG-005', kode: 'BRG-005', nama: 'Printer Laser Monokrom', satuan: 'Unit', qty: 5, harga: 2680000, hargaBeli: 2150000, subtotal: 13400000 },
        { itemId: 'BRG-007', kode: 'BRG-007', nama: 'SSD NVMe 1TB Gen4', satuan: 'Unit', qty: 4, harga: 1240000, hargaBeli: 920000, subtotal: 4960000 },
        { itemId: 'BRG-008', kode: 'BRG-008', nama: 'Router Wi-Fi 6 Dual Band', satuan: 'Unit', qty: 5, harga: 850000, hargaBeli: 640000, subtotal: 4250000 }
      ],
      total: 26770000,
      createdAt: '2026-12-10T14:35:00.000Z'
    }
  ];

  const db = {
    meta: APP_META,
    suppliers,
    customers,
    items,
    priceSettings,
    purchases,
    sales
  };

  recalculateStocks(db);
  return db;
}

function recalculateStocks(db) {
  const masukMap = new Map();
  const keluarMap = new Map();

  for (const po of db.purchases) {
    for (const line of po.items) {
      masukMap.set(line.itemId, (masukMap.get(line.itemId) || 0) + Number(line.qty || 0));
    }
  }

  for (const so of db.sales) {
    for (const line of so.items) {
      keluarMap.set(line.itemId, (keluarMap.get(line.itemId) || 0) + Number(line.qty || 0));
    }
  }

  for (const item of db.items) {
    const masuk = masukMap.get(item.id) || 0;
    const keluar = keluarMap.get(item.id) || 0;
    item.stok = Number(item.stokAwal || 0) + masuk - keluar;
  }
}

function getStockStatus(stok, stokMinimum) {
  if (stok <= 0) return 'Habis';
  if (stok <= stokMinimum) return 'Menipis';
  return 'Aman';
}

function getStockReport(db) {
  const masukMap = new Map();
  const keluarMap = new Map();

  for (const po of db.purchases) {
    for (const line of po.items) {
      masukMap.set(line.itemId, (masukMap.get(line.itemId) || 0) + Number(line.qty || 0));
    }
  }
  for (const so of db.sales) {
    for (const line of so.items) {
      keluarMap.set(line.itemId, (keluarMap.get(line.itemId) || 0) + Number(line.qty || 0));
    }
  }

  return db.items.map((item) => {
    const totalMasuk = masukMap.get(item.id) || 0;
    const totalKeluar = keluarMap.get(item.id) || 0;
    const stokAkhir = Number(item.stokAwal || 0) + totalMasuk - totalKeluar;
    const status = getStockStatus(stokAkhir, Number(item.stokMinimum || 0));
    return {
      ...item,
      totalMasuk,
      totalKeluar,
      stokAkhir,
      nilaiPersediaan: stokAkhir * Number(item.hargaBeli || 0),
      nilaiJualPotensial: stokAkhir * Number(item.hargaJual || 0),
      status
    };
  });
}

function nextSequenceId(list, prefix, padLength = 3) {
  let maxNum = 0;
  const regex = new RegExp(`^${prefix}-(\\d+)$`);
  for (const row of list) {
    const match = String(row.kode || row.id || '').match(regex);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = String(maxNum + 1).padStart(padLength, '0');
  return `${prefix}-${next}`;
}

function nextTransactionNumber(list, prefix, dateStr) {
  const ym = (dateStr || '2026-12-11').slice(0, 7).replace('-', '');
  const fullPrefix = `${prefix}-${ym}-`;
  let maxNum = 0;
  for (const row of list) {
    if (String(row.nomor || '').startsWith(fullPrefix)) {
      const n = Number(String(row.nomor).slice(fullPrefix.length));
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return `${fullPrefix}${String(maxNum + 1).padStart(3, '0')}`;
}

function loadDatabase(dbFilePath) {
  if (!fs.existsSync(dbFilePath)) {
    const seed = createSeedData();
    saveDatabase(dbFilePath, seed);
    return seed;
  }
  const raw = fs.readFileSync(dbFilePath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.priceSettings)) {
    parsed.priceSettings = createSeedData().priceSettings;
  }
  recalculateStocks(parsed);
  return parsed;
}

function saveDatabase(dbFilePath, db) {
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tempPath = `${dbFilePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, dbFilePath);
}

function sanitizeDbForRole(db, role) {
  const stockReport = getStockReport(db);
  const base = {
    meta: APP_META,
    items: stockReport,
    stockReport
  };
  if (role === ROLES.PEMBELIAN) {
    return {
      ...base,
      suppliers: db.suppliers,
      purchases: [...db.purchases].sort((a, b) => (b.tanggal + b.createdAt).localeCompare(a.tanggal + a.createdAt))
    };
  }
  if (role === ROLES.PENJUALAN) {
    return {
      ...base,
      customers: db.customers,
      sales: [...db.sales].sort((a, b) => (b.tanggal + b.createdAt).localeCompare(a.tanggal + a.createdAt))
    };
  }
  if (role === ROLES.MANAJER_PENJUALAN) {
    return {
      ...base,
      customers: db.customers,
      sales: [...db.sales].sort((a, b) => (b.tanggal + b.createdAt).localeCompare(a.tanggal + a.createdAt)),
      priceSettings: [...(db.priceSettings || [])].sort((a, b) => (b.tanggal + b.createdAt).localeCompare(a.tanggal + a.createdAt))
    };
  }
  return null;
}

function createItem(db, payload, user) {
  const nama = String(payload.nama || '').trim();
  const kategori = String(payload.kategori || 'Umum').trim();
  const satuan = String(payload.satuan || 'Unit').trim();
  const hargaBeli = Number(payload.hargaBeli);
  const hargaJual = Number(payload.hargaJual);
  const stokAwal = Number(payload.stokAwal ?? 0);
  const stokMinimum = Number(payload.stokMinimum ?? 5);

  if (!nama) throw new Error('Nama barang wajib diisi.');
  if (Number.isNaN(hargaBeli) || hargaBeli < 0) throw new Error('Harga beli tidak valid.');
  if (Number.isNaN(hargaJual) || hargaJual < 0) throw new Error('Harga jual tidak valid.');
  if (Number.isNaN(stokAwal) || stokAwal < 0) throw new Error('Stok awal tidak boleh negatif.');
  if (Number.isNaN(stokMinimum) || stokMinimum < 0) throw new Error('Stok minimum tidak boleh negatif.');

  const kodeInput = String(payload.kode || '').trim().toUpperCase();
  const kode = kodeInput || nextSequenceId(db.items, 'BRG');
  if (db.items.some((i) => i.kode.toUpperCase() === kode)) {
    throw new Error(`Kode barang ${kode} sudah digunakan.`);
  }

  const item = {
    id: kode,
    kode,
    nama,
    kategori,
    satuan,
    hargaBeli,
    hargaJual,
    hargaJualUpdatedAt: new Date().toISOString().slice(0, 10),
    hargaJualUpdatedBy: user?.nama || 'Sistem',
    stokAwal,
    stokMinimum,
    stok: stokAwal
  };
  db.items.push(item);
  recalculateStocks(db);
  return item;
}

function updateItem(db, itemId, payload, user) {
  const item = db.items.find((i) => i.id === itemId);
  if (!item) throw new Error('Barang tidak ditemukan.');

  const nama = String(payload.nama ?? item.nama).trim();
  const kategori = String(payload.kategori ?? item.kategori).trim();
  const satuan = String(payload.satuan ?? item.satuan).trim();
  const hargaBeli = Number(payload.hargaBeli ?? item.hargaBeli);
  const hargaJual = payload.hargaJual !== undefined ? Number(payload.hargaJual) : item.hargaJual;
  const stokMinimum = Number(payload.stokMinimum ?? item.stokMinimum);
  const stokAwal = payload.stokAwal !== undefined ? Number(payload.stokAwal) : item.stokAwal;

  if (!nama) throw new Error('Nama barang wajib diisi.');
  if (Number.isNaN(hargaBeli) || hargaBeli < 0) throw new Error('Harga beli tidak valid.');
  if (Number.isNaN(hargaJual) || hargaJual < 0) throw new Error('Harga jual tidak valid.');
  if (Number.isNaN(stokAwal) || stokAwal < 0) throw new Error('Stok awal tidak boleh negatif.');
  if (Number.isNaN(stokMinimum) || stokMinimum < 0) throw new Error('Stok minimum tidak boleh negatif.');

  if (hargaJual !== Number(item.hargaJual) && user?.role !== ROLES.MANAJER_PENJUALAN) {
    throw new Error('Akses ditolak: Hanya Manajer Penjualan yang berwenang mengubah harga jual yang telah ditetapkan.');
  }

  const prevStokAwal = item.stokAwal;
  item.stokAwal = stokAwal;
  recalculateStocks(db);
  if (item.stok < 0) {
    item.stokAwal = prevStokAwal;
    recalculateStocks(db);
    throw new Error('Stok awal tidak dapat dikurangi karena transaksi penjualan yang ada melebihi stok.');
  }

  item.nama = nama;
  item.kategori = kategori;
  item.satuan = satuan;
  item.hargaBeli = hargaBeli;
  if (hargaJual !== Number(item.hargaJual)) {
    item.hargaJual = hargaJual;
    item.hargaJualUpdatedAt = new Date().toISOString().slice(0, 10);
    item.hargaJualUpdatedBy = user?.nama || 'Manajer Penjualan';
  }
  item.stokMinimum = stokMinimum;
  return item;
}

function deleteItem(db, itemId) {
  const usedInPurchase = db.purchases.some((p) => p.items.some((l) => l.itemId === itemId));
  const usedInSale = db.sales.some((s) => s.items.some((l) => l.itemId === itemId));
  if (usedInPurchase || usedInSale) {
    throw new Error('Barang tidak dapat dihapus karena sudah tercatat pada riwayat transaksi.');
  }
  const idx = db.items.findIndex((i) => i.id === itemId);
  if (idx === -1) throw new Error('Barang tidak ditemukan.');
  db.items.splice(idx, 1);
}

function createPartner(list, prefix, label, payload) {
  const nama = String(payload.nama || '').trim();
  const kontak = String(payload.kontak || '').trim();
  const telepon = String(payload.telepon || '').trim();
  const email = String(payload.email || '').trim();
  const alamat = String(payload.alamat || '').trim();

  if (!nama) throw new Error(`Nama ${label} wajib diisi.`);
  if (!telepon) throw new Error(`Nomor telepon ${label} wajib diisi.`);

  const kodeInput = String(payload.kode || '').trim().toUpperCase();
  const kode = kodeInput || nextSequenceId(list, prefix);
  if (list.some((p) => p.kode.toUpperCase() === kode)) {
    throw new Error(`Kode ${label} ${kode} sudah digunakan.`);
  }

  const record = { id: kode, kode, nama, kontak, telepon, email, alamat };
  list.push(record);
  return record;
}

function updatePartner(list, id, label, payload) {
  const record = list.find((p) => p.id === id);
  if (!record) throw new Error(`${label} tidak ditemukan.`);
  const nama = String(payload.nama ?? record.nama).trim();
  const telepon = String(payload.telepon ?? record.telepon).trim();
  if (!nama) throw new Error(`Nama ${label} wajib diisi.`);
  if (!telepon) throw new Error(`Nomor telepon ${label} wajib diisi.`);

  record.nama = nama;
  record.kontak = String(payload.kontak ?? record.kontak).trim();
  record.telepon = telepon;
  record.email = String(payload.email ?? record.email).trim();
  record.alamat = String(payload.alamat ?? record.alamat).trim();
  return record;
}

function deletePartner(list, id, label, transactions, fieldName) {
  if (transactions.some((t) => t[fieldName] === id)) {
    throw new Error(`${label} tidak dapat dihapus karena memiliki riwayat transaksi.`);
  }
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`${label} tidak ditemukan.`);
  list.splice(idx, 1);
}

function createPurchase(db, payload, user) {
  const supplier = db.suppliers.find((s) => s.id === payload.supplierId);
  if (!supplier) throw new Error('Pilih supplier yang valid.');

  const tanggal = String(payload.tanggal || new Date().toISOString().slice(0, 10));
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) throw new Error('Tambahkan minimal 1 barang dalam transaksi pembelian.');

  const lines = [];
  let total = 0;

  for (const line of rawItems) {
    const item = db.items.find((i) => i.id === line.itemId);
    if (!item) throw new Error('Barang pada daftar pembelian tidak ditemukan.');
    const qty = Number(line.qty);
    const harga = Number(line.harga ?? item.hargaBeli);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Jumlah (qty) untuk ${item.nama} harus berupa bilangan bulat positif.`);
    }
    if (Number.isNaN(harga) || harga < 0) {
      throw new Error(`Harga beli untuk ${item.nama} tidak valid.`);
    }
    const subtotal = qty * harga;
    total += subtotal;
    lines.push({
      itemId: item.id,
      kode: item.kode,
      nama: item.nama,
      satuan: item.satuan,
      qty,
      harga,
      subtotal
    });
  }

  const nomor = nextTransactionNumber(db.purchases, 'PO', tanggal);
  const purchase = {
    id: nomor,
    nomor,
    tanggal,
    supplierId: supplier.id,
    supplierNama: supplier.nama,
    petugas: user?.nama || 'Bagian Pembelian',
    catatan: String(payload.catatan || '').trim(),
    items: lines,
    total,
    createdAt: new Date().toISOString()
  };

  db.purchases.push(purchase);
  recalculateStocks(db);
  return purchase;
}

function createSale(db, payload, user) {
  const customer = db.customers.find((c) => c.id === payload.customerId);
  if (!customer) throw new Error('Pilih customer yang valid.');

  const tanggal = String(payload.tanggal || new Date().toISOString().slice(0, 10));
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) throw new Error('Tambahkan minimal 1 barang dalam transaksi penjualan.');

  const requestedQtyMap = new Map();
  for (const line of rawItems) {
    const item = db.items.find((i) => i.id === line.itemId);
    if (!item) throw new Error('Barang pada daftar penjualan tidak ditemukan.');
    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Jumlah (qty) untuk ${item.nama} harus berupa bilangan bulat positif.`);
    }
    requestedQtyMap.set(item.id, (requestedQtyMap.get(item.id) || 0) + qty);
  }

  for (const [itemId, totalQty] of requestedQtyMap.entries()) {
    const item = db.items.find((i) => i.id === itemId);
    if (totalQty > item.stok) {
      throw new Error(`Stok ${item.nama} tidak mencukupi (tersedia: ${item.stok} ${item.satuan}, diminta: ${totalQty}).`);
    }
  }

  const lines = [];
  let total = 0;

  for (const line of rawItems) {
    const item = db.items.find((i) => i.id === line.itemId);
    const qty = Number(line.qty);
    const establishedPrice = Number(item.hargaJual);
    const submittedPrice = line.harga !== undefined ? Number(line.harga) : establishedPrice;

    // Bagian Penjualan tidak diperbolehkan mengubah harga jual yang ditetapkan Manajer Penjualan
    if (user?.role === ROLES.PENJUALAN && submittedPrice !== establishedPrice) {
      throw new Error(
        `Bagian Penjualan tidak diperbolehkan mengubah harga jual ${item.nama} (${establishedPrice.toLocaleString('id-ID')}) yang telah ditetapkan Manajer Penjualan.`
      );
    }

    const harga = user?.role === ROLES.PENJUALAN ? establishedPrice : submittedPrice;
    if (Number.isNaN(harga) || harga < 0) {
      throw new Error(`Harga jual untuk ${item.nama} tidak valid.`);
    }
    const subtotal = qty * harga;
    total += subtotal;
    lines.push({
      itemId: item.id,
      kode: item.kode,
      nama: item.nama,
      satuan: item.satuan,
      qty,
      harga,
      hargaBeli: item.hargaBeli,
      subtotal
    });
  }

  const nomor = nextTransactionNumber(db.sales, 'SO', tanggal);
  const sale = {
    id: nomor,
    nomor,
    tanggal,
    customerId: customer.id,
    customerNama: customer.nama,
    petugas: user?.nama || 'Bagian Penjualan',
    catatan: String(payload.catatan || '').trim(),
    items: lines,
    total,
    createdAt: new Date().toISOString()
  };

  db.sales.push(sale);
  recalculateStocks(db);
  return sale;
}

function createPriceSetting(db, payload, user) {
  if (user?.role !== ROLES.MANAJER_PENJUALAN) {
    throw new Error('Akses ditolak. Hanya Manajer Penjualan yang berwenang menetapkan harga jual.');
  }

  const tanggal = String(payload.tanggal || new Date().toISOString().slice(0, 10));
  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  if (rawItems.length === 0) {
    throw new Error('Tambahkan minimal 1 barang untuk penetapan harga jual.');
  }

  if (!Array.isArray(db.priceSettings)) {
    db.priceSettings = [];
  }

  const seenIds = new Set();
  const lines = [];

  for (const line of rawItems) {
    const item = db.items.find((i) => i.id === line.itemId);
    if (!item) throw new Error('Barang pada daftar penetapan harga tidak ditemukan.');
    if (seenIds.has(item.id)) {
      throw new Error(`Barang ${item.nama} duplikat dalam satu dokumen penetapan harga.`);
    }
    seenIds.add(item.id);

    const hargaJualBaru = Number(line.hargaJualBaru);
    if (Number.isNaN(hargaJualBaru) || hargaJualBaru <= 0) {
      throw new Error(`Harga jual baru untuk ${item.nama} harus lebih dari 0.`);
    }

    const hargaJualLama = Number(item.hargaJual);
    lines.push({
      itemId: item.id,
      kode: item.kode,
      nama: item.nama,
      satuan: item.satuan,
      hargaBeli: Number(item.hargaBeli),
      hargaJualLama,
      hargaJualBaru,
      selisih: hargaJualBaru - hargaJualLama
    });
  }

  // Terapkan pembaruan harga jual pada Master Barang
  for (const line of lines) {
    const item = db.items.find((i) => i.id === line.itemId);
    item.hargaJual = line.hargaJualBaru;
    item.hargaJualUpdatedAt = tanggal;
    item.hargaJualUpdatedBy = user.nama;
  }

  const nomor = nextTransactionNumber(db.priceSettings, 'HJ', tanggal);
  const record = {
    id: nomor,
    nomor,
    tanggal,
    petugas: user.nama,
    catatan: String(payload.catatan || '').trim(),
    items: lines,
    createdAt: new Date().toISOString()
  };

  db.priceSettings.push(record);
  return record;
}

module.exports = {
  APP_META,
  ROLES,
  USERS,
  createSeedData,
  recalculateStocks,
  getStockReport,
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
};
