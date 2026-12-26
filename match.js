/* Mesin GeoPath: sensor data pribadi, baca profil, hitung kecocokan. Semua jalan di browser. */
var GP = typeof GP === 'undefined' ? (typeof require !== 'undefined' ? require('./roles.js') : {}) : GP;

/* ---------- 1. Sensor data pribadi ---------- */
GP.JUDUL_CV = /^[^A-Za-z]*(?:riwayat |data |about )?(?:pendidikan|education|pengalaman|(?:work |professional )?experience|employment|keahlian|(?:hard |soft |technical |key )?skills?|keterampilan|kemampuan|kompetensi|organisasi|organi[sz]ation|sertifikasi|sertifikat|certifi\w+|pelatihan|trainings?|kontak|contacts?|bahasa|languages?|profil|profile|summary|ringkasan|objective|tujuan|tentang|about|proyek|projects?|prestasi|penghargaan|awards?|achievements?|publikasi|publications?|referensi|references?|hobi|hobby|minat|interests?|software|tools)\b/i;
GP.redact = function (src, dariCV) {
  var found = {}, t = String(src || '').replace(/\r/g, '');
  function cut(label, re, keep) {
    t = t.replace(re, function () {
      found[label] = (found[label] || 0) + 1;
      return keep ? keep.apply(null, arguments) : ' ';
    });
  }
  cut('email', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g);
  cut('tautan profil', /(?:https?:\/\/|www\.)\S+|\b(?:linkedin|instagram|facebook|github|tiktok)\.com\/\S+/gi);
  cut('NPWP', /\b\d{2}\.\d{3}\.\d{3}\.\d[-.]\d{3}\.\d{3}\b/g);
  cut('NIK / nomor identitas', /\b\d{4}[ -]?\d{4}[ -]?\d{4}[ -]?\d{4}\b/g);
  cut('nomor telepon', /(?:\+?62|\b0)[\s.-]?8\d(?:[\s.-]?\d){7,10}\b|\(0\d{2,3}\)[\s.-]?\d(?:[\s.-]?\d){5,8}/g);
  cut('tanggal lahir', /\b(?:tempat[^\n:]{0,20}lahir|tanggal lahir|tgl\.? lahir|ttl|date of birth|born)\b[^\n.;]{0,60}/gi);
  cut('tanggal lahir', /\blahir (?:di|pada|tanggal|tahun)[^\n,.;]*(?:,? ?\d{1,2} \w+ \d{4})?/gi);
  cut('alamat', /\b(?:alamat|address)\b(?: (?:rumah|lengkap|ktp|domisili))?\s*[:\-](?:\b(?:jln?|no|km|kec|kel|kab|gg|rt|rw|blok|ds|dsn|kav|prov)\.|\.(?!\s+[A-Z])|[^\n;|.]){0,160}/gi);
  cut('alamat', /\b(?:[Jj][Ll][Nn]?\.?|JALAN|[Jj]alan|[Gg]ang|Gg\.)\s+(?=[A-Z0-9])(?:\b[A-Z]\.\s|\b(?:No|no|Km|km|Kec|Kel|Kab|Gg|RT|RW|Blok|Ds|Dsn|Kav|Prov)\.|\.(?!\s+[A-Z])|[^\n;|.]){3,120}/g);
  cut('alamat', /\brt\.?\s*\d+\s*\/?\s*rw\.?\s*\d+[^\n.;]{0,60}/gi);
  cut('data diri', /^[ \t]*(?:agama|religion|status(?: pernikahan| perkawinan)?|marital status|kewarganegaraan|nationality|jenis kelamin|gender|golongan darah|tinggi badan|berat badan|umur|usia|age)[ \t]*[:\-][^\n]*/gim);
  cut('nama', /^[ \t]*(?:nama(?: lengkap| panggilan)?|full name|name)[ \t]*[:\-][^\n]*/gim);
  cut('nama', /\b([Nn]ama (?:saya|gue|gw|gua|aku)|[Pp]erkenalkan,? (?:saya|gue|aku)|[Mm]y name is)\s+(?:adalah\s+)?[A-Z](?:\.|[\w']*)(?:\s+[A-Z](?:\.|[\w']*)){0,3}/g);
  cut('nama', /\b([Ss]aya|[Aa]ku|[Gg]u[ea]|[Gg]w)\s+(?!Geo|Teknik|Mahasis|Fresh|Lulusan|Alumni|Anak|Suka|Tertarik|Ingin|Mau|Dari|Sedang|Bukan|Tidak|Metal|Tambang|Lingkungan)[A-Z][a-z']+(?:\s[A-Z][a-z']+){0,2}(?=\s*,|\s+(?:dari|mahasis\w+|lulusan|alumni|umur|usia)\b)/g, function (m, a) { return a; });
  cut('nama', /\bbernama\s+[A-Z][\w']*(?:\s+[A-Z][\w']*){0,2}/g);
  cut('nama', /^[ \t]*[A-Z][A-Za-z'.]+(?:\s+[A-Z][A-Za-z'.]+){0,4}\s*,\s*(?:S|M|A)\.?\s?(?:T|Si|Sc|Kom|Hut|Ling|P|Tr|Md|Eng)\b[^\n]{0,20}$/gm);
  cut('umur', /\b(?:umur|usia|berumur|berusia)(?:ku| saya| aku| gue| gw)?\s*:?\s*\d{1,2}(?:\s*(?:tahun|thn|th)\b)?/gi);
  cut('nomor mahasiswa', /\b(?:nim|nrp|npm|nomor (?:induk )?mahasiswa)\b\D{0,5}\d{6,}/gi);
  cut('akun media sosial', /(^|[\s:(])@[A-Za-z0-9_.]{3,}/g, function (m, a) { return a; });
  if (dariCV) {
    var ln = t.split('\n'), n = 0;
    for (var x = 0; x < ln.length && n < 2; x++) {
      var s = ln[x].replace(/^[\s|•*~_=-]+|[\s|•*~_=-]+$/g, '');
      if (!s) continue;
      n++;
      if (GP.JUDUL_CV.test(s)) { if (n === 1 && !/^\W*(?:profil|profile|tentang|about|kontak|contact)/i.test(s)) break; continue; } /* CV yang namanya sudah dihapus: baris pertamanya judul bagian */
      if (n === 2 && !/\s/.test(s)) continue;
      if (/^[A-Za-z'’.,\- ]{4,60}$/.test(s) && s.split(/\s+/).length <= 6 &&
          !/geolog|tambang|mining|engineer|lingkungan|curriculum|resume|vitae|profil|summary|universitas|teknik|environment|geofis|geophys|metal|geodes|about|tentang/i.test(s)) {
        ln[x] = ''; found.nama = (found.nama || 0) + 1; if (/\s/.test(s)) { var rx = new RegExp(s.replace(/[^A-Za-z\s]/g, '.').replace(/\s+/g, '\\s+'), 'gi'); ln = ln.map(function (z) { return z.replace(rx, ' '); }); } /* nama yang sama di kepala halaman lain atau tanda tangan */ break;
      }
    }
    t = ln.join('\n');
  }
  t = t.replace(/^[ \t]*(?:nik|npwp|no\.? ?(?:hp|telp|ktp)|hp|telp|phone|mobile|e-?mail|wa|whatsapp)[ \t]*[:.]?[ \t]*$/gim, '').replace(/^[ \t|,•-]+$/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n').trim();
  return { text: t, found: found, total: Object.keys(found).reduce(function (a, k) { return a + found[k]; }, 0) };
};

/* ---------- 2. Kamus kata ---------- */
GP.RX = {
  kom: {
    'Batubara': /batu ?bara|\bcoal\b/, 'Nikel': /nikel|nickel|laterit/, 'Emas': /\bemas\b|\bgold\b|epit[eh]?rmal/, 'Tembaga': /tembaga|copper|porfiri|porphyry/,
    'Bauksit': /bauksit|bauxite|alumina/, 'Timah': /\btimah\b|\btin\b/, 'Besi': /(?:bijih|pasir) besi|iron (?:ore|sand)/, 'Mangan': /\bmangan\b|manganese/,
    'Timbal-seng': /timbal|\bseng\b|galena|\bzinc\b/, 'Batuan & industri': /andesit|granit|\bsirtu\b|kuarsa|batu ?gamping|limestone|quarry|galian c|kaolin|semen\b/,
    'Panas bumi': /panas ?bumi|geothermal|geotermal/, 'Migas': /\bmigas\b|oil ?(?:and|&|n) ?gas|petroleum|perminyakan|hidrokarbon/
  },
  wil: {
    'Sumatra': /sumat(?:e)?ra|aceh|medan|riau|jambi|palembang|sumsel|lampung|bengkulu|bangka|belitung|padang/, 'Jawa': /\bjawa\b|jakarta|bandung|jogja|yogya|surabaya|semarang|banten|bogor|\bjabodetabek\b/,
    'Kalimantan': /kalimantan|kaltim|kalsel|kalteng|kalbar|kaltara|borneo|balikpapan|samarinda|banjarmasin|pontianak/, 'Sulawesi': /sulawesi|makassar|morowali|kendari|palu\b|manado|gorontalo|sultra|sulteng|sulsel/,
    'Maluku': /maluku|halmahera|ternate|ambon|\bobi\b/, 'Nusa Tenggara': /nusa tenggara|\bntb\b|\bntt\b|lombok|sumbawa|flores|kupang|\bbali\b/, 'Papua': /papua|sorong|timika|jayapura|raja ampat/
  },
  minat: {
    eksplorasi: /eksplorasi|exploration|prospek|cari (?:cadangan|endapan)|pengeboran|drilling/, pemodelan: /model(?:ing|ling|kan|an)? ?(?:3d|geologi|sumber ?daya|tambang)|pemodelan|3d model|estimasi sumber ?daya|resource (?:model|estim)|block model|blok model/,
    data: /\bdata\b|coding|ngoding|pemrograman|programming|python|machine learning|\bai\b|analis(?:is|a) data|statisti[ck]/, peta: /\bpeta\b|pemetaan|\bgis\b|\bsig\b|spasial|mapping|remote sensing|penginderaan|kartografi|drone/,
    air: /air ?tanah|hidrogeologi|hidrologi|hydro|groundwater|dewatering|akuifer|kualitas air|\bair\b/, geotek: /geotek|lereng|slope|geotech|longsor|landslide|mekanika batuan|geologi teknik/, bencana: /bencana|gempa|longsor|landslide|gunung ?(?:ber)?api|vulkan(?:olog|ik)|mitigasi|tsunami|likuefaksi|geohazard/,
    operasi: /operasi(?:onal)? tambang|produksi|production|\bpit\b|alat berat|mine plan|perencanaan tambang|peledakan|blasting|penambangan/, lingkungan: /lingkungan(?! kerja)|environment(?:al)? (?:man|mon|imp|sci|con|iss)|reklamasi|revegetasi|amdal|sustainab|keberlanjutan|\besg\b|limbah|konservasi|pascatambang/,
    keselamatan: /\bk3\b|\bhse\b|\bshe\b|\bhsse?\b|safety|keselamatan|smkp/, energi: /panas ?bumi|geothermal|geotermal|energi (?:terbarukan|bersih)|renewable|transisi energi/,
    lab: /\blab\b|laboratorium|laboratory|metalurgi|metallurg|smelter|pengolahan (?:mineral|bijih)|flotasi|pemurnian|assay/, bisnis: /bisnis|business|ekonomi|economics|investasi|keuangan|finance|komersial|commercial|pasar (?:modal|komoditas)|saham|valuasi/,
    regulasi: /regulasi|perizinan|\bizin\b|\brkab\b|kepatuhan|compliance|kebijakan|policy|hukum|\bc?pns\b|\basn\b|pemerintah|kementerian|dinas esdm|\besdm\b|inspektur tambang/, riset: /\briset\b|penelitian|research|dosen|mengajar|edukasi|akademi[ks]|konten|content creator|paleontologi|geowisata|museum|\bs2\b|beasiswa|menulis artikel|badan geologi|pvmbg|\bbrin\b|\bbmkg\b/,
    migas: /\bmigas\b|oil ?(?:and|&|n) ?gas|petroleum|perminyakan|reservoir|hidrokarbon/, wisata: /geowisata|geopark|geotouris|pariwisata|museum|geoheritage|warisan geologi/
  },
  skill: {
    mapping: /pemetaan geologi|geological mapping|geologic mapping|pemetaan lapangan|field mapping/, corelog: /core ?logging|log(?:ging)? core|deskripsi core|core description|geotechnical logging|logging geologi/, sampling: /sampling|percontoan|pengambilan (?:sampel|conto)/,
    petro: /petrografi|petrography|mineragrafi|sayatan tipis|thin section/, geokimia: /geokimia|geochem/, arcgis: /arc ?gis|arcmap|arc ?map/, qgis: /\bqgis\b/, remote: /remote sensing|penginderaan jauh|citra satelit|earth engine|sentinel|landsat|\benvi\b/,
    drone: /drone|\buav\b|fotogrametri|photogrammetry|agisoft|pix4d/, autocad: /auto ?cad|civil 3d/, surpac: /surpac/, minescape: /mine ?scape/, micromine: /micromine/, vulcan: /\bvulcan\b/, datamine: /datamine/, leapfrog: /leapfrog/, deswik: /deswik|mine ?sched|xpac|\bspry\b|penjadwalan tambang/,
    slide: /rocscience|\bslide\b|\bdips\b|phase ?2|\brs2\b|geostudio|slope\/w|plaxis/, modflow: /modflow|feflow|\bgms\b/, geolistrik: /geolistrik|resistivit|res2dinv|\berts?\b/, geofis: /geomagnet|magnetik|gravit(?:y|asi)|seismi[ck]|magnetotell|\bmt\b|oasis montaj/, welllog: /well ?log|geophysical logging|logging geofisika/,
    survey: /total station|\bgnss\b|gps geodetik|theodolit|waterpass|surveying/, qaqc: /qa ?\/? ?qc|quality (?:control|assurance)|kontrol kualitas/, proses: /uji metalurgi|flotasi|flotation|leaching|pelindian|neraca massa|mineral processing|\brkef\b|\bhpal\b/, xrf: /\bxrf\b|\bxrd\b|\baas\b|\bicp\b/,
    amdal: /amdal|ukl[- ]?upl|rkl[- ]?rpl|\bdelh\b|dokumen lingkungan/, kualitas: /kualitas air|water quality|air asam|acid mine|\bwwtp\b|\bipal\b/, b3: /limbah b3|\bb3\b/, reklamasi: /reklamasi|revegetasi|reclamation/, smkp: /\bjsa\b|hirad[ec]|hira\b|\bibpr\b|smkp|ahli k3|k3 umum|\bak3u?\b/, pop: /\bpop\b|pengawas operasional/,
    python: /python|jupyter|pandas/, sql: /\bsql\b|postgres|mysql|\baccess\b/, excel: /excel|spreadsheet|\bvba\b/, bi: /power ?bi|tableau|looker/, laporan: /laporan teknis|report writing|technical (?:report|writing)|menulis laporan|penulisan ilmiah|publikasi|jurnal/, english: /bahasa inggris|english|toefl|ielts|toeic/, konten: /konten|content creator|public speaking|presentasi|video editing|canva|podcast/
  }
};
var NEG = /\b(?:tidak|tak|nggak|ngga|enggak|engga|gak|ga|gk|kagak|kaga|bukan|jangan|hindari|menghindari|anti|males|malas|ogah|kurang|kecuali|selain|tanpa|not|no|don'?t|avoid|except|benci|bosan|bosen|kapok|capek|cape|jenuh|muak|trauma|takut|alergi)\b/;
var BUKAN_NEG = /\b(?:(?:tidak|tak|nggak|ngga|enggak|gak|ga|bukan) (?:masalah|papa|apa-apa|keberatan|cuma|hanya|sekadar|sekedar|takut|harus|capek|cape|bosan|bosen)|not only|no problem)\b/g;
var BELUM = /\b(?:belum|tidak|nggak|ngga|gak|ga|kurang|can'?t|cannot) (?:pernah|bisa|bs|menguasai|paham|ngerti|mengerti|jago|punya|mahir|ada pengalaman|berpengalaman)\b/;
var TANPA_PENGALAMAN = /\b(?:belum|tidak|nggak|ngga|gak|ga|kurang) (?:pernah|ada pengalaman|punya pengalaman|berpengalaman)\b/;
var NIAT = /minat|tertarik|interest|passion|ingin|pengen|pingin|\bmau\b|fokus|objective|tujuan|bersedia|prefer|penempatan|looking for|seeking|suka/;

GP.klausa = function (t) {
  var N = '(?:tidak|tak|nggak|ngga|enggak|engga|gak|ga|gk|kurang|bukan|jangan|hindari|menghindari|anti|males|malas|benci|bosan|bosen|capek|jenuh|takut)';
  return t.toLowerCase()
    /* "tidak mau jauh dari X" artinya ingin dekat X; tanda § supaya kalimat ini tidak dikutip */
    .replace(/\b(?:tidak|tak|nggak|ngga|enggak|gak|ga|gk|jangan|takut|males|malas)\s+(?:(?:mau|ingin|pengen|pingin|bisa|boleh|kuat|sampai|usah)\s+)?(?:terlalu |merantau |kerja )*jauh(?:[- ]?jauh|2)?\s+(?:dari|sama)\s+(?:(?:rumah|orang ?tua|ortu|keluarga)\b,?(?:\s*(?:saya|aku|gue|ku)\b)?(?:\s+di\b)?)?/g, ' §dekat ')
    .replace(/\bbukan berarti\b[^\n,.;]*/g, ' ')
    /* "selain batubara aku juga suka emas" menambah, bukan menghindari */
    .replace(/\bselain\b([^\n.;]*?)\bjuga\b/g, '$1 \n juga')
    /* daftar setelah kata "tidak": satu penolakan berlaku untuk semua isinya */
    .replace(new RegExp('\\b((?:' + N + ' (?:suka|mau|minat|tertarik)|(?:di)?hindari|menghindari|anti))\\s*:\\s*([^\\n.;]+)', 'g'), function (m, a, b) { return '\n' + a + ' ' + b.replace(/,/g, ' / '); })
    .replace(new RegExp('\\b' + N + '\\b[^,.;\\n]{0,40}((?:,\\s*[^,.;\\n]{2,22}){1,5},?\\s+(?:dan|atau|maupun|sama|ataupun)\\s+[^,.;\\n]{2,22})', 'g'), function (m, sisa) { return /\b(?:suka|mau|minat|tertarik|bisa|pengen|pingin|ingin|menguasai|oke|aja|saja|lulusan|mahasiswa|jurusan|tapi|asal|lebih)\b/.test(sisa) ? m : m.replace(/,/g, ' / '); })
    .replace(/([.!?;\n•▪●|]+)/g, '\n')
    .replace(/,\s*/g, '\n')
    .replace(/\b(?:tapi|tetapi|namun|sedangkan|melainkan|but|however|cuma|lebih (?:suka|milih|pilih|tertarik|minat|ke|pengen|ingin)|maunya|pengennya|inginnya)\b/g, '\n$&')
    .replace(/\b(?:dan|serta|and|sama|atau)\s+(?=(?:suka|minat|tertarik|ingin|mau|pengen|bisa|menguasai|gak|ga|nggak|ngga|tidak|bukan|anti|hindari|jangan|like|want)\b)/g, '\n')
    .split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
};

/* ---------- 3. Baca profil ---------- */
/* nama posisi yang ditulis langsung, misalnya "mau jadi surveyor tambang" */
var FM = '(?:foreman|group leader|supervisor|spv|superintendent|pengawas|mandor)', LAIN = 'geolog\\w*|survey\\w*|blast\\w*|peledak\\w*|hse|safety|k3|plant|mekani\\w*|maintenance|lab\\w*|environment\\w*|lingkungan|reklamasi|geotek\\w*|geotech\\w*|dewatering|logistik|proyek|sipil';
GP.RX.posisi = {
  expl: /exploration geolog|geolog(?:ist|i)? eksplorasi/, minegeo: new RegExp('mine geolog|geologist tambang|geolog tambang|grade control|pit geolog|(?:geolog\\w*) ' + FM + '|' + FM + ' geolog'), resgeo: /resource (?:geolog|model)|geolog(?:ical|y) model+er|\bmodel+er\b/,
  database: /database geolog|geological database|data (?:analyst|analis|scientist|engineer)|analis data/, wellsite: /well ?site geolog|mud ?logger|core ?logger/, geophys: /geophysicist|geofisikawan|ahli geofisika|geophysical engineer(?!ing)/,
  gis: /gis (?:specialist|spesialis|analyst|analis|officer|engineer|staff?)|ahli gis|kartografer|cartographer|remote sensing (?:specialist|analyst)/, mineplan: /mine ?plan(?:ner|ning)?\b|perencana(?:an)? tambang|(?:short|long)[- ]term plan/,
  prodeng: new RegExp('mine (?:operation|production)|operasi (?:tambang|produksi)|operasional tambang|production engineer(?!ing)|pit control|dispatcher|kepala teknik tambang|\\bktt\\b|\\boperator (?:alat|hd|dump|dt|excavator|dozer|unit)|' + FM + '(?! (?:' + LAIN + '))'),
  blast: new RegExp('blast(?:ing)? engineer|drill (?:and|&|n|dan) blast|juru ledak|\\bblaster\\b|(?:blast\\w*|peledak\\w*) ' + FM + '|' + FM + ' (?:blast|peledak)'), survey: /\bsurveyor\b|surveior|juru ukur|mine survey|(?:foreman|supervisor|spv|pengawas|group leader) survey|survey (?:foreman|supervisor|spv|engineer)/,
  geotech: /geotech\w* engineer(?!ing)|geotek\w* engineer(?!ing)|(?:insinyur|engineer|ahli) geotek/, hydro: /h[yi]drogeolog(?:ist)?\b|ahli air tanah/, minewater: /dewatering|mine water|hydrology engineer(?!ing)|air tambang/,
  enveng: /environment(?:al)? (?:engineer(?!ing)|officer|foreman|supervisor|staff?)|(?:officer|staf|engineer|foreman) lingkungan/, reclam: /(?:reclamation|rehab\w*|mine closure) (?:officer|engineer|foreman|supervisor)|(?:officer|foreman|staf|pengawas) reklamasi/,
  amdal: /konsultan (?:lingkungan|amdal)|environmental consultant|(?:penyusun|tenaga ahli) amdal/, esg: /(?:esg|sustainability) (?:analyst|analis|officer|specialist|manager)/, hse: new RegExp('(?:hs?se|safety|ohs|k3|she) ?(?:officer|inspector|engineer|man|staff?|advisor|' + FM + ')|(?:officer|petugas|pengawas|foreman) (?:k3|hse|safety)'),
  metal: /metallurgist|metalurgis\b|process engineer(?!ing)|smelter engineer/, labqc: /analis lab|lab(?:oratory)? analyst|qa ?\/? ?qc (?:analyst|geologist|officer|staff?)|\blaboran\b/, geoth: /geothermal (?:geolog|geosci|engineer|geophys)|ahli panas bumi/,
  geohaz: /engineering geologist|geohazard (?:specialist|geolog|analyst)|ahli (?:geologi teknik|kebencanaan)|pengamat gunung|v[ou]lkanolog\b|volcanologist/, econ: /business analyst|mineral economi|commercial analyst|analis (?:bisnis|investasi)|investment analyst/, permit: /(?:permit\w*|compliance|licen[cs]e) officer|(?:staff?|officer) perizinan|inspektur tambang/,
  riset: /(?:jadi|menjadi|sebagai) (?:seorang )?(?:peneliti|dosen|guru|ilmuwan)|geoscience researcher|science communicator|komunikator (?:sains|geosains)|content creator|konten kreator/, migas: /petroleum (?:geolog|geosci|engineer)|reservoir (?:engineer|geolog)|geologist (?:migas|minyak)/, geopark: /pengelola geopark|pemandu (?:geowisata|geopark|wisata)|interpreter geologi/
};
GP.kosong = function () { return { jur: '', level: '', gaya: '', incar: {}, pernah: {}, minat: {}, kom: {}, wil: {}, skill: {}, bukti: {}, bobot: {}, pindah: false }; };
GP.FAKTOR = { 0: .2, 1: 1, 2: 2.4 }; /* rendah, sedang, tinggi */
GP.baca = function (text) {
  var p = GP.kosong(), low = ' ' + String(text || '').toLowerCase() + ' ', cl = GP.klausa(low);
  /* jurusan: utamakan yang disebut setelah kata teknik / jurusan / lulusan */
  var CTX = '(?:semester \\d|\\bsmt?r?\\.? ?\\d|teknik|jurusan|prodi|program studi|lulusan|mahasiswa|mahasiswi|sarjana|fresh ?grad(?:uate)?|anak|alumni|ilmu|s1|s2|d3|d4|bachelor[^\\n]{0,20}|b\\.?sc[^\\n]{0,12})[ :\\-]*(?:di |dari |of |in |jurusan |teknik |ilmu |s1 |d3 |d4 |program studi )*';
  var J = [['geofisika', 'geofisika|geophysic\\w*'], ['metalurgi', 'metalurgi|metallurg\\w*'], ['geodesi', 'geodesi|geomati\\w*|geodetic'], ['tambang', 'pertambangan|tambang|mining(?: engineering)?'],
    ['lingkungan', 'lingkungan|environment\\w*'], ['geologi', 'geologi|geology|geological|geological engineering'], ['geografi', 'geografi|geography'], ['k3', 'k3|keselamatan(?: dan kesehatan)? kerja|occupational'], ['lain', 'kimia|sipil|mesin|kehutanan|fisika|informatika|manajemen']];
  var best = [1e9, ''];
  J.forEach(function (j) { var m = new RegExp(CTX + '(?:' + j[1] + ')\\b').exec(low); if (m && m.index < best[0]) best = [m.index, j[0]]; });
  if (!best[1]) [['geologi', /\bgeologi\b|\bgeolog(?:y|ist|is)\b/], ['geofisika', /geofisika|geophysic/], ['metalurgi', /metalurgi|metallurg/], ['geodesi', /geodesi|geomatika/], ['tambang', /mining engineer|pertambangan/], ['lingkungan', /environmental engineer/], ['geografi', /geografi\b/]]
    .forEach(function (j) { var m = j[1].exec(low); if (m && m.index < best[0]) best = [m.index, j[0]]; });
  if (!best[1] && /fisika bumi/.test(low)) best[1] = 'geofisika';
  if (!best[1] && /\b(?:kehutanan|kimia(?: murni)?|teknik (?:sipil|mesin|kimia|industri)|informatika|kelautan|oseanografi|biologi|ilmu tanah)\b/.test(low)) best[1] = 'lain';
  p.jur = best[1];
  /* CV: isinya riwayat, bukan keinginan. Kota kampus atau tempat magang tidak dianggap lokasi incaran */
  p.cv = (String(text || '').match(/^[ \t]*(?:riwayat )?(?:pendidikan|education|pengalaman(?: kerja| organisasi| magang| profesional)?|(?:work |professional )?experience|employment history|keahlian|skills?|keterampilan|organisasi|curriculum vitae|profil|summary|sertifikasi|certifications?)[ \t]*:?[ \t]*$/gim) || []).length >= 2;
  /* tingkat */
  var lowT = low.replace(/(?:himpunan|organisasi|badan eksekutif|unit kegiatan|senat|ikatan|perhimpunan|persatuan|bem)[^\n,.;|]{0,25}mahasis\w+/g, ' ').replace(/student (?:chapter|association|organi[sz]ation|union)/g, ' ');
  var th = 0, m, re = /(\d{1,2})(?:\s*[-–]\s*\d{1,2})?\+?\s*(?:tahun|thn|th|years?|yrs?)\b([^\n.,;]{0,30})/g;
  while ((m = re.exec(low))) { var sek = low.slice(Math.max(0, m.index - 40), m.index) + m[2]; if (/pengalaman|kerja|bekerja|experience|di site|sebagai|jadi/.test(sek) && !/umur|usia/.test(sek)) th = Math.max(th, +m[1]); }
  if (/fresh ?grad|baru lulus|lulusan baru|baru wisuda/.test(low)) p.level = 'fresh';
  else if (th > 3) p.level = 'senior'; else if (th >= 1) p.level = 'muda';
  else if (/semester \d|\bsm(?:t|str)?\.? ?\d|\bsem\.? ?\d\b|masih kuliah|tingkat akhir|undergraduate student/.test(lowT) || /mahasisw|\bstudents?\b/.test(lowT) && !(p.cv && /lulusan|alumni|graduated/.test(lowT))) p.level = 'mhs';
  /* gaya kerja, minat, komoditas, wilayah: per klausa, dengan negasi */
  p.pindah = /\bpindah (?:jalur|kari|ke|bidang|profesi)|ganti kari|banting setir|switch career|career change|alih profesi/.test(low);
  var gaya = 0, neg0 = false;
  var kini = '';
  var niat = {};
  function tandai(o, id, nilai) { if (nilai === 1 && o === p.minat && NIAT.test(kini)) niat[id] = 1; if (nilai === 1 && o === p.minat && kini.length > 5 && kini.indexOf('§') < 0) p.bukti['minat:' + id] = p.bukti['minat:' + id] || kini; if (o[id] !== -1 || nilai === -1) o[id] = o[id] === 1 && nilai === -1 ? -1 : nilai; }
  cl.forEach(function (raw) {
    kini = raw.replace(/^[-*–\s]+/, '').replace(/^(?:dan|serta|and|tapi|tetapi|namun|terus|lalu)\s+/, ''); if (kini.length > 70) kini = kini.slice(0, 70).replace(/\s+\S*$/, '') + '…';
    var c = raw.replace(BUKAN_NEG, ' oke '), n = NEG.exec(c), belum = BELUM.test(c), baru = TANPA_PENGALAMAN.test(c), mau = NIAT.test(c), kampus = /universitas|\buniv\b|university|institut|politeknik|kampus|kuliah|alumni|\basal\b|berasal|domisili/.test(c);
    var pre = n ? c.slice(0, n.index) : c, post = n ? c.slice(n.index + n[0].length) : '';
    function uji(rx) { /* 1 suka, -1 hindari, 0 tidak ada */
      if (!n) return rx.test(c) ? 1 : 0;
      if (rx.test(post)) return -1;
      if (!rx.test(pre)) return 0;
      return /^\s*(?:terlalu |begitu |pernah )?(?:suka|mau|minat|tertarik|cocok|ingin|pengen|enak|banget|deh|dulu|lagi)?\s*$/.test(post.replace(/[^a-z ]/g, '')) ? -1 : 1;
    }
    Object.keys(GP.RX.kom).forEach(function (k) { var u = uji(GP.RX.kom[k]); if (u && !(baru && u === -1)) tandai(p.kom, k, u); });
    Object.keys(GP.RX.wil).forEach(function (k) { var u = uji(GP.RX.wil[k]); if (u && !(baru && u === -1) && !(u === 1 && !mau && (p.cv || kampus) && c.indexOf('§') < 0)) tandai(p.wil, k, u); });
    /* "bukan tambang", "gak minat tambang": hindari operasi tambang, kecuali yang ditolak cuma satu komoditas */
    if (n && !/lulusan|jurusan|teknik|mahasisw|sarjana|\banak\b/.test(c) && uji(/\btambang\b|pertambangan|\bmining\b/) === -1 && !Object.keys(GP.RX.kom).some(function (k) { return GP.RX.kom[k].test(c); })) tandai(p.minat, 'operasi', -1);
    Object.keys(GP.RX.minat).forEach(function (k) {
      if (k === 'lingkungan' && /(?:teknik|jurusan|mahasisw\w*|lulusan|ilmu|sarjana|graduate|grad) (?:teknik |ilmu )?lingkungan/.test(c) && !/(?:reklamasi|amdal|limbah|esg|keberlanjutan|konservasi)/.test(c)) return;
      if (k === 'data' && /data (?:diri|pribadi)/.test(c)) return;
      if (belum && !/suka|minat|tertarik|ingin|mau|pengen/.test(c)) return;
      var u = uji(GP.RX.minat[k]); if (u && !(belum && u === -1)) tandai(p.minat, k, u);
    });
    /* posisi: yang diincar dibedakan dari yang sedang atau pernah dijalani */
    if (!/(?:lulusan|jurusan|sarjana|kata|teman|bapak|ayah|kakak|abang|om) (?:\S+ ){0,3}(?:engineer|dosen|geolog|surveyor|foreman)/.test(c)) {
      var jalani = !mau && (p.cv || /sekarang|saat ini|\bsebagai\b|pernah|mantan|dulu|pengalaman|experience|magang|intern|\bkerja\b|bekerja|\d+ ?(?:tahun|thn|th|years?)\b/.test(c)), ada = 0;
      var catatPos = function (k, u) { ada = 1; if (u === 1 && jalani) p.pernah[k] = 1; else { if (u === 1 && kini.length > 5) p.bukti['incar:' + k] = p.bukti['incar:' + k] || kini; if (p.incar[k] !== -1 || u === -1) p.incar[k] = u; } };
      Object.keys(GP.RX.posisi).forEach(function (k) { if (k === 'prodeng' && new RegExp('(?:' + LAIN + ') ' + FM).test(c)) return; var u = uji(GP.RX.posisi[k]); if (u) catatPos(k, u); });
      if (!ada && !jalani) [[/\bmin(?:e|ing) engineer(?!ing)|(?:insinyur|engineer) (?:per)?tambang/, ['mineplan', 'prodeng']], [/\bgeologist\b|(?:jadi|sebagai) (?:ahli )?geologi?\b|ahli geologi/, ['expl', 'minegeo']]].forEach(function (g) { var u = uji(g[0]); if (u) g[1].forEach(function (k) { catatPos(k, u); }); });
    }
    Object.keys(GP.RX.skill).forEach(function (k) { if (GP.RX.skill[k].test(c) && !(belum || (n && uji(GP.RX.skill[k]) === -1))) p.skill[k] = 1; });
    var lap = uji(/lapangan|\bfield\b|\bsite\b|outdoor|camp\b|remote area|\bhutan\b|panas[- ]?panasan/), kan = !/\boffice\b/.test(c.replace(/(?:microsoft|ms\.?|open|libre) ?office/g, ' ')) && !/kantor|\bwfh\b|remote work|kerja remote|studio|depan (?:laptop|komputer)|indoor|di kota/.test(c) ? 0 : uji(/kantor|\boffice\b|\bwfh\b|remote work|kerja remote|studio|depan (?:laptop|komputer)|indoor|di kota/);
    if (/pengalaman|geological field|field ?work|kuliah lapangan/.test(c) && lap === 1) lap = .3;
    if (p.cv && !mau) lap = kan = 0;
    gaya += lap - kan;
    if (/campur|kombinasi|seimbang|setengah-setengah|dua-duanya|hybrid/.test(c)) neg0 = true;
  });
  p.gaya = neg0 ? 'campur' : gaya >= .9 ? 'lapangan' : gaya <= -.9 ? 'kantor' : '';
  if (p.cv && Object.keys(niat).length) Object.keys(p.minat).forEach(function (k) { if (p.minat[k] === 1 && !niat[k]) delete p.minat[k]; });
  p.niat = Object.keys(niat).length > 0;
  return p;
};
GP.cukup = function (p) {
  var n = (p.jur ? 1 : 0) + (p.gaya ? 1 : 0) + Object.keys(p.minat).length + Object.keys(p.skill).length * .5 + Object.keys(p.kom).length * .5 + (Object.keys(p.incar || {}).some(function (k) { return p.incar[k] === 1; }) || Object.keys(p.pernah || {}).length ? 1.5 : 0);
  return n >= 1.5;
};

/* ---------- 4. Skor jalur karier ---------- */
GP.punya = function (role, s, skill) {
  if (skill[s]) return true;
  var a = role.alt && role.alt[s]; return !!a && a.some(function (x) { return skill[x]; });
};
GP.skor = function (p) {
  function suka(o, v) { return Object.keys(o).filter(function (k) { return o[k] === v; }); }
  var mPos = suka(p.minat, 1), mNeg = suka(p.minat, -1), kPos = suka(p.kom, 1), kNeg = suka(p.kom, -1), adaSkill = Object.keys(p.skill).length;
  var iPos = suka(p.incar || {}, 1), alam = p.pindah ? [] : suka(p.pernah || {}, 1), acuan = iPos.length ? iPos : alam;
  function dekat(r) { return Math.max.apply(null, acuan.map(function (id) { var t = GP.ROLES.filter(function (z) { return z.id === id; })[0]; return id === r.id ? 1 : !t ? 0 : t.pindah.indexOf(r.id) >= 0 ? .55 : t.b === r.b ? .4 : .1; })); }
  return GP.ROLES.map(function (r) {
    var part = {}, semua = r.k.indexOf('*') >= 0;
    if (p.jur) part.jurusan = [.24, r.jur[p.jur] == null ? .1 : r.jur[p.jur]];
    if (mPos.length) {
      var w = mPos.map(function (k) { return r.i[k] || 0; }), rata = w.reduce(function (a, b) { return a + b; }, 0) / w.length;
      part.minat = [.36, .55 * Math.max.apply(null, w) + .45 * rata];
    }
    if (p.gaya) { var tgt = { lapangan: .9, campur: .5, kantor: .1 }[p.gaya]; part.gaya = [.2, Math.max(0, 1 - Math.abs(r.f - tgt) * 1.15)]; }
    if (adaSkill) {
      var got = 0, tot = 0;
      r.must.forEach(function (s) { tot += 1; if (GP.punya(r, s, p.skill)) got += 1; });
      r.nice.forEach(function (s) { if (GP.punya(r, s, p.skill)) got += .45; }); tot += .9;
      part.keterampilan = [.2, Math.min(1, got / tot)];
    }
    if (kPos.length) part.komoditas = [.08, kPos.some(function (k) { return r.k.indexOf(k) >= 0; }) ? 1 : semua ? .75 : .1];
    if (acuan.length) part.posisi = [iPos.length ? .34 : .2, dekat(r)];
    var sw = 0, sv = 0, isi = 0; Object.keys(part).forEach(function (k) { var b = (p.bobot || {})[k], w = part[k][0] * GP.FAKTOR[b == null ? 1 : b]; isi += part[k][0]; sw += w; sv += w * part[k][1]; });
    var v = sw ? sv / sw * (.76 + .24 * Math.min(1, isi)) : 0, kena = []; /* info sedikit = skor lebih rendah */
    if ((p.incar || {})[r.id] === -1) { v *= .35; kena.push('posisi yang kamu hindari'); }
    if (p.gaya === 'kantor' && r.f >= .7) { v *= .6; kena.push('banyak di lapangan'); }
    if (p.gaya === 'lapangan' && r.f <= .2) { v *= .75; kena.push('lebih banyak di kantor'); }
    mNeg.forEach(function (k) { if ((r.i[k] || 0) >= .7) { v *= .4; kena.push('terkait ' + GP.MINAT[k].toLowerCase()); } else if ((r.i[k] || 0) >= .45) v *= .8; });
    if (!semua && r.k.every(function (k) { return kNeg.indexOf(k) >= 0; })) { v *= .3; kena.push('komoditas yang kamu hindari'); }
    if (r.awal && (p.level === 'mhs' || p.level === 'fresh' || !p.level)) v *= r.awal;
    /* migas dan panas bumi pemainnya sedikit: jangan naik ke atas kalau orangnya tidak menyebutnya */
    if (r.k.length === 1 && r.k[0] !== '*' && !kPos.length && !mPos.some(function (k) { return (r.i[k] || 0) >= .9; })) v *= .82;
    if (kPos.length === 1 && kPos[0] === 'Panas bumi' && r.id === 'geoth') v = Math.min(1, v * 1.12);
    return { r: r, v: Math.max(4, Math.min(97, Math.round(v * 100))), raw: v, part: part, kena: kena,
      ada: r.must.concat(r.nice).filter(function (s) { return GP.punya(r, s, p.skill); }), kurang: r.must.filter(function (s) { return !GP.punya(r, s, p.skill); }) };
  }).sort(function (a, b) { return b.raw - a.raw; });
};

/* ---------- 5. Perusahaan target ---------- */
/* jalur yang wajar dicari langsung ke pemegang izin kecil */
GP.LOKAL = ['expl', 'minegeo', 'wellsite', 'mineplan', 'prodeng', 'blast', 'survey', 'geotech', 'minewater', 'enveng', 'reclam', 'hse', 'permit'];
GP.target = function (r, p, list, utama) {
  var pos = function (o) { return Object.keys(o).filter(function (k) { return o[k] === 1; }); }, neg = function (o, k) { return o[k] === -1; };
  var kP = pos(p.kom), wP = pos(p.wil), semua = r.k.indexOf('*') >= 0, out = [];
  function acak(x) { var h = 7; x = r.id + p.jur + p.level + x; for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) % 100003; return h; } /* seri tidak diurut abjad */
  list.forEach(function (c) {
    var ti = r.c.indexOf(c.t); if (ti < 0) return;
    var lintas = c.k.indexOf('Lintas komoditas') >= 0;
    if (r.k.length === 1 && !semua && c.k.indexOf(r.k[0]) < 0) return; /* migas dan panas bumi: hanya yang memang di bidang itu */
    if (neg(p.minat, 'operasi') && /owner|contractor|quarry/.test(c.t) && r.c.some(function (t) { return !/owner|contractor|quarry/.test(t); })) return;
    if (!semua && !lintas && !c.k.some(function (k) { return r.k.indexOf(k) >= 0; })) return;
    var sisa = c.k.filter(function (k) { return !neg(p.kom, k); }); if (!sisa.length) return;
    if (c.r.length && c.r.every(function (w) { return neg(p.wil, w); })) return;
    var s = 1 - ti * .13, why = [];
    var kk = sisa.filter(function (k) { return kP.indexOf(k) >= 0; }), ww = c.r.filter(function (w) { return wP.indexOf(w) >= 0; });
    if (sisa.length < c.k.length) s -= .35;
    if (kk.length) { s += .5; why.push(kk.join(' & ').toLowerCase() + ' sesuai minatmu'); } else if (kP.length) s -= lintas ? .05 : .6;
    if (ww.length) { s += .35; why.push('ada di ' + ww.join(' & ')); } else if (wP.length) s -= .3;
    /* skala tidak diberi nilai tambah; yang punya info jelas sedikit diutamakan supaya mudah dicek */
    if (c.m && !c.b) s += c.t === 'owner' ? .08 : .3; s += acak(c.id) % 100 / 100 * .3; /* variasi antar jalur dan profil */ if (c.c) { why.push('punya halaman karier resmi'); }
    if (!c.m) { if (GP.LOKAL.indexOf(r.id) < 0) s -= .7; if (c.s === 'ja') s -= .4; }
    if (utama && utama[c.id]) { s += 2; why = [utama[c.id]]; }
    if (c.e === 'EKS' && r.b === 'Eksplorasi') { s += .2; why.push('izinnya tahap eksplorasi'); }
    out.push({ c: c, s: s, why: why });
  });
  out.sort(function (a, b) { return b.s - a.s || acak(a.c.id) - acak(b.c.id); });
  /* tiap 6 contoh: paling banyak 1 grup besar (3 untuk panas bumi, migas, dan smelter), 3 pemegang izin, jenisnya berselang */
  var pick = [], pool = out.slice(0, 120), maks = ['geoth', 'migas', 'metal'].indexOf(r.id) >= 0 ? 3 : 1, besar = 0, izin = 0, cnt = {};
  while (pool.length && pick.length < 60) {
    if (pick.length % 6 === 0) { besar = 0; izin = 0; cnt = {}; }
    var bi = 0, bv = -99;
    for (var i = 0; i < pool.length; i++) { var c = pool[i].c, v = pool[i].s - (cnt[c.t] || 0) * .16 - (c.b && besar >= maks ? 9 : 0) - (!c.m && !c.b && izin >= 3 ? 1 : 0); if (v > bv + 1e-9) { bv = v; bi = i; } }
    var x = pool.splice(bi, 1)[0]; cnt[x.c.t] = (cnt[x.c.t] || 0) + 1; if (x.c.b) besar++; else if (!x.c.m) izin++; pick.push(x);
  }
  return { list: pick, total: out.length };
};
/* posisi yang lazim di satu perusahaan */
GP.posisi = function (c) {
  return GP.ROLES.map(function (r) {
    var i = r.c.indexOf(c.t); if (i < 0) return null;
    if (r.k.indexOf('*') < 0 && c.k.indexOf('Lintas komoditas') < 0 && !c.k.some(function (k) { return r.k.indexOf(k) >= 0; })) return null;
    return { r: r, i: i };
  }).filter(Boolean).sort(function (a, b) { return a.i - b.i; }).slice(0, 5).map(function (x) { return x.r; });
};
/* ringkasan satu kalimat */
GP.ringkas = function (p) {
  function j(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]; }
  function s(o, v, map) { return Object.keys(o).filter(function (k) { return o[k] === v; }).map(function (k) { return map ? map[k].charAt(0).toLowerCase() + map[k].slice(1) : k; }); }
  var a = [], hd = (p.level ? GP.LEVEL[p.level] : 'Kamu') + (p.jur ? (p.level ? ' ' : ' berlatar ') + (p.jur === 'lain' ? 'jurusan lain' : GP.JUR[p.jur]) : '');
  var mi = s(p.minat, 1, GP.MINAT), ko = s(p.kom, 1).map(function (x) { return x.toLowerCase(); }), wi = s(p.wil, 1);
  var nm = function (o, v) { return Object.keys(o || {}).filter(function (k) { return o[k] === v; }).map(function (k) { return (GP.ROLES.filter(function (r) { return r.id === k; })[0] || {}).n; }).filter(Boolean); }, pI = nm(p.incar, 1), pP = nm(p.pernah, 1), pH = nm(p.incar, -1);
  if (pI.length) a.push('mengincar posisi ' + j(pI.slice(0, 3))); if (pP.length) a.push('punya pengalaman sebagai ' + j(pP.slice(0, 3)));
  if (mi.length) a.push((p.cv && !p.niat ? 'pengalaman di ' : 'minat di ') + j(mi)); if (ko.length) a.push((p.cv ? 'pernah terlibat dengan ' : 'tertarik ') + j(ko)); if (wi.length) a.push('mau kerja di ' + j(wi));
  if (p.gaya) a.push({ lapangan: 'suka kerja lapangan', campur: 'mau campuran lapangan dan kantor', kantor: 'lebih pilih kerja kantor' }[p.gaya]);
  var hi = s(p.minat, -1, GP.MINAT).concat(s(p.kom, -1).map(function (x) { return x.toLowerCase(); }), s(p.wil, -1), pH);
  if (!p.jur && !p.level && !a.length && !hi.length && !Object.keys(p.skill).length) return 'Belum ada yang terbaca dari ceritamu.';
  if (!p.jur && !p.level) { if (!a.length) hd = 'Jurusan dan minatmu belum disebut'; else { hd = a[0].charAt(0).toUpperCase() + a.shift().slice(1); if (a.length) hd += '; '+ a.join('; '); a = []; } }
  return hd + (a.length ? ': ' + a.join('; ') : '') + '.' + (hi.length ? ' Menghindari ' + j(hi) + '.' : '');
};
if (typeof module !== 'undefined') module.exports = GP;
