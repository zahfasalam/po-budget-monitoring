# Purchase Order Management & Budget Monitoring System

Aplikasi web (HTML, CSS, JavaScript) untuk mengelola dokumen Purchase Order, mencatat transaksi PO, dan memantau pemakaian anggaran per divisi.

## Fitur
- **Dashboard**: KPI anggaran, tren nilai PO per bulan, proporsi status PO, peringatan divisi yang mendekati atau melewati budget.
- **PO Repository**: tiap PO berisi 1 gambar PO + maksimal 4 scan quotation, vendor, harga per unit, dan harga setelah diskon. Kapasitas default 6 PO (bisa diubah di Settings).
- **PO Transaction**: pencatatan, pencarian, filter, edit/hapus, dan export CSV.
- **Budget Monitoring**: budget vs terpakai per divisi, per tahun/kuartal/bulan.
- **Settings**: divisi & budget, batas peringatan, PPN, blokir PO melebihi budget, backup/import JSON.

## Cara menjalankan
Cukup buka `index.html` di browser, atau aktifkan GitHub Pages (Settings → Pages → Branch `main` / root).

## Penyimpanan data
Saat dijalankan di luar Claude (misalnya GitHub Pages atau dibuka langsung), data disimpan di **browser masing-masing pengguna** (localStorage + IndexedDB):
- Data tetap ada setelah refresh.
- Data **tidak** terbagi antar perangkat/pengguna dan bisa hilang jika cache browser dihapus.
- Gunakan **Settings → Export backup (JSON)** secara rutin. File gambar/PDF tidak ikut dalam backup.

## Library (dimuat dari CDN)
- Chart.js 4.4.1 (grafik)
- PDF.js 3.11.174 (preview PDF)
- SheetJS 0.18.5 (preview Excel)
