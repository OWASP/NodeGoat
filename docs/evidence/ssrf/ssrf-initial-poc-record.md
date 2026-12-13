# SSRF Initial PoC — Evidence Record

**Jenis bukti:** transkripsi catatan pengujian yang dibuat saat kegiatan berlangsung; bukan screenshot asli atau log listener mentah.  
**Sumber catatan:** `docs/audit-source-candidates.md`, Bagian 7–8.  
**Target:** OWASP NodeGoat pada lingkungan lokal.  
**Endpoint:** `GET /research`.  
**Listener lokal yang dikendalikan penguji:** `127.0.0.1:5001`.

## Recorded observation

- Implementasi awal menerima parameter `url` dan `symbol` dari request.
- URL tujuan yang dibentuk backend diarahkan ke listener lokal.
- Marker respons yang dicatat: `LOCAL_SSRF_PROOF_OK`.
- Listener mencatat dua request `GET /health-check`.
- Respons listener diterima dan ditampilkan kembali oleh halaman Research.
- Pengujian dilakukan hanya pada listener lokal yang dikendalikan sendiri.

## Interpretation

Catatan tersebut mendukung bahwa implementasi awal membuat request HTTP server-side ke tujuan yang dikendalikan pengguna serta meneruskan respons. Ini merupakan bukti tekstual atas SSRF pada lab lokal.

## Evidence limitation

File screenshot awal yang disebut dalam audit note (`assets/poc-3.png` dan `assets/poc-3-log.png`) tidak terdapat dalam paket yang diperiksa. Dokumen ini hanya mentranskripsikan hasil yang tercatat dan tidak dimaksudkan sebagai pengganti screenshot atau output listener mentah.
