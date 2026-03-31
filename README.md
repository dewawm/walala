# Generator Soal Pintar

Aplikasi web sederhana untuk membuat bank soal:
- Pilihan ganda
- Isian
- Essay

Fitur utama:
- Opsi soal **HOTS**
- Opsi **kunci jawaban**
- Opsi tambah **gambar AI** dari prompt (menggunakan layanan publik Pollinations)
- **Generate soal otomatis** dari input jenis soal, mata pelajaran, jenjang, kelas, dan topik
- Opsi generate: aktif/nonaktif auto HOTS dan auto kunci jawaban + tombol hapus semua soal
- Field generator sudah memiliki nilai default, jadi tombol generate tetap bisa langsung dipakai
- **Cetak**, simpan **PDF**, dan simpan **DOCX**

## Cara Menjalankan

Karena ini aplikasi statis, cukup buka file `index.html` di browser.

Atau pakai server lokal:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080`.
