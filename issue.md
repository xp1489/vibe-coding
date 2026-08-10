# Implementasi Fitur Session dan Endpoint Login Baru

## Deskripsi Tugas
Tugas ini berfokus pada pembuatan tabel `session` untuk menyimpan token login pengguna (berbasis UUID), serta pembuatan endpoint baru `/users/login` yang akan melakukan autentikasi berdasarkan `userName` dan `password`.

## Spesifikasi Kebutuhan

### 1. Database Schema
Buat skema tabel baru bernama `session` di Drizzle ORM (`src/db/schema.ts`) dengan spesifikasi berikut:
- `id`: INT PRIMARY KEY AUTOINCREMENT
- `userName`: VARCHAR(255)
- `token`: VARCHAR(255) NOT NULL (akan diisi dengan nilai UUID unik)
- `expiredAt`: TIMESTAMP (Waktu kadaluarsa token)
- `createdAt`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- `updatedAt`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP

### 2. API Endpoint `/users/login`
Buat endpoint baru untuk autentikasi user dan generate session token:
- **Method:** POST
- **Endpoint:** `/users/login`
- **Input Body Request:**
  ```json
  {
    "userName": "Budi Santoso",
    "password": "rahasia123"
  }
  ```
- **Output Sukses (berhasil verifikasi & generate token):**
  ```json
  {
    "status": "ok",
    "token": "123e4567-e89b-12d3-a456-426614174000"
  }
  ```
- **Output Gagal (kredensial salah):**
  ```json
  {
    "status": "error"
  }
  ```

---

## Tahapan Implementasi (Panduan untuk Junior Engineer)

Halo! Berikut adalah panduan detail yang bisa kamu ikuti untuk mengimplementasikan fitur session ini secara bertahap:

### Tahap 1: Memperbarui Skema Database
1. Buka file `src/db/schema.ts`.
2. Tambahkan definisi tabel `session` menggunakan `mysqlTable` dan definisikan kolom-kolomnya (`id`, `userName`, `token`, `expiredAt`, `createdAt`, `updatedAt`).
3. (Catatan: `userName` akan dihubungkan dengan kolom `name` pada tabel `users`, meskipun saat ini belum menggunakan foreign key secara strict, sesuaikan tipe datanya yaitu `varchar(255)`).
4. Setelah selesai menulis kode skema, jalankan perintah sinkronisasi agar tabel terbuat di database MariaDB:
   ```bash
   bun x drizzle-kit push
   ```

### Tahap 2: Membuat Fungsi Login Session di Service Layer
1. Buka file `src/services/users-service.ts`.
2. Buat fungsi statis baru, misalnya `loginWithSession({ userName, password })`.
3. Alur logika di dalam fungsi tersebut:
   - Cari data user di tabel `users` di mana nilai `name` cocok dengan `userName` (di database kolomnya bernama `name`).
   - Jika user tidak ditemukan, return `{ status: "error" }`.
   - Jika ditemukan, gunakan `Bun.password.verify()` untuk membandingkan input password dengan password hash milik user tersebut.
   - Jika password tidak cocok, return `{ status: "error" }`.
   - Jika password cocok:
     - Ciptakan token unik (UUID) menggunakan fungsi bawaan `crypto.randomUUID()`.
     - Set batas waktu berlakunya session pada field `expiredAt` (misalnya 1 hari dari waktu sekarang).
     - Simpan data `userName`, `token`, dan `expiredAt` baru tersebut ke dalam tabel `session` menggunakan sintaks Drizzle `db.insert(session).values(...)`.
     - Kembalikan response sukses: `{ status: "ok", token: token }`.

### Tahap 3: Menambahkan Endpoint Baru
1. Buka file `src/routes/users-route.ts`.
2. Tambahkan route baru (bisa digabung/chaining dengan kode router yang ada).
   - Perhatikan baik-baik routing URL-nya. Jika ElysiaJS di file utama me-mount router ini pada global scope (tidak memiliki prefix endpoint khusus), maka gunakan endpoint `/users/login`.
3. Definisikan tipe input (body) dengan skema Elysia: `t.Object({ userName: t.String(), password: t.String() })`.
4. Panggil fungsi `loginWithSession` yang sudah kamu selesaikan dari *service layer*.
5. Apapun respons dari service layer, jadikan output JSON untuk response API tersebut.

### Tahap 4: Testing (Pengujian)
1. Nyalakan server dengan command `bun run dev`.
2. Gunakan HTTP Client (misalnya Postman atau cURL).
3. Lakukan request `POST /users/login` dengan mengirim JSON body yang valid.
4. Verifikasi bahwa server membalas dengan status `ok` beserta sebuah string UUID di `token`.
5. Uji juga validasi error-nya: coba login dengan kombinasi *password* yang salah, atau nama user yang tidak terdaftar, dan pastikan balasannya berupa `{"status": "error"}`.
6. Cek langsung ke database (misalnya lewat DBeaver/TablePlus) dan pastikan isi tabel `session` bertambah.

Selamat mencoba! Pahami setiap error jika ada masalah, dan *Happy Coding*!

---

# Implementasi Endpoint Get Session dan Logout

## Deskripsi Tugas
Tugas ini berfokus pada pembuatan dua endpoint baru: `GET /users/session` untuk memvalidasi token dan mengambil data sesi aktif, serta `DELETE /logout` untuk menghapus sesi pengguna (logout).

## Spesifikasi Kebutuhan

### 1. API Endpoint `GET /users/session`
Endpoint ini digunakan untuk memverifikasi token yang dikirimkan lewat header dan mengembalikan informasi sesi pengguna yang aktif.

- **Method:** GET
- **Endpoint:** `/users/session`
- **Request Header:**
  ```
  Authorization: Bearer <token>
  ```
- **Output Sukses (token valid & sesi belum kadaluarsa):**
  ```json
  {
    "id": 1,
    "userName": "Budi Santoso",
    "email": "{email}",
    "expiredAt": "{expiredAt}"
  }
  ```
- **Output Gagal (token tidak valid atau sesi kadaluarsa):**
  ```json
  {
    "status": "error",
    "message": "Session tidak valid atau kadaluarsa"
  }
  ```

---

### 2. API Endpoint `DELETE /logout`
Endpoint ini digunakan untuk mengakhiri sesi pengguna dengan menghapus token dari tabel `session`.

- **Method:** DELETE
- **Endpoint:** `/logout`
- **Request Header:**
  ```
  Authorization: Bearer <token>
  ```
- **Output Sukses (token ditemukan & berhasil dihapus):**
  ```json
  {
    "status": "ok",
    "message": "Logout berhasil"
  }
  ```
- **Output Gagal (token tidak ditemukan atau terjadi error):**
  ```json
  {
    "status": "error",
    "message": "Logout gagal"
  }
  ```

---

## Tahapan Implementasi (Panduan untuk Junior Engineer)

### Tahap 1: Membuat Fungsi di Service Layer

1. Buka file `src/services/users-service.ts`.
2. Buat dua fungsi statis baru:

#### Fungsi `getSession(token: string)`
- Alur logika:
  - Cari data di tabel `session` di mana nilai `token` cocok dengan token yang diberikan **DAN** nilai `expiredAt` lebih besar dari waktu sekarang (belum kadaluarsa).
  - Jika tidak ditemukan (token salah atau sudah kadaluarsa), kembalikan `{ status: "error", message: "Session tidak valid atau kadaluarsa" }`.
  - Jika ditemukan, ambil `userName` dari hasil session tersebut, kemudian cari data user di tabel `users` berdasarkan `userName` tersebut untuk mendapatkan `email`.
  - Kembalikan response sukses:
    ```json
    {
      "id": 1,
      "userName": "Budi Santoso",
      "email": "budi@example.com",
      "expiredAt": "2026-08-12T00:00:00.000Z"
    }
    ```

#### Fungsi `logout(token: string)`
- Alur logika:
  - Cari data di tabel `session` di mana nilai `token` cocok.
  - Jika tidak ditemukan, kembalikan `{ status: "error", message: "Logout gagal" }`.
  - Jika ditemukan, hapus record tersebut menggunakan `db.delete(session).where(...)`.
  - Kembalikan response sukses: `{ status: "ok", message: "Logout berhasil" }`.

### Tahap 2: Menambahkan Endpoint Baru di Router

1. Buka file `src/routes/users-route.ts`.
2. Tambahkan dua route baru:

#### Route `GET /users/session`
- Ambil nilai header `Authorization` dari request.
- Ekstrak token dari string `"Bearer <token>"` (gunakan `.split(" ")[1]`).
- Jika header tidak ada atau format salah, langsung kembalikan response error.
- Panggil fungsi `getSession(token)` dari service layer.
- Kembalikan hasil dari fungsi tersebut sebagai response JSON.

#### Route `DELETE /logout`
- Ambil nilai header `Authorization` dari request.
- Ekstrak token dari string `"Bearer <token>"`.
- Jika header tidak ada atau format salah, langsung kembalikan response error logout gagal.
- Panggil fungsi `logout(token)` dari service layer.
- Kembalikan hasil dari fungsi tersebut sebagai response JSON.

### Tahap 3: Testing (Pengujian)

1. Nyalakan server dengan command `bun run dev`.
2. Gunakan HTTP Client (misalnya Postman atau cURL).

**Skenario Test GET /users/session:**
- Lakukan `POST /users/login` terlebih dahulu untuk mendapatkan token yang valid.
- Kirim request `GET /users/session` dengan header `Authorization: Bearer <token_yang_didapat>`.
- Verifikasi bahwa response berisi data `id`, `userName`, `email`, dan `expiredAt`.
- Uji dengan token yang salah atau token yang tidak ada di database, pastikan balasannya berupa pesan error.

**Skenario Test DELETE /logout:**
- Gunakan token valid yang didapat dari login.
- Kirim request `DELETE /logout` dengan header `Authorization: Bearer <token>`.
- Verifikasi response berupa `{ "status": "ok", "message": "Logout berhasil" }`.
- Coba lagi `GET /users/session` dengan token yang sama — seharusnya kini mengembalikan error karena token sudah dihapus.
- Uji juga dengan token yang tidak valid atau sudah dihapus, pastikan balasannya berupa pesan `"Logout gagal"`.

Selamat mencoba! Pahami setiap error jika ada masalah, dan *Happy Coding*!
