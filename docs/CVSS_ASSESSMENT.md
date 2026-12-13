# CVSS v3.1 Assessment — OWASP NodeGoat Mini Project

Skor di bawah adalah **Base Score CVSS v3.1**, ditentukan dari skenario serangan yang didokumentasikan dalam `REPORT.md`. Nilai bukan hasil pemindaian otomatis.

| Finding | Vector | Score | Severity |
|---|---|---:|---|
| SSRF — Research | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:C/C:L/I:N/A:N` | 5.0 | Medium |
| IDOR — Allocations | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:N/A:N` | 4.3 | Medium |
| Server-Side JavaScript Injection — Contributions | `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H` | 8.8 | High |

## Metric rationale

### SSRF — Research

- **AV:N / AC:L:** pengguna mengirim request ke endpoint web yang dapat diakses melalui jaringan; tidak ada kondisi kompleks tambahan yang tercatat.
- **PR:L:** route Research dilindungi middleware login.
- **UI:N:** tidak diperlukan tindakan pengguna lain.
- **S:C:** request server-side dapat mencapai tujuan atau layanan lain di luar otoritas aplikasi yang rentan.
- **C:L / I:N / A:N:** respons dari tujuan dapat dikembalikan ke peminta, tetapi perubahan data atau gangguan ketersediaan tidak dibuktikan.

### IDOR — Allocations

- **AV:N / AC:L / PR:L / UI:N:** pengguna yang sudah login dapat mengubah identifier pada path tanpa interaksi korban.
- **S:U:** dampak berada pada sumber daya aplikasi yang sama.
- **C:L / I:N / A:N:** pengujian membuktikan data alokasi akun lain dapat dibaca; perubahan atau penghapusan data tidak dibuktikan.

### Server-Side JavaScript Injection — Contributions

- **AV:N / AC:L / PR:L / UI:N:** input dikirim ke endpoint POST yang memerlukan login, tanpa interaksi korban lain.
- **S:U:** eksekusi terjadi di proses aplikasi yang rentan.
- **C:H / I:H / A:H:** evaluasi JavaScript langsung dari input pengguna berpotensi mengakses data dan kapabilitas proses Node.js yang sama. Nilai dampak ini mengasumsikan tidak ada sandbox terpisah yang membatasi `eval()`.

## Notes

CVSS menilai skenario yang dijelaskan, bukan jaminan eksploitabilitas pada semua deployment. Jika autentikasi dihapus, jika proses dijalankan dengan izin yang berbeda, atau jika pembatas jaringan mengubah jangkauan SSRF, vector perlu disesuaikan.
