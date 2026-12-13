# OWASP NodeGoat Mini Project — Security Assessment & Remediation

**Tanggal pengujian:** 13 December 2026  
**Target:** OWASP NodeGoat — local instance  
**Target URL:** `http://localhost:4000`  
**Branch kerja:** `mini-project-remediation`  
**Status:** Remediasi source code dan retest fungsional browser Research versi akhir telah selesai pada 13 December 2026.

---

## 1. Executive Summary

Security assessment dilakukan pada aplikasi OWASP NodeGoat yang berjalan secara lokal menggunakan Docker Compose. Mini project ini berfokus pada tiga temuan terpilih dari source-code review dan pengujian lokal:

1. Server-Side Request Forgery (SSRF) pada fitur Research.
2. Insecure Direct Object Reference (IDOR) / Broken Access Control pada fitur Allocations.
3. Server-Side JavaScript Injection pada fitur Contributions.

Perubahan source code telah diterapkan pada ketiga area. Retest IDOR dan Server-Side JavaScript Injection menunjukkan hasil sesuai tujuan remediasi. Pada Research, input berbentuk URL ditolak oleh validasi server-side, sedangkan alur normal AAPL berhasil menampilkan tombol Yahoo Finance dan membuka halaman quote pada URL yang diharapkan di tab browser terpisah.

**Hasil CVSS v3.1 (Base Score):** satu temuan High (8.8) dan dua temuan Medium (5.0 dan 4.3). Vector dan alasan penilaian dijelaskan pada Bagian 3.

**Batas klaim:** tiga temuan ini adalah temuan yang dipilih untuk mini project, bukan pernyataan bahwa seluruh kerentanan OWASP NodeGoat telah ditemukan atau diperbaiki.

## 2. Scope and Environment

### Scope

Pengujian dibatasi pada instance lokal:

- Application: `http://localhost:4000`
- Backend: Node.js / Express
- Database: MongoDB
- Runtime: Docker Compose
- Operating environment: Ubuntu WSL2

Tidak dilakukan pengujian terhadap sistem produksi atau target eksternal. Pengujian SSRF menggunakan HTTP listener lokal yang dikendalikan sendiri.

### Methodology

1. Source-code review.
2. Identifikasi kandidat kerentanan.
3. Pengujian awal pada lingkungan lokal.
4. Implementasi remediation.
5. Rebuild dan restart container web.
6. Retesting setelah remediation.
7. Dokumentasi perubahan before/after dan bukti pengujian.

## 3. Findings Summary and CVSS v3.1

| No. | Temuan | Komponen | CVSS v3.1 Base | Severity | Status |
|---|---|---|---:|---|---|
| 1 | Server-Side Request Forgery (SSRF) | Research | **5.0** | Medium | Remediasi diterapkan; URL tidak valid ditolak; alur AAPL dan tautan Yahoo Finance berhasil diverifikasi |
| 2 | IDOR / Broken Access Control | Allocations | **4.3** | Medium | Remediasi diterapkan; retest lokal lulus |
| 3 | Server-Side JavaScript Injection | Contributions | **8.8** | High | Remediasi diterapkan; retest input normal dan input JavaScript lulus |

### CVSS vectors and rationale

Penilaian berikut menggunakan CVSS v3.1 Base Score. Skor menilai prasyarat serangan dan dampak pada aplikasi berdasarkan implementasi serta skenario uji yang tercatat. Skor ini bukan hasil pemindaian otomatis.

| Temuan | Vector String | Alasan metrik utama |
|---|---|---|
| SSRF | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:L/I:N/A:N` | Endpoint dapat dipanggil melalui jaringan oleh pengguna yang sudah login. URL target dikendalikan request pengguna. Respons target dikembalikan oleh backend, sehingga dampak kerahasiaan lintas-scope dinilai Low. Tidak ada dampak integritas atau ketersediaan yang dibuktikan. |
| IDOR | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:N/A:N` | Pengguna terautentikasi dapat mengganti identifier path untuk membaca alokasi akun lain. Dampak yang dibuktikan berupa pengungkapan data alokasi dengan tingkat kerahasiaan Low; tidak ada perubahan data atau gangguan layanan yang dibuktikan. |
| Server-Side JavaScript Injection | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` | Pengguna terautentikasi dapat mengirim nilai ke `eval()` yang dieksekusi dalam proses aplikasi. Eksekusi kode di proses server berpotensi membaca atau mengubah data aplikasi serta mengganggu proses aplikasi. Scope dinilai Unchanged karena dampak dinilai berada pada otoritas aplikasi yang rentan. |

**Asumsi dan batas penilaian:** seluruh route terkait memerlukan login (`PR:L`). Untuk SSRF, `S:C` dipakai karena request yang dikirim server dapat menyentuh layanan/tujuan lain di luar otoritas aplikasi; pengujian membuktikan request menuju listener lokal yang dikendalikan sendiri, bukan eksploitasi layanan internal produksi. Penilaian ini perlu ditinjau ulang apabila konteks deployment sebenarnya berbeda.

---

## 4. Finding 1 — Server-Side Request Forgery (SSRF)

### Affected Files

- `app/routes/research.js`
- `app/views/research.html`

### Description

Pada implementasi awal, backend menggabungkan parameter `url` dan `symbol` dari request pengguna, kemudian meneruskannya ke `needle.get()`. Karena parameter `url` dapat dikendalikan pengguna, server dapat diarahkan untuk membuat request ke tujuan yang tidak dimaksudkan.

### Initial PoC

Catatan pengujian awal pada `audit-source-candidates.md` Bagian 7–8 merekam bahwa request ke HTTP listener lokal `127.0.0.1:5001` berhasil dilakukan oleh aplikasi. Marker `LOCAL_SSRF_PROOF_OK` ditampilkan pada respons, dan listener mencatat dua request `GET /health-check`. Pengujian dibatasi pada listener lokal yang dikendalikan sendiri.

Catatan ini merupakan transkripsi hasil pengujian yang tercatat saat kegiatan berlangsung. Screenshot PoC awal dan output listener mentah tidak ditemukan dalam paket akhir; oleh karena itu, catatan tekstual tidak diklaim sebagai screenshot atau log mentah.

### Potential Impact

SSRF dapat membuat server mengakses layanan atau resource yang tidak semestinya dapat dijangkau langsung oleh pengguna. Karena respons request juga diproses oleh aplikasi, informasi dari tujuan yang dapat dijangkau server berpotensi terekspos kepada pengguna peminta.

### Final Remediation

Implementasi akhir menghilangkan request HTTP server-side dari route Research:

- Menghapus pemanggilan `needle.get()` dan ketergantungan route terhadap parameter `url`.
- Menetapkan host dasar Yahoo Finance secara statis melalui `STOCK_QUOTE_BASE_URL`.
- Memvalidasi simbol saham menggunakan `STOCK_SYMBOL_PATTERN`.
- Menggunakan `encodeURIComponent()` saat membentuk URL.
- Menampilkan tautan eksternal ke Yahoo Finance dari template Research.
- Tautan dibuka pada tab baru dengan `rel="noopener noreferrer"`.

Dengan rancangan akhir ini, backend tidak lagi mengambil atau mem-proxy konten Yahoo Finance. Aplikasi hanya membentuk tautan dengan host yang ditentukan aplikasi dan menyerahkan navigasi ke browser pengguna.

### Retesting after remediation

- Input berbentuk URL: `https://127.0.0.1:5001`.
- Endpoint: `GET /research?symbol=...`.
- Respons browser: HTTP `400 Bad Request`.
- Pesan aplikasi: `Invalid stock symbol.`
- Catatan pengujian listener setelah log dikosongkan menyatakan tidak ada request yang diterima.
- Source code akhir tidak mengimpor Needle dan tidak memanggil fungsi HTTP request.

Screenshot browser/DevTools untuk penolakan input tersedia. Screenshot output listener mentah tidak tersedia; bukti catatan audit tersedia di `evidence/ssrf/ssrf-initial-poc-record.md` dan `audit-source-candidates.md`.

### Functional Verification — final UI

**Status: lulus pada 13 December 2026.** Retest dilakukan pada instance lokal setelah image Docker web dibangun ulang dan container dibuat ulang.

- Halaman aplikasi: `http://localhost:4000/research?symbol=AAPL`.
- Aplikasi menampilkan `Stock symbol selected: AAPL` dan tombol `Open Quote at Yahoo Finance`.
- Tombol diklik dan browser berhasil membuka halaman Apple Inc. di Yahoo Finance.
- URL tujuan yang terlihat pada address bar: `https://finance.yahoo.com/quote/AAPL/`.
- Source template menetapkan `target="_blank"` dan `rel="noopener noreferrer"`; browser menampilkan halaman tujuan terpisah dari tab aplikasi.

Dua screenshot hasil retest akhir disimpan pada `evidence/ssrf/`.

### Evidence

- `evidence/ssrf/ssrf-retest-invalid-symbol-http400.png` — browser dan DevTools menunjukkan input berbentuk URL ditolak dengan HTTP 400.
- `evidence/ssrf/ssrf-retest-audit-notes.png` — screenshot catatan terminal; bukan output listener mentah.
- `evidence/ssrf/ssrf-initial-poc-record.md` — catatan tekstual transkripsi PoC awal dari audit notes.
- `evidence/ssrf/ssrf-final-ui-aapl-nodegoat.png` — halaman Research final menampilkan AAPL dan tombol Yahoo Finance.
- `evidence/ssrf/ssrf-final-yahoo-finance-aapl.png` — halaman tujuan Yahoo Finance dengan URL quote AAPL pada address bar.

### Before/After

- `before-after/ssrf/research.js.before`
- `before-after/ssrf/research.js.after`
- `before-after/ssrf/research.html.before`
- `before-after/ssrf/research.html.after`
- `before-after/ssrf/research.patch.diff`

---

## 5. Finding 2 — IDOR / Broken Access Control

### Affected Files

- `app/routes/allocations.js`
- `app/routes/index.js`
- `app/views/layout.html`
- `app/views/allocations.html`

### Description

Implementasi awal mengambil identitas pengguna dari parameter path `/allocations/:userId`. Pengguna yang telah login dapat mengganti identifier tersebut untuk mencoba membaca data alokasi milik pengguna lain.

### Potential Impact

Pengguna dapat membaca informasi alokasi milik akun lain apabila backend tidak memastikan bahwa objek yang diminta memang milik pengguna pada session aktif.

### Remediation

- Mengambil `userId` dari `req.session`.
- Mengubah route menjadi `GET /allocations`.
- Menghapus `userId` dari URL navigasi.
- Mengubah action form filter agar tidak menyertakan identifier pengguna pada URL.

### Retesting

Pengujian lokal dilakukan menggunakan akun John Doe:

- Sebelum remediasi, `/allocations/2` menampilkan data John Doe.
- Sebelum remediasi, `/allocations/3` menampilkan data Will Smith.
- Setelah remediasi, `/allocations?userId=3` tetap menampilkan data John Doe.
- Route lama `/allocations/3` menghasilkan `Cannot GET /allocations/3`.
- Handler mengambil identitas pengguna dari session.

**Status:** retest IDOR berhasil pada skenario pengujian lokal.

### Evidence

- `evidence/idor/idor-before-user-id-2-john-doe.png`
- `evidence/idor/idor-before-user-id-3-will-smith.png`
- `evidence/idor/idor-after-query-userid-3-still-session-user-john-doe.png`
- `evidence/idor/idor-after-legacy-route-rejected.png`

### Before/After

- `before-after/idor/`

---

## 6. Finding 3 — Server-Side JavaScript Injection

### Affected File

- `app/routes/contributions.js`

### Description

Implementasi awal menggunakan `eval()` terhadap nilai input pengguna pada field `preTax`, `afterTax`, dan `roth`. Input tersebut dievaluasi sebagai JavaScript sebelum validasi kontribusi dilakukan.

### Initial PoC

Catatan pengujian awal pada `audit-source-candidates.md` Bagian 19 merekam input berikut pada field `preTax`:

```javascript
console.log("SSJS_POC_REACHED") || NaN
```

Field `afterTax` dan `roth` diisi `0`. Aplikasi menampilkan `Invalid contribution percentages`, tetapi container log mencatat marker `SSJS_POC_REACHED`. Ini menunjukkan ekspresi JavaScript dievaluasi sebelum validasi menolak nilai numeriknya.

Catatan ini ditranskripsikan ke `evidence/js-injection/ssjs-initial-poc-record.md`. Screenshot awal yang memperlihatkan marker pada log server tidak tersedia di paket; klaim bukti dibatasi pada catatan tekstual tersebut dan source-code review.

### Potential Impact

Input yang dievaluasi sebagai kode dapat menjalankan JavaScript di dalam proses server. Dampak lanjutannya bergantung pada hak akses proses aplikasi dan objek yang dapat dijangkau oleh kode tersebut.

### Remediation

- Menghapus pemakaian `eval()`.
- Memproses input melalui fungsi `parsePercentage()`.
- Menerima format angka desimal biasa saja.
- Mengubah nilai valid menjadi `Number`.
- Menolak nilai non-finite dan nilai negatif.
- Mempertahankan batas total kontribusi maksimum 30%.

### Retesting

**Input normal:**
- Pre-Tax: 6%.
- Roth: 5%.
- After-Tax: 5%.
- Aplikasi menampilkan `Contributions updated successfully.`

**Input JavaScript:**
- Field Pre-Tax diisi `console.log("SSJS_RETEST_MARKER")`.
- Field lain diisi angka.
- Aplikasi menampilkan `Invalid contribution percentages`.
- Pencarian log container tidak menemukan marker `SSJS_RETEST_MARKER`.

Tidak ditemukan indikasi bahwa marker retest dieksekusi.

**Status:** retest lokal untuk input normal dan penolakan input nonnumerik berhasil.

### Evidence

- `evidence/js-injection/ssjs-initial-poc-record.md` — catatan tekstual transkripsi PoC sebelum remediasi.
- `evidence/js-injection/js-injection-normal-input-form.png`
- `evidence/js-injection/js-injection-normal-input-update-success.png`
- `evidence/js-injection/js-injection-test-payload-entered.png`
- `evidence/js-injection/js-injection-nonnumeric-input-rejected.png`
- `evidence/js-injection/js-injection-server-log-marker-not-found.png`

### Before/After

- `before-after/js-injection/`

---

## 7. Limitations and Remaining Verification

1. Pengujian hanya dilakukan pada instance NodeGoat lokal.
2. Catatan PoC awal SSRF dan SSJS tersedia sebagai transkripsi tertulis dari audit notes. Screenshot awal dan output listener/log mentah tidak tersedia di paket ini; hal tersebut dinyatakan secara terbuka dan tidak diganti dengan bukti buatan.
3. Screenshot `ssrf-retest-audit-notes.png` adalah catatan diagnosis, bukan output listener mentah.
4. Source code masih memiliki jalur latihan lain di luar tiga temuan yang dipilih. Contohnya, `app/data/allocations-dao.js` masih memuat query `$where` yang menggunakan `threshold` dari pengguna. Jalur tersebut tidak termasuk remediasi tiga temuan dalam laporan ini.
5. CVSS merupakan penilaian Base Score berdasarkan skenario dan dampak yang dijelaskan. Jika konteks deployment, autentikasi, atau akses jaringan berbeda, vector dan score perlu dievaluasi ulang.

## 8. Conclusion

Tiga temuan terpilih telah mendapatkan perubahan source code dan retest lokal. Retest Research membuktikan bahwa input berbentuk URL ditolak dan alur normal AAPL menampilkan tautan ke Yahoo Finance pada URL quote yang diharapkan. Retest IDOR dan Server-Side JavaScript Injection juga menunjukkan hasil sesuai tujuan remediasi.

Penilaian CVSS v3.1 dan bukti browser final telah ditambahkan. Temuan di luar tiga ruang lingkup terpilih tidak diklaim telah diremediasi.

---
