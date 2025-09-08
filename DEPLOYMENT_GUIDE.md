# Panduan Deployment Aplikasi ke Hostinger (Laravel + React)

Dokumen ini menyediakan panduan langkah demi langkah untuk men-deploy aplikasi Laravel (backend) dan React (frontend) ini ke Hostinger atau layanan serupa.

## Prasyarat

1.  Akun hosting di Hostinger (atau penyedia lain) yang mendukung PHP & MySQL.
2.  Akses ke panel kontrol hosting Anda (hPanel untuk Hostinger).
3.  Akses SSH atau Terminal di panel kontrol Anda.
4.  Domain yang sudah terhubung dengan hosting Anda.

---

## Langkah 1: Persiapan Repositori GitHub

1.  **Buat Repositori**: Buat repositori baru di GitHub (bisa private atau public).
2.  **Inisialisasi Git**: Jika Anda belum melakukannya, inisialisasi Git di direktori root proyek Anda.
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```
3.  **Build Frontend**: Jalankan perintah build di komputer lokal Anda.
    ```bash
    npm run build
    ```
    Ini akan membuat folder `dist` yang berisi versi produksi dari frontend Anda.
4.  **Commit & Push**: Tambahkan semua perubahan, termasuk folder `dist` yang baru, ke Git dan push ke GitHub.
    ```bash
    git add .
    git commit -m "Final build for deployment"
    git push origin main
    ```

---

## Langkah 2: Konfigurasi di Hostinger hPanel

1.  **Pastikan Direktori Kosong**:
    *   Buka **File Manager** di hPanel.
    *   Navigasi ke direktori tujuan Anda (misalnya, `public_html`).
    *   **PENTING**: Pastikan direktori ini **kosong**. Hapus semua file atau folder yang ada jika Anda pernah mengunggah sesuatu sebelumnya. Fitur Git Hostinger memerlukan direktori kosong.

2.  **Setup Git di Hostinger**:
    *   Navigasi ke **Tingkat Lanjut** -> **Git**.
    *   Klik **Buat Repositori**.
    *   Isi **URL Repositori** dengan alamat repositori GitHub Anda. **PENTING**: Gunakan URL **SSH** (`git@github.com:username/repo.git`), bukan HTTPS.
    *   **Branch** biasanya `main`.
    *   **Direktori Instalasi** biarkan kosong jika Anda sudah berada di direktori yang benar dan kosong.
    *   Klik **Buat**. Hostinger akan men-deploy *private key* yang perlu Anda tambahkan sebagai *deploy key* di pengaturan repositori GitHub Anda.

2.  **Tambahkan Deploy Key ke GitHub**:
    *   Salin *key* yang ditampilkan oleh Hostinger.
    *   Di repositori GitHub Anda, pergi ke **Settings** -> **Deploy Keys**.
    *   Klik **Add deploy key**, beri nama (misalnya, "Hostinger"), tempel *key*-nya, dan **jangan** centang "Allow write access".
    *   Klik **Add key**.

3.  **Deploy Awal**:
    *   Kembali ke halaman Git di Hostinger.
    *   Klik **Deploy** pada repositori Anda. Hostinger akan menarik (pull) file-file dari GitHub.

2.  **Buat Database MySQL**:
    *   Navigasi ke **Manajemen** -> **Database MySQL**.
    *   Buat database baru (misalnya, `u123456_mediapulse`).
    *   Buat pengguna database baru (misalnya, `u123456_admin`) dan catat password yang kuat.
    *   Hubungkan pengguna ke database yang baru dibuat.
    *   Catat **Nama Database**, **Nama Pengguna**, dan **Password**. Anda juga akan memerlukan **Host MySQL** (biasanya `localhost`).

3.  **Struktur File**:
    *   Pastikan **isi** dari folder `dist` (hasil dari `npm run build`) berada di direktori root `public_html` Anda, BUKAN di dalam folder `dist` itu sendiri. `index.html` harus berada di `public_html/index.html`.
    *   Backend Laravel Anda (`laravel-backend`) harus berada di dalam `public_html` juga.
    *   Buat file `.htaccess` di `public_html` dengan konten yang benar untuk menangani routing React dan proxy ke Laravel.

3.  **Konfigurasi Domain**:
    *   Arahkan domain Anda ke direktori `public` di dalam folder `laravel-backend`. Ini adalah praktik keamanan standar Laravel. Anda dapat melakukannya melalui menu **Domain** -> **Subdomain** atau **Website** di hPanel.

---

## Langkah 3: Instalasi dan Konfigurasi di Server

1.  **Buka Terminal**:
    *   Navigasi ke **Tingkat Lanjut** -> **Akses SSH**.
    *   Gunakan kredensial yang diberikan untuk login.

2.  **Navigasi ke Direktori Proyek**:
    ```bash
    cd /home/u123456/domains/domainanda.com/public_html 
    ```

3.  **Buat File `.env` untuk Laravel**:
    *   Salin file contoh `.env`:
        ```bash
        cd laravel-backend
        cp .env.example .env
        ```
    *   Edit file `.env` yang baru:
        ```bash
        nano .env
        ```
    *   Perbarui baris-baris berikut dengan informasi Anda:
        ```
        APP_NAME="Media Pulse"
        APP_ENV=production
        APP_DEBUG=false
        APP_URL=https://domainanda.com

        DB_HOST=localhost
        DB_PORT=3306
        DB_DATABASE=u123456_mediapulse
        DB_USERNAME=u123456_admin
        DB_PASSWORD=password_database_anda

        # Tambahkan kredensial email, dll.
        ```
    *   Hasilkan kunci aplikasi baru. Pastikan Anda berada di dalam direktori `laravel-backend`:
        ```bash
        cd laravel-backend
        php artisan key:generate
        ```

4.  **Buat File `.env` untuk Frontend**:
    *   Kembali ke direktori root proyek:
        ```bash
        cd ..
        ```
    *   Buat dan edit file `.env` untuk frontend:
        ```bash
        nano .env
        ```
    *   Isi dengan URL API Laravel Anda:
        ```
        VITE_API_BASE_URL=https://domainanda.com/api
        ```

5.  **Instal Dependensi Backend**:
    *   Instal dependensi untuk direktori Laravel (backend):
        ```bash
        cd laravel-backend
        composer install --optimize-autoloader --no-dev
        cd ..
        ```

6.  **Jalankan Migrasi Database**:
    *   Dari dalam direktori `laravel-backend`, jalankan migrasi untuk membuat semua tabel:
        ```bash
        cd laravel-backend
        php artisan migrate --force
        ```

---

## Langkah 4: Menjalankan dan Memperbarui Aplikasi

1.  **Jalankan Aplikasi**: Tidak seperti Node.js, aplikasi PHP/Laravel tidak perlu di-"start". Ia akan langsung aktif setelah file-filenya ada di server dan domain Anda diarahkan dengan benar.

2.  **Memperbarui Aplikasi (Workflow di Masa Depan)**:
    *   Lakukan perubahan pada kode Anda secara lokal.
    *   **PENTING**: Jika Anda mengubah kode frontend, jalankan `npm run build` secara lokal.
    *   Commit dan push semua perubahan (termasuk folder `dist` yang diperbarui) ke GitHub.
    *   Di hPanel, navigasi ke **Website** -> **Git** dan klik **Auto Deploy** (atau **Deploy** jika manual).
    *   Jika Anda mengubah skema database, jalankan `php artisan migrate --force` di dalam direktori `laravel-backend` melalui terminal SSH.
    *   Jalankan perintah optimasi Laravel dari dalam direktori `laravel-backend`:
        ```bash
        cd laravel-backend
        php artisan optimize:clear
        php artisan optimize
        ```

Aplikasi Anda sekarang seharusnya sudah berjalan. Frontend React akan dimuat dari folder `dist`, dan semua permintaan ke `/api` akan ditangani oleh backend Laravel Anda.
