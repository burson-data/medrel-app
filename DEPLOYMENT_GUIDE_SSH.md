# Panduan Deployment Lengkap via SSH & Git di Hostinger

Dokumen ini adalah panduan terperinci untuk mendeploy aplikasi web modern (Laravel + React) menggunakan metode yang profesional dan andal: SSH dan Git. Metode ini jauh lebih superior daripada unggah manual dan direkomendasikan untuk semua proyek.

---

## Konsep Dasar

- **SSH (Secure Shell):** Ini adalah cara aman untuk terhubung ke terminal (baris perintah) server Anda dari komputer Anda sendiri. Ini memberi Anda kendali penuh untuk menjalankan perintah seolah-olah Anda sedang "berada" di dalam server.
- **Git:** Ini adalah sistem kontrol versi yang melacak perubahan pada kode Anda. Kita akan menggunakannya untuk menyinkronkan kode dari repositori online Anda (misalnya, GitHub) ke server Hostinger.

---

## Bagian 0: Menyiapkan Repositori Git (Hanya Dilakukan Sekali)

Jika proyek lokal Anda belum ada di GitHub, ikuti langkah-langkah ini untuk mengunggahnya.

### 0.1: Buat Repositori Baru di GitHub

1.  Buka [GitHub](https://github.com) dan login.
2.  Klik tombol **"+"** di pojok kanan atas, lalu pilih **"New repository"**.
3.  Beri nama repositori Anda (misalnya, `medrel-app`).
4.  Pilih **"Private"** jika Anda tidak ingin kode Anda dilihat publik.
5.  **Jangan** centang opsi untuk menambahkan `README`, `.gitignore`, atau `license`. Kita akan membuatnya secara manual.
6.  Klik **"Create repository"**. Anda akan diarahkan ke halaman yang berisi URL repositori Anda.

### 0.2: Inisialisasi Git di Proyek Lokal Anda

1.  Buka terminal di direktori root proyek Anda (`medrel_new`).
2.  Jalankan perintah berikut untuk mengubah direktori Anda menjadi repositori Git:
    ```bash
    git init -b main
    ```
    - `init`: Menginisialisasi repositori.
    - `-b main`: Membuat cabang utama (branch) dengan nama `main`.

### 0.3: Buat File `.gitignore`

File ini sangat penting untuk memberitahu Git file mana yang harus diabaikan (seperti file `.env` yang berisi rahasia dan folder `node_modules` yang besar).

1.  Buat file baru bernama `.gitignore` di root proyek Anda.
2.  Isi dengan konten berikut:
    ```gitignore
    # Dependencies
    /node_modules
    /backend/vendor
    /frontend/node_modules

    # Laravel files
    /backend/storage/framework/
    /backend/storage/logs/
    /backend/bootstrap/cache/

    # Environment files
    .env
    .env.*
    !.env.example

    # IDE files
    .vscode/
    .idea/

    # macOS files
    .DS_Store
    ```

### 0.4: Hubungkan dan Unggah Proyek Anda

1.  Kembali ke terminal Anda.
2.  **Periksa Remote yang Ada:** Pertama, jalankan perintah ini untuk melihat apakah sudah ada remote yang terkonfigurasi:
    ```bash
    git remote -v
    ```
3.  **Tentukan Langkah Anda:**
    *   **Jika perintah di atas tidak menghasilkan output apa pun:** Berarti tidak ada remote. Jalankan perintah berikut untuk menambahkannya. Ganti URL dengan URL repositori Anda.
        ```bash
        git remote add origin https://github.com/username/medrel-app.git
        ```
    *   **Jika muncul output tetapi URL-nya salah:** Berarti remote `origin` sudah ada tapi menunjuk ke tempat yang salah. Perbarui dengan perintah ini:
        ```bash
        git remote set-url origin https://github.com/username/medrel-app.git
        ```
    *   **Jika muncul output dan URL-nya sudah benar:** Anda tidak perlu melakukan apa-apa. Lanjutkan ke langkah berikutnya.

4.  Tambahkan semua file ke Git, buat *commit* pertama, dan unggah (`push`) ke GitHub:
    ```bash
    # Tambahkan semua file untuk dilacak
    git add .

    # Buat commit pertama Anda
    git commit -m "Initial commit"

    # Unggah ke branch 'main' di GitHub
    git push -u origin main
    ```

Sekarang, proyek Anda sudah ada di GitHub dan siap untuk di-deploy ke server.

---

## Bagian 1: Persiapan Awal (Hanya Dilakukan Sekali)

Langkah-langkah di bagian ini hanya perlu Anda lakukan saat pertama kali menyiapkan proyek di server.

### 1.1: Dapatkan Kredensial SSH Anda

1.  Login ke **hPanel Hostinger**.
2.  Navigasi ke **Advanced** &rarr; **Akses SSH**.
3.  Di sini Anda akan menemukan semua informasi yang Anda butuhkan:
    -   **Host SSH** (Alamat IP server Anda)
    -   **Port SSH** (Biasanya `65002` di Hostinger)
    -   **Username SSH** (Sama dengan username hPanel Anda)
    -   **Password SSH** (Sama dengan password hPanel Anda)

### 1.2: Hubungkan ke Server via SSH

1.  Buka Terminal (di macOS/Linux) atau PowerShell/Git Bash (di Windows).
2.  Gunakan perintah berikut, ganti dengan kredensial Anda:
    ```bash
    # Format: ssh [username]@[host] -p [port]
    ssh u12345678@185.185.185.185 -p 65002
    ```
3.  Anda akan diminta memasukkan password. Ketik password hPanel Anda (karakter tidak akan muncul saat Anda mengetik) dan tekan Enter.
4.  Jika berhasil, Anda akan melihat *prompt* baris perintah dari server Anda.

### 1.3: Clone Repositori Proyek Anda

1.  Setelah terhubung via SSH, Anda berada di direktori *home* (`~`). Ini adalah tempat yang aman untuk menyimpan kode proyek Anda.
2.  Gunakan perintah `git clone` untuk mengunduh salinan proyek Anda dari GitHub/GitLab. Ganti URL dengan URL repositori Anda.
    ```bash
    # Contoh menggunakan HTTPS
    git clone https://github.com/burson-data/medrel.git
    ```
    Perintah ini akan membuat folder baru bernama `medrel` (atau sesuai nama repo Anda) yang berisi semua file proyek.

### 1.4: Konfigurasi Subdomain di hPanel

Ini adalah langkah krusial untuk memberitahu dunia cara mengakses aplikasi Anda.

1.  Di hPanel, navigasi ke **Domain** &rarr; **Subdomain**.
2.  **Buat Subdomain untuk Frontend:**
    -   **Subdomain:** `medrel`
    -   **Document Root:** Arahkan ke direktori `public` dari proyek Anda. Path-nya akan terlihat seperti ini: `medrel/backend/public`. Pastikan Anda memilih folder yang benar.
3.  **Buat Subdomain untuk Backend:**
    -   **Subdomain:** `api-medrel`
    -   **Document Root:** Arahkan ke direktori yang **SAMA PERSIS** seperti di atas: `medrel/backend/public`.

**Mengapa keduanya menunjuk ke tempat yang sama?** Karena file `.htaccess` cerdas yang telah kita siapkan di `backend/public` akan secara otomatis mengarahkan lalu lintas: permintaan API akan ditangani oleh Laravel, dan permintaan lainnya akan disajikan sebagai aplikasi React.

---

## Bagian 2: Proses Deployment Rutin

Lakukan langkah-langkah ini setiap kali Anda memiliki perubahan baru pada kode yang ingin Anda rilis ke server.

### 2.1: Persiapan di Komputer Lokal

1.  **Build Aset Frontend:** Setiap kali Anda mengubah kode frontend, Anda harus mem-build-nya.
    -   Buka terminal di direktori `frontend` proyek Anda.
    -   Jalankan: `npm run build`.
    -   Perintah ini mengkompilasi kode React Anda dan menempatkan file-file hasilnya ke dalam `backend/public`, siap untuk di-deploy.
2.  **Commit dan Push Perubahan ke Git:**
    -   Simpan semua pekerjaan Anda ke repositori Git.
    ```bash
    # Tambahkan semua file yang berubah (termasuk file build baru)
    git add .

    # Buat "snapshot" dari perubahan dengan pesan yang deskriptif
    git commit -m "Menambahkan fitur X dan memperbaiki bug Y"

    # Kirim perubahan ke repositori online (misalnya, GitHub)
    git push origin main
    ```

### 2.2: Eksekusi di Server via SSH

1.  **Hubungkan ke server Anda via SSH** seperti pada Langkah 1.2.
2.  **Navigasi ke Direktori Proyek:**
    ```bash
    cd ~/medrel
    ```
3.  **Tarik Perubahan Terbaru dari Git:**
    ```bash
    git pull origin main
    ```
    Perintah ini akan mengunduh semua perubahan yang baru saja Anda `push` dari komputer lokal.
4.  **Masuk ke Direktori Backend:**
    ```bash
    cd backend
    ```
5.  **Install/Update Dependensi PHP:**
    ```bash
    composer install --no-dev --optimize-autoloader
    ```
    -   `--no-dev`: Melewatkan paket yang hanya untuk development.
    -   `--optimize-autoloader`: Membuat loading kelas PHP lebih cepat, bagus untuk produksi.
6.  **Siapkan File `.env` (Hanya jika belum ada):**
    -   Jika ini pertama kalinya, salin file contoh: `cp .env.example .env`
    -   Buka dan edit file tersebut: `nano .env`
    -   Isi semua detail database, `APP_URL`, `FRONTEND_URL`, dll.
    -   Untuk menyimpan dan keluar dari `nano`: `Ctrl+X`, lalu `Y`, lalu `Enter`.
7.  **Jalankan Perintah Finalisasi Laravel:**
    -   Perintah-perintah ini penting untuk memastikan aplikasi berjalan dengan lancar di mode produksi.
    ```bash
    # Menjalankan migrasi database
    php artisan migrate --force

    # Membuat symbolic link agar file di storage bisa diakses publik
    php artisan storage:link

    # Membersihkan dan membuat cache untuk performa optimal
    php artisan optimize:clear
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    ```

---

## Bagian 3: Troubleshooting Umum

-   **Error 500 Internal Server Error:**
    -   Periksa file `.env` Anda. Pastikan tidak ada kesalahan ketik.
    -   Periksa log error Laravel di `~/medrel/backend/storage/logs/laravel.log`.
-   **Perubahan Tidak Muncul:**
    -   Kemungkinan besar masalah cache. Hubungkan via SSH, masuk ke `~/medrel/backend`, dan jalankan `php artisan optimize:clear`.
-   **"Permission Denied" saat `git pull`:**
    -   Ini biasanya masalah kunci SSH. Pastikan kunci SSH publik Anda sudah ditambahkan dengan benar di Hostinger dan di repositori Git Anda.
