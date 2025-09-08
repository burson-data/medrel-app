# Panduan Deployment Aplikasi ke Hostinger (Laravel + React)

Dokumen ini menyediakan panduan langkah demi langkah untuk men-deploy aplikasi Laravel (backend) dan React (frontend) ini ke Hostinger atau layanan serupa.

## Prasyarat

1.  Akun hosting di Hostinger (atau penyedia lain) yang mendukung aplikasi Node.js.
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
3.  **Hubungkan & Push**: Hubungkan repositori lokal Anda ke remote GitHub dan push kode Anda.
    ```bash
    git remote add origin https://github.com/username/nama-repo.git
    git branch -M main
    git push -u origin main
    ```
    **Penting**: Pastikan file `.gitignore` Anda sudah ada sebelum melakukan `git add .` untuk mencegah file sensitif (`.env`) dan folder besar (`node_modules`) terunggah.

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

3.  **Setup Aplikasi Node.js (Jika Tersedia)**:
    *   Cari fitur untuk mengelola aplikasi Node.js. Di hPanel, ini biasanya berada di bawah **Website** -> **Buat Website Baru** (pilih "Node.js") atau di bagian **Tingkat Lanjut**.
    *   Jika Anda menemukan fitur ini:
        *   Klik **Buat Aplikasi**.
        *   Pilih versi Node.js yang sesuai (misalnya, 18.x).
    *   **PENTING**: Karena backend sekarang adalah Laravel (PHP), Anda **tidak** memerlukan "Setup Aplikasi Node.js". Aplikasi Anda akan berjalan di server web standar (Apache atau Nginx).

---

## Langkah 3: Instalasi dan Konfigurasi di Server

1.  **Buka Terminal**:
    *   Navigasi ke **Tingkat Lanjut** -> **Akses SSH**.
    *   Gunakan kredensial yang diberikan untuk login melalui SSH, atau gunakan fitur **Terminal Browser** di hPanel.

2.  **Masuk ke Lingkungan Aplikasi**:
    *   Setelah aplikasi Node.js dibuat, Hostinger akan menampilkan perintah yang terlihat seperti ini. Salin dan jalankan di terminal:
        ```bash
        source /home/u123456/nodevenv/nama_proyek/18/bin/activate
        ```
    *   Navigasi ke direktori proyek Anda (sesuaikan jika Anda menggunakan subdirektori):
        ```bash
        cd /home/u123456/domains/domainanda.com/public_html
        ```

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
    *   Hasilkan kunci aplikasi baru:
        ```bash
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

5.  **Instal Dependensi**:
    *   Instal dependensi untuk direktori root (frontend):
        ```bash
        npm install
        ```
    *   Instal dependensi untuk direktori Laravel (backend):
        ```bash
        cd laravel-backend
        composer install --optimize-autoloader --no-dev
        cd ..
        ```

5.  **Build Aplikasi Frontend**:
    *   Dari direktori root proyek, jalankan perintah build:
        ```bash
        npm run build
        ```
    *   Ini akan membuat folder `dist` yang berisi file-file frontend yang sudah dioptimalkan.

6.  **Jalankan Migrasi Database**:
    *   Dari direktori `laravel-backend`, jalankan migrasi untuk membuat semua tabel:
        ```bash
        cd laravel-backend
        php artisan migrate --force
        ```

---

## Langkah 4: Menjalankan dan Memperbarui Aplikasi

1.  **Jalankan Aplikasi**: Tidak seperti Node.js, aplikasi PHP/Laravel tidak perlu di-"start". Ia akan langsung aktif setelah file-filenya ada di server dan domain Anda diarahkan dengan benar.

2.  **Memperbarui Aplikasi (Workflow di Masa Depan)**:
    *   Lakukan perubahan pada kode Anda secara lokal.
    *   Commit dan push perubahan tersebut ke repositori GitHub Anda.
    *   Di hPanel, navigasi ke **Tingkat Lanjut** -> **Git** dan klik **Deploy**.
    *   Jika Anda mengubah kode frontend, jalankan ulang `npm run build`.
    *   Jika Anda mengubah skema database, jalankan ulang `php artisan migrate --force` di dalam direktori `laravel-backend`.
    *   Jalankan perintah optimasi Laravel:
        ```bash
        cd laravel-backend
        php artisan optimize:clear
        php artisan optimize
        ```

Aplikasi Anda sekarang seharusnya sudah berjalan. Frontend React akan dimuat dari `dist`, dan semua permintaan ke `/api` akan ditangani oleh backend Laravel Anda.
