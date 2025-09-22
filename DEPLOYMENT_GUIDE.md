# Panduan Deployment Aplikasi Laravel + React di Hostinger

Dokumen ini berisi panduan langkah-demi-langkah untuk mendeploy aplikasi Anda (backend Laravel dan frontend React) di Hostinger Premium Hosting Plan dengan database MySQL dan subdomain.

## Rangkuman Kesiapan Aplikasi

- **Konfigurasi Backend:** Siap. Pengaturan database dan variabel lingkungan lainnya diambil dari file `.env`, memudahkan kustomisasi untuk produksi.
- **Konfigurasi Frontend:** Siap. Koneksi ke API backend menggunakan variabel `VITE_API_BASE_URL`, sehingga tidak ada URL yang di-hardcode.
- **Proses Build:** Standar. Perintah `npm run build` akan menghasilkan file statis yang siap diunggah.

---

## Langkah 1: Siapkan Database di Hostinger

1.  Login ke **hPanel Hostinger** Anda.
2.  Navigasi ke menu **Manajemen Database** &rarr; **MySQL Database**.
3.  Buat database baru. Catat informasi berikut yang akan Anda gunakan nanti:
    -   **Nama Database** (contoh: `u123456789_dbname`)
    -   **Username Database** (contoh: `u123456789_dbuser`)
    -   **Password Database**
4.  **Host Database** untuk Hostinger biasanya adalah `localhost`.

---

## Langkah 2: Siapkan File untuk Diunggah

### 2.1. Siapkan File `.htaccess` yang Benar

Pastikan file `backend/public/.htaccess` di proyek lokal Anda memiliki konten berikut. File ini sangat penting untuk menangani routing frontend dan backend dengan benar.

```apache
<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    # Handle Front End URLS (semua yang bukan /api/)
    RewriteCond %{REQUEST_URI} !^/api/
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.html [L]

    # Handle Laravel Backend URLs
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>
```

### 2.2. Build Aset Frontend

1.  Buka terminal di dalam direktori `frontend`.
2.  Jalankan perintah `npm install` untuk memastikan semua dependensi terpasang.
3.  Jalankan perintah `npm run build`.
4.  **Penting:** Proses ini akan secara otomatis menempatkan semua file statis (HTML, CSS, JS) yang sudah dioptimalkan ke dalam direktori `backend/public`.

---

## Langkah 3: Unggah File ke Hostinger

1.  Buka **File Manager** di hPanel Hostinger.
2.  Buat direktori baru di luar `public_html`. Beri nama yang deskriptif, misalnya `laravel_app`.
3.  Masuk ke direktori `laravel_app`.
4.  Unggah **semua isi** dari direktori `backend` lokal Anda ke dalam `laravel_app`. Pastikan file `.htaccess` yang sudah benar dari langkah 2.1 ikut terunggah di dalam folder `public`.
    -   **Tips:** Untuk mempercepat, kompres (zip) direktori `backend` Anda, unggah file zip tersebut, lalu ekstrak di File Manager.
    -   **Penting:** Karena Anda tidak memiliki akses terminal, Anda **harus** mengunggah folder `vendor` dari komputer lokal Anda. Pastikan Anda menjalankan `composer install --no-dev --optimize-autoloader` secara lokal sebelum mengunggah.

---

## Langkah 4: Konfigurasi Server

### 4.1. Konfigurasi Subdomain dan Document Root

1.  Di hPanel, navigasi ke **Domain** &rarr; **Subdomain**.
2.  Buat subdomain untuk frontend: `medrel`. Arahkan *document root* ke direktori `public` dari aplikasi backend Anda, yaitu: `laravel_app/public`.
3.  Buat subdomain untuk backend: `api-medrel`. Arahkan *document root* ke direktori yang sama: `laravel_app/public`.

### 4.2. Konfigurasi Environment Backend di Server

1.  Kembali ke File Manager dan navigasi ke `laravel_app`.
2.  Buat file baru bernama `.env`.
3.  Salin semua isi dari file `.env.production` (yang sudah Anda siapkan sebelumnya dengan URL yang benar) dan tempelkan ke dalam file `.env` di server.

---

## Langkah 5: Finalisasi Tanpa Terminal (Melalui Browser)

1.  Setelah semua file diunggah dan database dikonfigurasi, buka browser Anda.
2.  Akses URL berikut. Ini akan menjalankan migrasi, membuat *storage link*, dan membersihkan cache secara otomatis:
    
    `https://api-medrel.bursonid-tools.com/api/execute-deployment-commands-987654321`
    
3.  Anda akan melihat pesan sukses di browser jika semua perintah berjalan lancar.
4.  **SANGAT PENTING:** Setelah Anda memastikan semuanya berfungsi, segera hapus atau beri komentar pada route yang baru ditambahkan di file `backend/routes/api.php` untuk alasan keamanan, lalu unggah kembali file tersebut.

---

Selesai! Aplikasi Anda sekarang seharusnya sudah live.

-   **Frontend** dapat diakses melalui `https://medrel.bursonid-tools.com`.
-   **Backend** dapat diakses melalui `https://api-medrel.bursonid-tools.com`.
