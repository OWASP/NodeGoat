# Evidence Index — OWASP NodeGoat Mini Project

Path di bawah ini relatif terhadap folder `docs/`.

## 1. SSRF — Research

| Evidence | What it supports |
|---|---|
| `evidence/ssrf/ssrf-initial-poc-record.md` | Transkripsi catatan PoC awal: marker `LOCAL_SSRF_PROOF_OK` dikembalikan dan listener lokal mencatat dua request `GET /health-check`. Bukan screenshot/log mentah. |
| `evidence/ssrf/ssrf-retest-invalid-symbol-http400.png` | Screenshot browser dan DevTools menunjukkan simbol berbentuk URL ditolak oleh endpoint Research dengan HTTP 400. |
| `evidence/ssrf/ssrf-retest-audit-notes.png` | Screenshot catatan terminal yang merangkum hasil diagnosis; bukan output listener mentah. |

| `evidence/ssrf/ssrf-final-ui-aapl-nodegoat.png` | Retest fungsional: halaman NodeGoat menampilkan AAPL dan tombol Yahoo Finance. |
| `evidence/ssrf/ssrf-final-yahoo-finance-aapl.png` | Retest fungsional: halaman Yahoo Finance untuk AAPL berhasil dibuka; URL quote terlihat pada address bar. |

**Hasil retest final:** lulus. Aplikasi menampilkan tombol untuk AAPL dan browser membuka URL `https://finance.yahoo.com/quote/AAPL/`.

**Batas bukti:** catatan PoC awal tersedia secara tekstual di `audit-source-candidates.md` Bagian 7–8. Screenshot awal yang dirujuk catatan tersebut tidak ada dalam paket.

## 2. IDOR / Broken Access Control — Allocations

| Evidence | What it supports |
|---|---|
| `evidence/idor/idor-before-user-id-2-john-doe.png` | Sebelum remediasi, `/allocations/2` menampilkan alokasi John Doe. |
| `evidence/idor/idor-before-user-id-3-will-smith.png` | Sebelum remediasi, mengganti path menjadi `/allocations/3` menampilkan alokasi Will Smith. |
| `evidence/idor/idor-after-query-userid-3-still-session-user-john-doe.png` | Setelah remediasi, `/allocations?userId=3` tetap menampilkan data John Doe. |
| `evidence/idor/idor-after-legacy-route-rejected.png` | Route lama `/allocations/3` tidak lagi tersedia dan menampilkan `Cannot GET`. |

## 3. Server-Side JavaScript Injection — Contributions

| Evidence | What it supports |
|---|---|
| `evidence/js-injection/ssjs-initial-poc-record.md` | Transkripsi catatan PoC awal: `console.log("SSJS_POC_REACHED") || NaN` dievaluasi dan marker tercatat di container log. Bukan screenshot/log mentah. |
| `evidence/js-injection/js-injection-normal-input-form.png` | Nilai kontribusi normal disiapkan untuk dikirim. |
| `evidence/js-injection/js-injection-normal-input-update-success.png` | Input numerik normal diterima dan aplikasi menampilkan pesan update berhasil. |
| `evidence/js-injection/js-injection-test-payload-entered.png` | String JavaScript uji dimasukkan ke field Pre-Tax pada lab lokal. |
| `evidence/js-injection/js-injection-nonnumeric-input-rejected.png` | Aplikasi menolak nilai nonnumerik dengan `Invalid contribution percentages`. |
| `evidence/js-injection/js-injection-server-log-marker-not-found.png` | Pencarian log container tidak menemukan marker retest setelah remediasi. |

**Batas bukti:** catatan PoC awal tersedia di `audit-source-candidates.md` Bagian 19. Screenshot awal yang memperlihatkan marker pada log server tidak ada dalam paket.

## 4. Review Notes

- Arsip before/after telah diselaraskan dengan source code yang ada pada paket ini.
- Screenshot menggunakan akun demo NodeGoat John Doe dan Will Smith, bukan data orang nyata.
- Bukti screenshot menunjukkan hasil yang diamati; bukti tersebut tidak menggantikan source-code review atau retest.
- Tiga temuan dalam laporan adalah temuan yang dipilih untuk mini project, bukan klaim bahwa seluruh jalur rentan NodeGoat telah ditangani.
- CVSS Base Score dan vector string telah ditetapkan di `REPORT.md`.
- Final browser verification Research AAPL selesai; screenshot hasil ada pada `evidence/ssrf/`.
