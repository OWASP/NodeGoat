# Catatan Audit Source Code — OWASP NodeGoat

Tanggal: 11-12-2026 21:06 WIB
Target: NodeGoat (Local Environment)
Tahap: Source Code Audit

## 1. Research Route
```javascript
     1	const ResearchDAO = require("../data/research-dao").ResearchDAO;
     2	const needle = require("needle");
     3	const {
     4	    environmentalScripts
     5	} = require("../../config/config");
     6	
     7	function ResearchHandler(db) {
     8	    "use strict";
     9	
    10	    const researchDAO = new ResearchDAO(db);
    11	
    12	    this.displayResearch = (req, res) => {
    13	
    14	        if (req.query.symbol) {
    15	            const url = req.query.url + req.query.symbol;
    16	            return needle.get(url, (error, newResponse, body) => {
    17	                if (!error && newResponse.statusCode === 200) {
    18	                    res.writeHead(200, {
    19	                        "Content-Type": "text/html"
    20	                    });
    21	                }
    22	                res.write("<h1>The following is the stock information you requested.</h1>\n\n");
    23	                res.write("\n\n");
    24	                if (body) {
    25	                    res.write(body);
    26	                }
    27	                return res.end();
    28	            });
    29	        }
    30	
    31	        return res.render("research", {
    32	            environmentalScripts
    33	        });
    34	    };
    35	
    36	}
    37	
    38	module.exports = ResearchHandler;
```

## 2. Research DAO
```javascript
     1	/* The ResearchDAO must be constructed with a connected database object */
     2	function ResearchDAO(db) {
     3	
     4	    "use strict";
     5	
     6	    /* If this constructor is called without the "new" operator, "this" points
     7	     * to the global object. Log a warning and call it correctly. */
     8	    if (false === (this instanceof ResearchDAO)) {
     9	        console.log("Warning: ResearchDAO constructor called without 'new' operator");
    10	        return new ResearchDAO(db);
    11	    }
    12	
    13	    this.getBySymbol = (symbol, callback) => {
    14	
    15	        const searchCriteria = () => {
    16	
    17	            if (symbol) {
    18	                console.log("in if symbol");
    19	                return {
    20	                    symbol
    21	                };
    22	            }
    23	        };
    24	    };
    25	}
    26	
    27	module.exports = { ResearchDAO };
```

## 3. Contributions Route
```javascript
     1	const ContributionsDAO = require("../data/contributions-dao").ContributionsDAO;
     2	const {
     3	    environmentalScripts
     4	} = require("../../config/config");
     5	
     6	/* The ContributionsHandler must be constructed with a connected db */
     7	function ContributionsHandler(db) {
     8	    "use strict";
     9	
    10	    const contributionsDAO = new ContributionsDAO(db);
    11	
    12	    this.displayContributions = (req, res, next) => {
    13	        const {
    14	            userId
    15	        } = req.session;
    16	
    17	        contributionsDAO.getByUserId(userId, (error, contrib) => {
    18	            if (error) return next(error);
    19	
    20	            contrib.userId = userId; //set for nav menu items
    21	            return res.render("contributions", {
    22	                ...contrib,
    23	                environmentalScripts
    24	            });
    25	        });
    26	    };
    27	
    28	    this.handleContributionsUpdate = (req, res, next) => {
    29	
    30	        /*jslint evil: true */
    31	        // Insecure use of eval() to parse inputs
    32	        const preTax = eval(req.body.preTax);
    33	        const afterTax = eval(req.body.afterTax);
    34	        const roth = eval(req.body.roth);
    35	
    36	        /*
    37	        //Fix for A1 -1 SSJS Injection attacks - uses alternate method to eval
    38	        const preTax = parseInt(req.body.preTax);
    39	        const afterTax = parseInt(req.body.afterTax);
    40	        const roth = parseInt(req.body.roth);
    41	        */
    42	        const {
    43	            userId
    44	        } = req.session;
    45	
    46	        //validate contributions
    47	        const validations = [isNaN(preTax), isNaN(afterTax), isNaN(roth), preTax < 0, afterTax < 0, roth < 0];
    48	        const isInvalid = validations.some(validation => validation);
    49	        if (isInvalid) {
    50	            return res.render("contributions", {
    51	                updateError: "Invalid contribution percentages",
    52	                userId,
    53	                environmentalScripts
    54	            });
    55	        }
    56	        // Prevent more than 30% contributions
    57	        if (preTax + afterTax + roth > 30) {
    58	            return res.render("contributions", {
    59	                updateError: "Contribution percentages cannot exceed 30 %",
    60	                userId,
    61	                environmentalScripts
    62	            });
    63	        }
    64	
    65	        contributionsDAO.update(userId, preTax, afterTax, roth, (err, contributions) => {
    66	
    67	            if (err) return next(err);
    68	
    69	            contributions.updateSuccess = true;
    70	            return res.render("contributions", {
    71	                ...contributions,
    72	                environmentalScripts
    73	            });
    74	        });
    75	
    76	    };
    77	
    78	}
    79	
    80	module.exports = ContributionsHandler;
```

## 4. Evaluasi Awal Kandidat Kerentanan

### Kandidat 1 — IDOR
- Kategori: A01:2021 Broken Access Control
- Lokasi: app/routes/allocations.js
- Indikasi: userId berasal dari req.params.
- Status: Belum dibuktikan melalui PoC.

### Kandidat 2 — Server-Side JavaScript Injection
- Kategori: A03:2021 Injection
- Lokasi: app/routes/contributions.js
- Indikasi: Input diproses menggunakan eval().
- Status: Belum dibuktikan melalui PoC.

### Kandidat 3 — SSRF
- Kategori: A10:2021 Server-Side Request Forgery
- Lokasi: app/routes/research.js
- Indikasi: URL dari query pengguna diberikan ke needle.get().
- Status: Menunggu pemeriksaan route dan PoC lokal.

Catatan: Ketiga kandidat belum dinyatakan sebagai temuan final.

## 5. Pemeriksaan Jalur SSRF

### A. Route Mapping
```javascript
    62	    // Allocations Page
    63	    app.get("/allocations/:userId", isLoggedIn, allocationsHandler.displayAllocations);
    64	
    65	    // Memos Page
    66	    app.get("/memos", isLoggedIn, memosHandler.displayMemos);
    67	    app.post("/memos", isLoggedIn, memosHandler.addMemos);
    68	
    69	    // Handle redirect for learning resources link
    70	    app.get("/learn", isLoggedIn, (req, res) => {
    71	        // Insecure way to handle redirects by taking redirect url from query string
    72	        return res.redirect(req.query.url);
    73	    });
    74	
    75	    // Research Page
    76	    app.get("/research", isLoggedIn, researchHandler.displayResearch);
    77	
    78	    // Mount tutorial router
    79	    app.use("/tutorial", tutorialRouter);
    80	
```

### B. Research View
```html
     1	{% extends "./layout.html" %} {% block title %}Research{% endblock %} {% block content %}
     2	
     3	<div class="row">
     4	    <div class="col-lg-12">
     5	
     6	        <div class="panel panel-default">
     7	            <div class="panel-heading">
     8	                <h3 class="panel-title">
     9	                    Stock Market Research
    10	                </h3>
    11	            </div>
    12	
    13	            <div class="panel-body">
    14	
    15	                <form action="/research" method="get" role="search">
    16	                    <div class="form-group">
    17	                        <input type="hidden" id="url" name="url" value="https://finance.yahoo.com/quote/"/>
    18	                        <input type="text" class="form-control" placeholder="Stock Symbol" name="symbol" />
    19	                        <p class="help-block">Enter Stock Symbol.</p>
    20	                    </div>
    21	
    22	                    <button type="submit" class="btn btn-primary">Submit</button>
    23	                </form>
    24	
    25	            </div>
    26	        </div>
    27	
    28	    </div>
    29	</div>
    30	{% endblock %}
```

### C. Needle Dependency
```text
19:    "needle": "2.2.4",
```


## 6. Kesiapan Lingkungan Pengujian

- Docker Desktop Engine: Running.
- Container nodegoat-web-1: Up.
- Container nodegoat-mongo-1: Up.
- Port aplikasi: localhost:4000.
- Docker Compose berhasil dijalankan setelah Docker Desktop aktif.
- Peringatan atribut version obsolete tidak menghambat container.

Status: Lingkungan siap untuk pengujian lokal.

## 7. Hasil PoC SSRF

- Target: OWASP NodeGoat (Local Environment)
- Endpoint: GET /research
- Lokasi kode: app/routes/research.js
- Input: Parameter URL dan symbol.
- Listener pengujian: 127.0.0.1:5001
- Marker respons: LOCAL_SSRF_PROOF_OK
- Bukti tambahan: Request GET /health-check tercatat pada listener.
- Hasil: NodeGoat melakukan HTTP request ke alamat yang dikendalikan pengguna dan meneruskan responsnya.
- Status: SSRF berhasil dibuktikan pada lingkungan lokal.
- Batas pembuktian: Hanya menggunakan listener lokal yang dikendalikan sendiri.
- Remediation: Belum dilakukan.


## 8. Konfirmasi Hasil PoC SSRF

- Browser menampilkan marker LOCAL_SSRF_PROOF_OK.
- Listener lokal menerima dua request GET /health-check.
- Kedua request tercatat setelah log dikosongkan.
- NodeGoat berhasil mengambil dan menampilkan respons listener lokal.
- Kesimpulan: SSRF terbukti pada lingkungan pengujian lokal.
- Bukti: assets/poc-3.png dan assets/poc-3-log.png.
- Remediation: Belum dilakukan.

## 9. Pemeriksaan Docker dan Database

- Dockerfile menggunakan COPY untuk memasukkan source code.
- Container web tidak menggunakan bind mount.
- Perubahan source code membutuhkan rebuild image.
- Startup web menjalankan artifacts/db-reset.js sebelum npm start.
- Script reset menghapus collection users, allocations,
  contributions, memos, dan counters.
- Database diisi ulang dengan akun dan data pengujian bawaan.
- Log setelah restart mengonfirmasi database reset berhasil.
- Keputusan: hanya rebuild dan recreate service web.
- Service MongoDB tidak direcreate.

Status: Deployment configuration telah diperiksa.

## 10. SSRF Retest Setelah Remediation

- Endpoint: GET /research
- Input pengujian: URL listener lokal 127.0.0.1:5001
- Symbol: health-check
- Respons browser: Stock information provider returned an error.
- Respons marker LOCAL_SSRF_PROOF_OK: Tidak muncul.
- Log listener setelah dikosongkan: Tidak mencatat request.
- Hasil: URL tujuan yang diberikan pengguna tidak lagi digunakan
  oleh backend.
- Kesimpulan: Percobaan SSRF yang sebelumnya berhasil kini
  berhasil diblokir oleh patch.
- Catatan: Fungsi pencarian saham normal masih perlu diuji.

## 11. Pengujian Validasi Input Setelah Remediation

- Parameter symbol diuji dengan input <script>.
- Respons aplikasi: Invalid stock symbol.
- HTTP status: 400.
- Listener SSRF tidak menerima request.
- Jumlah baris log listener: 0.
- Kesimpulan: Input simbol yang tidak valid berhasil ditolak.

Status: Pengujian validasi input berhasil.

## 12. Diagnosis Normal Stock Search — Redirect Handling

Pengujian dilakukan langsung dari container web menggunakan Needle 2.2.4.

### A. URL tanpa trailing slash
- URL: https://finance.yahoo.com/quote/AAPL
- Error: none
- HTTP Status: 301
- Location: https://finance.yahoo.com/quote/AAPL/
- Body Length: 4511 bytes

### B. URL dengan trailing slash
- URL: https://finance.yahoo.com/quote/AAPL/
- Error: none
- HTTP Status: 200
- Location: none
- Body Length: 1229967 bytes

### C. Analisis
- URL tanpa trailing slash menghasilkan redirect HTTP 301.
- URL dengan trailing slash menghasilkan HTTP 200.
- Opsi follow_max: 0 tetap dipertahankan.
- URL tujuan tetap dikendalikan oleh backend.
- Perubahan trailing slash diterapkan pada URL builder.

Status: Diagnosis redirect selesai.
Catatan: Fungsi pencarian melalui aplikasi NodeGoat masih perlu
diverifikasi setelah image dibangun ulang.

## 13. Verifikasi Fungsi Normal Stock Search

- Endpoint: GET /research?symbol=AAPL
- Provider: Yahoo Finance
- Respons upstream: HTTP 200
- Konten Apple Inc. (AAPL) berhasil diterima.
- Konten berhasil ditampilkan melalui halaman Research NodeGoat.

### Keterbatasan Navigasi
- Interaksi dengan form internal Yahoo Finance mengarah ke
  localhost:4000/lookup/.
- NodeGoat tidak memiliki route /lookup/.
- Browser menampilkan Cannot GET /lookup/.
- Penyebab: relative URL pada HTML provider diselesaikan
  menggunakan origin aplikasi lokal.

Kesimpulan:
Pengambilan dan penampilan konten saham berhasil.
Navigasi internal dari HTML provider bukan bagian dari
fungsi yang didukung oleh implementasi proxy sederhana ini.
Temuan ini bukan bukti SSRF kembali terbuka.

## 14. IDOR — Preliminary PoC

- Endpoint: GET /allocations/:userId
- Pengujian pertama: /allocations/2
- Data pemilik: John Doe
- Pengujian kedua: /allocations/3
- Data pemilik: Will Smith
- Hasil: Pergantian ID URL menampilkan data pemilik berbeda.
- Indikasi: Handler menggunakan req.params.userId.
- Status: Menunggu konfirmasi identitas session.

## 15. IDOR — PoC Confirmed

- Authenticated user: John Doe (userId 2).
- Target object owner: Will Smith (userId 3).

### Baseline
- GET /allocations/2 menampilkan data John Doe.

### PoC
- Session tetap menggunakan John Doe.
- URL diubah menjadi /allocations/3.
- Aplikasi menampilkan Asset Allocations for Will Smith.
- Identitas John Doe dikonfirmasi melalui halaman Profile.

### Impact
Pengguna yang sudah login dapat membaca data alokasi
milik pengguna lain dengan mengubah identifier pada URL.

### Root Cause
Handler mengambil userId dari req.params,
tanpa memverifikasi kepemilikan objek terhadap session.

Status: IDOR berhasil dibuktikan pada lingkungan lokal.
Remediation: Belum dilakukan.

## 16. IDOR Remediation Implementation

- allocations.js: userId diambil dari req.session.
- index.js: endpoint diubah menjadi GET /allocations.
- layout.html: navigasi tidak lagi menggunakan userId pada URL.
- allocations.html: action form filter tidak lagi menggunakan userId.
- Tujuan: mengikat akses data alokasi pada identitas session.
- JavaScript syntax check: berhasil.
- Status: Patch diterapkan, menunggu retest.

## 17. IDOR Retest Setelah Remediation

### A. Akses data sendiri
- Endpoint: GET /allocations
- Session user: user1 (John Doe).
- Hasil: Data alokasi John Doe berhasil ditampilkan.

### B. Manipulasi path identifier
- Endpoint: GET /allocations/3
- Hasil: Cannot GET /allocations/3.
- Kesimpulan: Route lama yang menerima userId melalui
  path sudah tidak tersedia.

### C. Manipulasi query parameter
- Endpoint: GET /allocations?userId=3
- Hasil: Data yang ditampilkan tetap milik John Doe.
- Kesimpulan: Parameter userId dari query tidak memengaruhi
  identitas pemilik data.

### D. Kesimpulan
- Handler mengambil userId dari req.session.
- Route dan template tidak lagi menggunakan userId pada URL.
- Percobaan mengakses alokasi pengguna lain tidak berhasil.

Status: IDOR remediation retest berhasil.

## 19. Server-Side JavaScript Injection — PoC Before Remediation

### A. Lingkungan Pengujian
- Target: OWASP NodeGoat lokal.
- Endpoint: POST /contributions.
- Pengguna: John Doe.
- File: app/routes/contributions.js.

### B. Input Pengujian
- Field preTax:
  console.log("SSJS_POC_REACHED") || NaN
- Field afterTax: 0
- Field roth: 0

### C. Hasil Pengujian
- Browser menampilkan:
  Invalid contribution percentages
- Container log menampilkan:
  SSJS_POC_REACHED

### D. Analisis
- Input pengguna dievaluasi menggunakan eval().
- Ekspresi JavaScript berhasil dijalankan pada server.
- Validasi input dilakukan setelah evaluasi.
- Request berhenti sebelum pemanggilan DAO update.

### E. Kesimpulan
Eksekusi JavaScript melalui input pengguna berhasil
dibuktikan pada lingkungan NodeGoat lokal.

Kategori: A03:2021 Injection.
Jenis: Server-Side JavaScript Injection.
Status: PoC berhasil, menunggu remediation.

## 17. SSJS Injection Retest Setelah Remediasi

### Pengujian input normal
- Input: Pre-Tax 6%, Roth 5%, After-Tax 5%.
- Hasil: Contributions updated successfully.
- Kesimpulan: Fungsi normal tetap berjalan.

### Pengujian input JavaScript
- Field Pre-Tax: console.log("SSJS_RETEST_MARKER")
- Field lainnya: 5 dan 5.
- Hasil aplikasi: Invalid contribution percentages.
- Pemeriksaan log: SSJS_RETEST_MARKER tidak ditemukan.
- Kesimpulan: Input nonnumerik ditolak dan tidak ada indikasi marker dieksekusi melalui pengujian ini.

Status: Remediasi SSJS Injection lolos pengujian normal dan input negatif.

## 18. IDOR Retest Setelah Remediasi

- Akun yang digunakan: John Doe.
- Request: GET /allocations?userId=3
- Hasil: Aplikasi tetap menampilkan alokasi John Doe.
- Request ke route lama: GET /allocations/3
- Hasil: Cannot GET /allocations/3.
- Kesimpulan: Identitas pengguna untuk pengambilan alokasi
  sekarang berasal dari session, bukan parameter URL.

Status: IDOR retest berhasil pada skenario pengujian lokal.


## 20. Final State — Research Route (13 December 2026)

Catatan pada bagian awal dokumen ini merekam baseline serta iterasi diagnosis/remediasi sebelumnya. Source code akhir dalam paket ZIP telah berubah lagi dibanding implementasi perantara yang memakai `needle.get()`.

Kondisi source code akhir:
- `app/routes/research.js` tidak lagi mengimpor Needle dan tidak melakukan HTTP request server-side.
- Host dasar ditetapkan di `STOCK_QUOTE_BASE_URL`.
- Simbol divalidasi melalui `STOCK_SYMBOL_PATTERN` dan di-encode sebelum URL dibentuk.
- `app/views/research.html` menampilkan tautan eksternal Yahoo Finance yang dibangun backend.
- Dengan demikian, Research versi akhir tidak lagi mem-proxy atau menampilkan HTML Yahoo Finance di dalam halaman NodeGoat.

Status:
- Input berbentuk URL telah ditolak dengan HTTP 400 pada pengujian lokal.
- Retest browser untuk alur tautan eksternal versi akhir masih perlu dibuktikan dengan screenshot.
- Arsip `research.js.after`, `research.html.after`, dan `research.patch.diff` diselaraskan dengan source code akhir pada paket ini.
