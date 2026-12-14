# Purchase Order Management & Budget Monitoring System

Aplikasi web (HTML, CSS, JavaScript) untuk mengelola dokumen Purchase Order, mencatat transaksi PO, dan memantau pemakaian anggaran per divisi.

## Fitur
- **Dashboard**: KPI anggaran, tren nilai PO per bulan, proporsi status PO, peringatan divisi yang mendekati atau melewati budget.
- **PO Repository**: arsip PO tanpa batas jumlah. Tiap PO berisi maksimal 6 dokumen (1 gambar PO + 5 scan quotation), vendor, harga per unit, dan harga setelah diskon. Dilengkapi pencarian, filter divisi, urutan, dan pembagian halaman (24 PO per halaman).
- **PO Transaction**: pencatatan, pencarian, filter, edit/hapus, dan export CSV.
- **Budget Monitoring**: budget vs terpakai per divisi, per tahun/kuartal/bulan.
- **Settings**: divisi & budget, batas peringatan, PPN, blokir PO melebihi budget, backup/import JSON.

## Cara menjalankan
Cukup buka `index.html` di browser, atau aktifkan GitHub Pages (Settings → Pages → Branch `main` / root).

## Penyimpanan data
Saat dijalankan di luar Claude (misalnya GitHub Pages atau dibuka langsung), data dan file disimpan di **browser masing-masing pengguna** (IndexedDB):
- Data tetap ada setelah refresh.
- Gambar dikompres otomatis (± 300–800 KB per gambar), tetapi ribuan PO tetap bisa memakai beberapa GB ruang browser.
- Data **tidak** terbagi antar perangkat/pengguna dan bisa hilang jika cache browser dihapus.
- Gunakan **Settings → Export backup (JSON)** secara rutin. File gambar/PDF tidak ikut dalam backup.

## Library (dimuat dari CDN)
- Chart.js 4.4.1 (grafik)
- PDF.js 3.11.174 (preview PDF)
- SheetJS 0.18.5 (preview Excel)
