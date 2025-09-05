# Panduan Deployment Aplikasi ke Hostinger

Dokumen ini menyediakan panduan langkah demi langkah untuk men-deploy aplikasi Node.js (Express) dan React (Vite) ini ke Hostinger Shared Hosting atau layanan serupa yang mendukung Node.js.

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

1.  **Setup Git di Hostinger**:
    *   Navigasi ke **Tingkat Lanjut** -> **Git**.
    *   Klik **Buat Repositori**.
    *   Isi **URL Repositori** dengan alamat repositori GitHub Anda (gunakan URL HTTPS).
    *   **Branch** biasanya `main`.
    *   **Direktori Instalasi** biarkan kosong untuk men-deploy di direktori root hosting Anda, atau tentukan subdirektori (misalnya, `app`).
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

3.  **Setup Aplikasi Node.js**:
    *   Navigasi ke **Tingkat Lanjut** -> **Setup Aplikasi Node.js**.
    *   Klik **Buat Aplikasi**.
    *   Pilih versi Node.js yang sesuai (misalnya, 18.x).
    *   **App startup file** harus diisi dengan `server/index.js`.
    *   Klik **Buat**. Hostinger akan menyiapkan lingkungan dan memberikan perintah untuk masuk ke lingkungan virtual.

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

3.  **Buat File `.env`**:
    *   Buat dan edit file `.env` untuk backend:
        ```bash
        nano server/.env
        ```
    *   Isi dengan kredensial database dari Langkah 2, dan ganti placeholder lainnya:
        ```
        DB_HOST=localhost
        DB_PORT=3306
        DB_USER=u123456_admin
        DB_PASSWORD=password_database_anda
        DB_DATABASE=u123456_mediapulse
        JWT_SECRET=buat_kunci_rahasia_yang_sangat_kuat_disini
        GOOGLE_CLIENT_ID="ID_KLIEN_GOOGLE_ANDA"
        GOOGLE_CLIENT_SECRET="RAHASIA_KLIEN_GOOGLE_ANDA"
        # Tambahkan variabel lain seperti kredensial email
        ```
    *   Buat dan edit file `.env` untuk frontend:
        ```bash
        nano .env
        ```
    *   Isi dengan URL domain Anda:
        ```
        VITE_API_BASE_URL=https://domainanda.com/api
        ```

4.  **Instal Dependensi**:
    *   Instal dependensi untuk direktori root (frontend):
        ```bash
        npm install
        ```
    *   Instal dependensi untuk direktori server (backend):
        ```bash
        cd server
        npm install
        cd ..
        ```

5.  **Build Aplikasi Frontend**:
    *   Dari direktori root proyek, jalankan perintah build:
        ```bash
        npm run build
        ```
    *   Ini akan membuat folder `dist` yang berisi file-file frontend yang sudah dioptimalkan.

6.  **Seed Database Produksi**:
    *   Jalankan skrip seed untuk membuat semua tabel di database produksi Anda:
        ```bash
        node server/seed.js
        ```

---

## Langkah 4: Menjalankan dan Memperbarui Aplikasi

1.  **Stop & Start Aplikasi**:
    *   Kembali ke halaman **Setup Aplikasi Node.js** di hPanel.
    *   Klik **Stop App**.
    *   Setelah berhenti, klik **Start App**.

2.  **Memperbarui Aplikasi (Workflow di Masa Depan)**:
    *   Lakukan perubahan pada kode Anda secara lokal.
    *   Commit dan push perubahan tersebut ke repositori GitHub Anda.
        ```bash
        git add .
        git commit -m "Deskripsi perubahan"
        git push origin main
        ```
    *   Di hPanel, navigasi ke **Tingkat Lanjut** -> **Git**.
    *   Klik tombol **Deploy** pada repositori Anda. Hostinger akan secara otomatis menarik perubahan terbaru.
    *   Jalankan ulang perintah `npm run build` jika Anda mengubah kode frontend.
    *   Restart aplikasi Node.js Anda dari panel kontrol.

Aplikasi Anda sekarang seharusnya sudah berjalan. Server Express akan menyajikan file dari folder `dist` dan menangani permintaan API di `/api`. Anda dapat mengaksesnya melalui domain Anda.
