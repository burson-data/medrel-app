# Panduan Deployment Aplikasi ke Hostinger (Laravel + React Terintegrasi)

Dokumen ini menyediakan panduan langkah demi langkah untuk men-deploy aplikasi terintegrasi (Laravel + React) ini ke Hostinger atau layanan shared hosting serupa.

## Konsep Kunci

Arsitektur deployment ini menyatukan frontend dan backend:
1.  **Build Lokal**: Frontend React di-build secara lokal.
2.  **Output Terpusat**: Hasil build (file statis HTML, CSS, JS) ditempatkan langsung di dalam direktori `laravel-backend/public`.
3.  **Satu Repositori**: Seluruh proyek, termasuk kode sumber frontend (`src`) dan backend (`laravel-backend`), di-push ke satu repositori GitHub.
4.  **Document Root**: Di server, domain Anda akan diarahkan ke `laravel-backend/public`, yang merupakan praktik terbaik keamanan Laravel.

---

## Langkah 1: Persiapan Lokal dan Push ke GitHub

1.  **Pastikan Konfigurasi Build Benar**:
    *   Buka file `vite.config.js` di root proyek Anda.
    *   Pastikan `build.outDir` mengarah ke `laravel-backend/public`.
    ```javascript
    // vite.config.js
    export default defineConfig({
      // ...
      build: {
        outDir: 'laravel-backend/public',
        emptyOutDir: true,
      }
    });
    ```

2.  **Build Final Frontend**:
    *   Jalankan perintah build di komputer lokal Anda untuk menghasilkan aset frontend terbaru.
    ```bash
    npm run build
    ```
    *   Proses ini akan secara otomatis menempatkan file-file produksi (seperti `index.html`, `assets/`, dll.) ke dalam folder `laravel-backend/public`.

3.  **Commit dan Push ke GitHub**:
    *   Tambahkan semua file proyek ke Git, termasuk folder `laravel-backend` yang sekarang berisi aset frontend.
    ```bash
    git add .
    git commit -m "Final build for production deployment"
    git push origin main
    ```

---

## Langkah 2: Konfigurasi di Hostinger hPanel

1.  **Setup Git di Hostinger**:
    *   Di hPanel, navigasi ke **Tingkat Lanjut** -> **Git**.
    *   Klik **Buat Repositori**.
    *   Isi **URL Repositori** dengan alamat SSH repositori GitHub Anda (`git@github.com:username/repo.git`).
    *   **Branch** biasanya `main`.
    *   **Direktori Instalasi** isi dengan `medrel` untuk men-deploy ke dalam subdirektori.
    *   Klik **Buat**. Hostinger akan menampilkan *private key*.

2.  **Tambahkan Deploy Key ke GitHub**:
    *   Salin *key* yang ditampilkan oleh Hostinger.
    *   Di repositori GitHub Anda, pergi ke **Settings** -> **Deploy Keys**.
    *   Klik **Add deploy key**, beri nama (misalnya, "Hostinger"), tempel *key*-nya, dan **jangan** centang "Allow write access".
    *   Klik **Add key**.

3.  **Deploy Awal**:
    *   Kembali ke halaman Git di Hostinger dan klik **Deploy** pada repositori Anda. Ini akan menarik semua file proyek dari GitHub ke server hosting Anda.

4.  **Buat Database MySQL**:
    *   Navigasi ke **Manajemen** -> **Database MySQL**.
    *   Buat database baru dan pengguna database baru.
    *   Catat **Nama Database**, **Nama Pengguna**, dan **Password**. Host MySQL biasanya `localhost`.

5.  **Atur Document Root untuk Subdomain**:
    *   Ini adalah langkah paling penting.
    *   Navigasi ke **Domain** -> **Subdomain**.
    *   Temukan subdomain Anda (`medrel.bursonid-tools.com`).
    *   Pastikan **Folder Root** (Document Root) untuk subdomain ini diatur ke: `public_html/medrel/laravel-backend/public`.
    *   Simpan perubahan. Ini memastikan subdomain Anda menyajikan file langsung dari direktori `public` Laravel.

---

## Langkah 3: Konfigurasi Final di Server (via SSH)

1.  **Buka Terminal SSH**:
    *   Gunakan akses SSH dari hPanel untuk login ke server Anda.

2.  **Navigasi ke Direktori Backend**:
    ```bash
    # Ganti 'domainanda.com' dengan nama domain Anda
    # Path ini mungkin sedikit berbeda tergantung struktur Hostinger
    cd /home/u123456/domains/bursonid-tools.com/public_html/medrel/laravel-backend
    ```

3.  **Konfigurasi File `.env`**:
    *   Salin file contoh: `cp .env.example .env`
    *   Edit file `.env`: `nano .env`
    *   Perbarui baris-baris berikut:
        ```
        APP_NAME="Media Pulse"
        APP_ENV=production
        APP_DEBUG=false
        APP_URL=https://medrel.bursonid-tools.com

        DB_HOST=localhost
        DB_DATABASE=nama_database_anda
        DB_USERNAME=nama_pengguna_database_anda
        DB_PASSWORD=password_database_anda
        ```

4.  **Instal Dependensi & Siapkan Aplikasi**:
    *   Jalankan perintah-perintah berikut dari dalam direktori `laravel-backend`:
    ```bash
    # Instal dependensi PHP
    composer install --optimize-autoloader --no-dev

    # Hasilkan kunci aplikasi
    php artisan key:generate

    # Buat symlink untuk storage (jika diperlukan di masa depan)
    php artisan storage:link

    # Jalankan migrasi database untuk membuat semua tabel
    php artisan migrate --force

    # Optimalkan konfigurasi dan routing untuk produksi
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    php artisan optimize
    ```

---

## Langkah 4: Workflow Pembaruan Aplikasi

Untuk memperbarui aplikasi Anda di masa depan:

1.  **Lakukan Perubahan Lokal**: Edit kode Anda seperti biasa.
2.  **Build Ulang Frontend (Jika Perlu)**: Jika Anda mengubah kode di dalam folder `src`, jalankan kembali `npm run build` secara lokal.
3.  **Commit & Push**: Push semua perubahan ke repositori GitHub Anda.
4.  **Deploy di Hostinger**: Di hPanel, buka halaman **Git** dan klik **Deploy** (atau aktifkan **Auto Deploy**).
5.  **Jalankan Perintah di Server (Jika Perlu)**:
    *   Jika Anda mengubah skema database, jalankan `php artisan migrate --force` via SSH.
    *   Untuk memastikan semua cache diperbarui, jalankan `php artisan optimize:clear` dan `php artisan optimize` via SSH.

Aplikasi Anda sekarang seharusnya sudah berjalan sepenuhnya di domain Anda.
