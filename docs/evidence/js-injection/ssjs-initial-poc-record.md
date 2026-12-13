# Server-Side JavaScript Injection — Initial PoC Evidence Record

**Jenis bukti:** transkripsi catatan pengujian yang dibuat saat kegiatan berlangsung; bukan screenshot asli atau log container mentah.  
**Sumber catatan:** `docs/audit-source-candidates.md`, Bagian 19.  
**Target:** OWASP NodeGoat lokal.  
**Endpoint:** `POST /contributions`.  
**Akun:** John Doe (akun demo lokal).

## Recorded input

Field `preTax`:

```javascript
console.log("SSJS_POC_REACHED") || NaN
```

Field `afterTax`: `0`  
Field `roth`: `0`

## Recorded observation

- Browser menampilkan `Invalid contribution percentages`.
- Container log mencatat `SSJS_POC_REACHED`.
- Route menggunakan `eval()` sebelum validasi kontribusi.
- Validasi kemudian menolak nilai `NaN`, tetapi ekspresi JavaScript sudah dievaluasi.

## Interpretation

Catatan tersebut mendukung eksekusi ekspresi JavaScript yang dikendalikan input pengguna di dalam proses server sebelum validasi. Pengujian dibatasi pada aplikasi NodeGoat lokal.

## Evidence limitation

Screenshot awal yang memperlihatkan marker pada log server tidak terdapat dalam paket yang diperiksa. Dokumen ini mentranskripsikan hasil yang tertulis dalam audit notes dan tidak diklaim sebagai screenshot atau log mentah.
