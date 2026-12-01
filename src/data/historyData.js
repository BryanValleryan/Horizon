/**
 * Data Sejarah Terverifikasi: Jejak Nusantara (1596–1949)
 * Disusun berbasis alur sebab-akibat agar siswa memahami:
 * - Pemicu / Latar Belakang
 * - Gambaran Kejadian ("peristiwa ini kayak gimana")
 * - Tokoh & Lokasi
 * - Dampak setelah peristiwa
 * - Fakta Menarik + Bank Kuis (5 soal per bagian)
 *
 * Koordinat `coords` (x, y) telah dikalibrasi terhadap viewBox `0 0 1200 459.57` peta_indonesia.svg.
 */

export const CHAPTERS = [
  {
    id: 1,
    slug: "voc",
    periodLabel: "1596–1799",
    title: "Kedatangan Belanda & Monopoli VOC",
    summary:
      "Bagaimana niat awal berburu rempah berubah menjadi monopoli dagang bersenjata yang menundukkan pelabuhan-pelabuhan Nusantara.",
    events: [
      {
        id: "banten-1596",
        year: "1596",
        title: "Kedatangan Armada Belanda Pertama di Banten",
        location: "Pelabuhan Banten, Jawa Barat",
        figures: ["Cornelis de Houtman", "Pieter Keyzer", "Jacob van Neck (1598)"],
        trigger:
          "Karena Perang 80 Tahun melawan Spanyol dan bersatunya Spanyol-Portugis (1580), pelabuhan Lisabon ditutup bagi pedagang Belanda. Mereka terpaksa berlayar mencari sumber rempah langsung ke Timur.",
        story:
          "Setelah berlayar sejak 1595 dengan 4 kapal, ekspedisi Cornelis de Houtman tiba di Pelabuhan Banten pada 1596. Awalnya penguasa Banten menyambut mereka dengan baik sebagai mitra dagang baru. Namun, sikap arogan dan kasar de Houtman membuat penguasa dan rakyat Banten marah hingga mengusir rombongan itu. Meski gagal berdagang, ekspedisi ini membuka peta jalan ke Nusantara—dua tahun kemudian ekspedisi Jacob van Neck datang dengan sikap lebih bersahabat dan pulang membawa untung besar.",
        impact:
          "Terbukanya rute pelayaran langsung Belanda–Nusantara memicu puluhan kapal dagang Belanda berdatangan sekaligus memulai persaingan sengit memperebutkan rempah.",
        fact:
          "Dari 4 kapal dan ratusan awak yang berangkat bersama Cornelis de Houtman pada 1595, lebih dari separuh awaknya gugur di perjalanan akibat penyakit dan konflik sebelum kembali ke Belanda.",
        shortLabel: "Banten",
        coords: { x: 297.9, y: 320 },
      },
      {
        id: "voc-maluku-1602",
        year: "1602–1621",
        title: "Berdirinya VOC & Monopoli Rempah Maluku",
        location: "Ambon & Kepulauan Banda, Maluku",
        figures: ["Johan van Oldenbarnevelt", "Jan Pieterszoon Coen"],
        trigger:
          "Sesama pedagang Belanda saling bersaing membeli rempah sehingga harga di Eropa anjlok, sementara di laut mereka harus menghadapi Portugis dan Spanyol.",
        story:
          "Atas saran Johan van Oldenbarnevelt, pemerintah Belanda menggabungkan kongsi-kongsi dagang menjadi VOC pada 20 Maret 1602. VOC diberi 'Hak Oktroi'—hak istimewa layaknya negara: memonopoli dagang, mencetak uang sendiri, memiliki tentara, dan membuat perjanjian. Target utamanya adalah Maluku, satu-satunya penghasil cengkih dan pala dunia. Untuk menjaga harga tetap tinggi, VOC memberlakukan Pelayaran Hongi (patroli bersenjata mengawasi penyelundupan) dan hak ekstirpasi (menebang paksa pohon rempah rakyat agar produksi tidak berlebih).",
        impact:
          "Perdagangan bebas Nusantara runtuh; rakyat Maluku kehilangan hak menjual hasil buminya kepada pedagang Asia dan Eropa lainnya.",
        fact:
          "Di Eropa abad ke-17, segenggam pala dari Kepulauan Banda nilainya bisa setara dengan harga seekor domba atau biaya hidup berbulan-bulan.",
        shortLabel: "Ambon & Banda",
        coords: { x: 860.5, y: 260.4 },
      },
      {
        id: "batavia-1619",
        year: "1619",
        title: "Perebutan Jayakarta & Berdirinya Batavia",
        location: "Batavia (Jakarta)",
        figures: ["Jan Pieterszoon Coen", "Pangeran Jayakarta"],
        trigger:
          "Letak Maluku terlalu jauh di timur untuk dijadikan pusat komando dagang VOC di Asia. VOC membutuhkan pelabuhan transit strategis di jalur Selat Sunda–Selat Malaka.",
        story:
          "Di bawah Gubernur Jenderal Jan Pieterszoon Coen, pasukan VOC menyerbu dan merebut kota pelabuhan Jayakarta dari Kesultanan Banten dan Pangeran Jayakarta pada 1619. Kota lama itu dibumihanguskan, lalu di atas reruntuhannya dibangun kota benteng bergaya Belanda bernama Batavia. Dari balik tembok dan kanal Batavia, VOC mengendalikan jaringan pelayaran dari Afrika Selatan hingga Jepang sekaligus membendung kekuatan Banten dan Mataram.",
        impact:
          "VOC bertransformasi dari sekadar kongsi dagang di pesisir menjadi kekuatan teritorial-militer yang punya ibu kota permanen di Pulau Jawa.",
        fact:
          "Nama 'Batavia' diambil dari nama suku kuno Batavi, leluhur bangsa Belanda pada masa Kekaisaran Romawi.",
        shortLabel: "Batavia",
        coords: { x: 314.8, y: 322.5 },
      },
      {
        id: "bongaya-1667",
        year: "1667",
        title: "Perlawanan Makassar & Perjanjian Bongaya",
        location: "Makassar (Kerajaan Gowa-Tallo)",
        figures: ["Sultan Hasanuddin", "Cornelis Speelman", "Aru Palakka"],
        trigger:
          "Kesultanan Gowa-Tallo menolak monopoli VOC dan mempertahankan Makassar sebagai pelabuhan bebas bagi pedagang Inggris, Denmark, Portugis, dan Nusantara.",
        story:
          "Bagi VOC, pelabuhan bebas Makassar membuat rempah Maluku terus 'bocor' ke luar jalur monopoli. VOC pun melancarkan politik adu domba (devide et impera) dengan bersekutu bersama Aru Palakka, pemimpin Bone yang berseteru dengan Gowa-Tallo. Setelah perang laut dan darat yang sengit, Sultan Hasanuddin terpaksa menandatangani Perjanjian Bongaya pada 18 November 1667: VOC memegang monopoli dagang di Makassar, benteng-benteng Gowa diserahkan, dan pedagang Eropa selain VOC harus meninggalkan wilayah itu.",
        impact:
          "Benteng terakhir perdagangan bebas di Indonesia bagian timur jatuh; jalur rempah dari Maluku hingga Jawa resmi terkunci oleh VOC.",
        fact:
          "Karena keberaniannya dalam pertempuran melawan armada VOC, Belanda menjuluki Sultan Hasanuddin sebagai 'De Haantjes van het Oosten' (Ayam Jantan dari Timur).",
        shortLabel: "Makassar",
        coords: { x: 636.5, y: 297.2 },
      },
    ],
    routes: [
      {
        from: "banten-1596",
        to: "voc-maluku-1602",
        title: "Dari Banten Menuju Pusat Rempah Maluku",
        story:
          "Setelah ekspedisi Cornelis de Houtman (1596) dan Jacob van Neck (1598) membuktikan jalur pelayaran ke Nusantara, puluhan kapal dagang Belanda berdatangan dan saling bersaing membeli rempah. Untuk menghentikan perang harga sekaligus menghadapi Portugis dan Spanyol, pemerintah Belanda membentuk VOC (1602) dan langsung mengarahkan ekspedisi militernya ke Kepulauan Maluku—satu-satunya penghasil cengkih dan pala di dunia.",
        note: "Fokus Belanda bergeser dari sekadar mencari pelabuhan singgah di Jawa bagian barat menuju penguasaan langsung wilayah penghasil rempah di timur.",
      },
      {
        from: "voc-maluku-1602",
        to: "batavia-1619",
        title: "Mencari Pusat Komando di Jalur Barat",
        story:
          "Meski berhasil memaksakan monopoli di Maluku lewat Pelayaran Hongi dan hak ekstirpasi, VOC menyadari letak Ambon dan Banda terlalu jauh di timur untuk mengendalikan jaringan dagang Asia dari India hingga Jepang. Gubernur Jenderal Jan Pieterszoon Coen pun memindahkan pusat kendali ke barat dengan merebut Jayakarta pada 1619 dan mendirikan benteng Batavia di tepi Selat Sunda.",
        note: "Batavia menjadi markas besar VOC yang menghubungkan pasokan rempah dari Maluku dengan jalur pelayaran internasional.",
      },
      {
        from: "batavia-1619",
        to: "bongaya-1667",
        title: "Menutup Kebocoran Rempah di Makassar",
        story:
          "Dari Batavia, VOC mengawasi jalur laut Nusantara, tetapi pelabuhan bebas Kesultanan Gowa-Tallo di Makassar masih menjadi pintu keluar rempah Maluku ke pedagang Inggris, Denmark, dan Portugis. Untuk menyempurnakan monopolinya, VOC melancarkan ekspedisi besar bersama Cornelis Speelman dan bersekutu dengan Aru Palakka hingga memaksa Sultan Hasanuddin menandatangani Perjanjian Bongaya pada 1667.",
        note: "Jatuhnya Makassar mengunci seluruh rantai perdagangan rempah dari Maluku hingga Jawa di bawah kendali VOC.",
      },
    ],
    quiz: [
      {
        q: "Mengapa Belanda pada 1595–1596 nekat berlayar jauh ke Nusantara untuk mencari rempah?",
        opts: [
          "Akses membeli rempah di Lisabon ditutup akibat konflik dengan Spanyol-Portugis",
          "Diundang oleh VOC yang sudah berdiri lebih dulu di Jakarta",
          "Menghindari serangan tentara Jepang di Eropa",
          "Ingin membangun jaringan rel kereta api di Jawa",
        ],
        ans: 0,
        exp: "Penutupan pelabuhan Lisabon pasca Uni Iberia (1580) dan Perang 80 Tahun memaksa Belanda mencari sumber rempah langsung ke timur.",
      },
      {
        q: "Hak istimewa yang membuat VOC bisa punya tentara, mencetak uang, dan membuat perjanjian layaknya negara disebut...",
        opts: ["Hak Tawan Karang", "Hak Oktroi", "Cultuurstelsel", "Politik Etis"],
        ans: 1,
        exp: "Hak Oktroi diberikan pemerintah Belanda kepada VOC sejak didirikan pada 20 Maret 1602.",
      },
      {
        q: "Apa fungsi 'hak ekstirpasi' dan 'Pelayaran Hongi' yang dilakukan VOC di Maluku?",
        opts: [
          "Membantu petani Maluku menanam padi lebih banyak",
          "Menjaga monopoli dengan berpatroli dan menebang pohon rempah berlebih agar harga tidak jatuh",
          "Menggratiskan pajak pelabuhan bagi semua pedagang Asia",
          "Melatih pelaut Maluku menjadi pedagang bebas di Eropa",
        ],
        ans: 1,
        exp: "VOC membatasi pasokan cengkih dan pala dengan menebang tanaman berlebih dan berpatroli bersenjata.",
      },
      {
        q: "Mengapa JP Coen merebut Jayakarta (1619) dan mendirikan Batavia?",
        opts: [
          "Karena Maluku tidak memiliki hasil rempah sama sekali",
          "VOC butuh pelabuhan strategis di barat Nusantara sebagai pusat administrasi dan militer di Asia",
          "Untuk menyerahkan kekuasaan penuh kepada Kesultanan Banten",
          "Karena Batavia beriklim paling dingin di Indonesia",
        ],
        ans: 1,
        exp: "Maluku letaknya terlalu ke timur, sedangkan Batavia strategis di tepi Selat Sunda untuk mengontrol jalur Asia.",
      },
      {
        q: "Apa dampak Perjanjian Bongaya (1667) bagi Kesultanan Gowa-Tallo?",
        opts: [
          "Makassar menjadi pusat perdagangan bebas tanpa aturan VOC",
          "VOC memperoleh monopoli dagang di Makassar dan menguasai benteng pertahanan Gowa",
          "Aru Palakka diasingkan oleh VOC ke Banten",
          "Belanda menyerahkan seluruh Maluku kepada Sultan Hasanuddin",
        ],
        ans: 1,
        exp: "Perjanjian Bongaya mematahkan pelabuhan bebas Makassar dan mengukuhkan monopoli VOC di timur.",
      },
    ],
  },
  {
    id: 2,
    slug: "perlawanan",
    periodLabel: "1800–1912",
    title: "Hindia Belanda & Perlawanan Daerah",
    summary:
      "Setelah VOC bangkrut (1799), negara Belanda mengambil alih kekuasaan. Pajak, kerja paksa, dan campur tangan politik memicu perang besar di berbagai pulau.",
    events: [
      {
        id: "pattimura-1817",
        year: "1817",
        title: "Perlawanan Kapitan Pattimura di Saparua",
        location: "Saparua, Maluku",
        figures: ["Kapitan Pattimura (Thomas Matulessy)", "Martha Christina Tiahahu", "Anthony Rhebok"],
        trigger:
          "Setelah Maluku kembali dari Inggris ke Belanda, pemerintah Hindia Belanda memberlakukan lagi kerja wajib (rodi), monopoli cengkih, uang kertas yang merugikan rakyat, dan wajib militer bagi pemuda Maluku.",
        story:
          "Rakyat Maluku menyusun siasat di Gunung Saniri. Pada 15 Mei 1817, pasukan rakyat dipimpin Thomas Matulessy (Kapitan Pattimura) bersama pejuang perempuan muda Martha Christina Tiahahu menyerbu dan berhasil merebut Benteng Duurstede di Saparua, menewaskan Residen Van den Berg. Rakyat sempat bertahan beberapa bulan menghadapi serangan balasan dari Ambon, sebelum Belanda mengerahkan armada besar dan menangkap para pemimpin lewat tipu muslihat.",
        impact:
          "Pattimura dihukum gantung di Benteng Nieuw Victoria, Ambon (16 Desember 1817), tetapi perlawanan ini menjadi api awal perlawanan abad ke-19 melawan negara Hindia Belanda.",
        fact:
          "Martha Christina Tiahahu baru berusia sekitar 17 tahun saat ikut terjun langsung memimpin pertempuran di medan laga bersama ayahnya.",
        shortLabel: "Saparua",
        coords: { x: 872.7, y: 257.1 },
      },
      {
        id: "padri-1821",
        year: "1821–1837",
        title: "Perang Padri di Minangkabau",
        location: "Sumatera Barat",
        figures: ["Tuanku Imam Bonjol", "Tuanku Nan Renceh"],
        trigger:
          "Berawal dari pertikaian internal antara Kaum Padri (ulama pembaharu) dan Kaum Adat. Ketika terdesak, sebagian Kaum Adat meminta bantuan Belanda—yang memanfaatkannya untuk menguasai Sumatera Barat.",
        story:
          "Pada fase awal (1821–1825), Tuanku Imam Bonjol berhasil menekan pos-pos Belanda hingga Belanda kewalahan karena di saat bersamaan pecah Perang Diponegoro di Jawa. Belanda sempat mengajak damai lewat Perjanjian Masang. Namun setelah Perang Jawa selesai, Belanda berbalik mengerahkan pasukan penuh dan taktik Benteng Stelsel. Menyadari penjajah adalah musuh bersama, Kaum Padri dan Kaum Adat akhirnya bersatu melawan Belanda hingga Benteng Bonjol jatuh pada 1837.",
        impact:
          "Tuanku Imam Bonjol ditangkap (28 Oktober 1837) dan diasingkan hingga wafat di Minahasa; Sumatera Barat pun masuk kendali penuh Hindia Belanda.",
        fact:
          "Perang Padri berlangsung selama 16 tahun dan sempat memaksa Belanda membagi kekuatan militernya antara Sumatera dan Jawa.",
        shortLabel: "Sumatera Barat",
        coords: { x: 146.5, y: 166.4 },
      },
      {
        id: "diponegoro-1825",
        year: "1825–1830",
        title: "Perang Diponegoro & Awal Tanam Paksa (1830)",
        location: "Yogyakarta & Jawa Tengah",
        figures: ["Pangeran Diponegoro", "Jenderal H.M. de Kock", "Johannes van den Bosch"],
        trigger:
          "Campur tangan Belanda di Keraton Yogyakarta, pajak mencekik rakyat, serta puncaknya pemasangan patok jalan oleh Belanda melintasi tanah dan makam leluhur Pangeran Diponegoro di Tegalrejo tanpa izin.",
        story:
          "Selama lima tahun (1825–1830), Pangeran Diponegoro bersama para ulama dan rakyat melancarkan perang gerilya yang disebut Perang Jawa. Taktik gerilya berpindah-pindah membuat pasukan Belanda kewalahan dan hampir bangkrut. Jenderal de Kock akhirnya membangun ratusan benteng kecil yang saling terhubung (Benteng Stelsel) untuk mempersempit gerak gerilyawan, lalu menjebak dan menangkap Diponegoro saat perundingan di Magelang pada 28 Maret 1830. Untuk menutup kas negara yang terkuras, Belanda langsung menerapkan Sistem Tanam Paksa (Cultuurstelsel) mulai 1830.",
        impact:
          "Tanam Paksa memaksa petani menyisihkan minimal seperlima lahannya untuk tanaman ekspor (kopi, tebu, nila); kas Belanda pulih, tetapi rakyat Jawa dilanda kemiskinan dan kelaparan hebat.",
        fact:
          "Diperkirakan lebih dari 200.000 jiwa penduduk Jawa dan ribuan serdadu Belanda tewas selama 5 tahun Perang Diponegoro.",
        shortLabel: "Yogyakarta",
        coords: { x: 405.4, y: 365.2 },
      },
      {
        id: "jagaraga-1846",
        year: "1846–1849",
        title: "Perang Puputan Jagaraga di Bali",
        location: "Buleleng, Bali",
        figures: ["I Gusti Ketut Jelantik", "Raja Buleleng"],
        trigger:
          "Belanda memaksa kerajaan-kerajaan Bali mengakui kedaulatan Hindia Belanda dan menghapus Hak Tawan Karang (hak raja Bali menyita kapal asing yang karam di perairannya).",
        story:
          "Patih Kerajaan Buleleng, I Gusti Ketut Jelantik, menolak tegas ultimatum Belanda. Saat ekspedisi militer Belanda menyerbu Bali utara pada 1846–1849, rakyat Bali membangun pertahanan kuat di Benteng Jagaraga dengan sistem parit berlapis. Ketika benteng akhirnya terkepung kekuatan artileri modern Belanda pada 1849, pasukan Buleleng memilih 'puputan'—bertarung habis-habisan sampai titik darah penghabisan daripada tunduk kepada penjajah.",
        impact:
          "Jagaraga jatuh ke tangan Belanda, tetapi semangat puputan terus menginspirasi perlawanan kerajaan Bali lainnya pada awal abad ke-20.",
        fact:
          "Taktik pertahanan 'Supit Urang' (menjepit musuh dari kiri dan kanan) di Benteng Jagaraga sempat memukul mundur ekspedisi Belanda pada serangan tahun 1848.",
        shortLabel: "Buleleng",
        coords: { x: 528.2, y: 373.4 },
      },
      {
        id: "aceh-1873",
        year: "1873–1912",
        title: "Perang Aceh yang Panjang",
        location: "Aceh",
        figures: ["Teuku Umar", "Cut Nyak Dhien", "Cut Meutia", "Snouck Hurgronje"],
        trigger:
          "Melalui Traktat Sumatra (1871), Inggris memberi kebebasan kepada Belanda untuk mengekspansi Aceh. Kesultanan Aceh menolak tunduk dan mempertahankan kedaulatannya.",
        story:
          "Sejak ekspedisi pertama Belanda tahun 1873, rakyat Aceh mengobarkan perlawanan semesta berbasis agama (perang sabil). Meski istana jatuh, gerilya terus menyala di pedalaman di bawah tokoh seperti Teuku Umar, Cut Nyak Dhien, dan Cut Meutia. Belanda baru mampu melemahkan perlawanan setelah mengirim orientalis Dr. Snouck Hurgronje untuk meneliti masyarakat Aceh: ia menyarankan agar kaum ulama ditumpas keras secara militer sementara golongan bangsawan (uleebalang) dirangkul.",
        impact:
          "Aceh menjadi wilayah terakhir yang berhasil ditundukkan secara struktural, menggenapi penguasaan Hindia Belanda atas hampir seluruh Nusantara menjelang awal abad ke-20.",
        fact:
          "Teuku Umar pernah berpura-pura menyerah dan bekerja sama dengan Belanda demi mendapatkan ratusan pucuk senjata dan amunisi, lalu berbalik menyerang Belanda.",
        shortLabel: "Aceh",
        coords: { x: 65, y: 67 },
      },
    ],
    routes: [
      {
        from: "pattimura-1817",
        to: "padri-1821",
        title: "Dari Maluku ke Pergolakan Sumatera Barat",
        story:
          "Setelah VOC bangkrut (1799) dan Inggris sempat menguasai Nusantara, pemerintah Hindia Belanda mengambil alih kekuasaan dan langsung memicu perlawanan Pattimura di Saparua (1817). Tak lama setelah perlawanan di Maluku dipadamkan, Belanda menghadapi konflik baru di Sumatera Barat pada 1821 dengan memanfaatkan pertikaian antara Kaum Padri dan Kaum Adat.",
        note: "Pola perlawanan abad ke-19 mulai meluas dari kawasan timur ke wilayah barat Nusantara.",
      },
      {
        from: "padri-1821",
        to: "diponegoro-1825",
        title: "Perang Jawa Membelah Kekuatan Belanda",
        story:
          "Ketika Perang Padri masih berkecamuk di Sumatera Barat, kebijakan pajak dan campur tangan Belanda di Keraton Yogyakarta memicu pecahnya Perang Diponegoro pada 1825. Perang gerilya selama lima tahun di Jawa ini menguras kas dan pasukan Belanda sehingga mereka terpaksa mengajak gencatan senjata sementara di Sumatera Barat (Perjanjian Masang) sebelum kembali menggempur setelah Diponegoro tertangkap pada 1830.",
        note: "Kemenangan di Jawa disusul penerapan Tanam Paksa (1830) untuk menutup utang perang, sekaligus membebaskan pasukan Belanda untuk menuntaskan Perang Padri (1837).",
      },
      {
        from: "diponegoro-1825",
        to: "jagaraga-1846",
        title: "Ekspansi Kolonial Menuju Bali",
        story:
          "Dengan pulihnya kas negara lewat Sistem Tanam Paksa setelah Perang Diponegoro, Hindia Belanda semakin agresif memperluas pengaruh ke kerajaan-kerajaan di luar Jawa yang masih merdeka. Pada 1846–1849, Belanda mengirim ekspedisi militer ke Bali utara untuk menghapus Hak Tawan Karang dan memaksa Kerajaan Buleleng tunduk di Benteng Jagaraga.",
        note: "Keberhasilan di Jawa memberi Belanda kekuatan logistik dan armada untuk menundukkan pulau-pulau lain satu per satu.",
      },
      {
        from: "jagaraga-1846",
        to: "aceh-1873",
        title: "Menuju Wilayah Terakhir di Ujung Barat",
        story:
          "Usai mematahkan perlawanan di Maluku, Sumatera Barat, Jawa, dan Bali, hampir seluruh kepulauan berada di bawah bayang-bayang Hindia Belanda kecuali Kesultanan Aceh yang berdaulat. Setelah Traktat Sumatra (1871) memberi lampu hijau dari Inggris, Belanda melancarkan invasi ke Aceh pada 1873 yang berubah menjadi perang gerilya terpanjang hingga awal abad ke-20.",
        note: "Karena perlawanan daerah terjadi terpisah-pisah antar waktu dan pulau, Belanda dapat memusatkan kekuatan militernya secara bergantian.",
      },
    ],
    quiz: [
      {
        q: "Apa yang terjadi setelah VOC dibubarkan pada tahun 1799?",
        opts: [
          "Seluruh wilayah Nusantara langsung merdeka",
          "Kekuasaan diambil alih langsung oleh pemerintah negara Belanda (Hindia Belanda)",
          "Spanyol mengambil alih Batavia dan Maluku",
          "Majapahit kembali berdiri di Jawa Timur",
        ],
        ans: 1,
        exp: "Utang dan wilayah VOC diambil alih langsung oleh pemerintah kerajaan Belanda.",
      },
      {
        q: "Mengapa Belanda menerapkan Sistem Tanam Paksa (Cultuurstelsel) pada tahun 1830?",
        opts: [
          "Untuk meningkatkan kesejahteraan petani Jawa",
          "Menutup kas negara Belanda yang kosong akibat Perang Diponegoro dan Perang Padri",
          "Menggantikan tanaman padi dengan rempah Maluku",
          "Memenuhi permintaan Raja Bali setelah Perang Jagaraga",
        ],
        ans: 1,
        exp: "Biaya Perang Jawa (1825–1830) membuat Belanda hampir bangkrut sehingga butuh pemasukan cepat dari komoditas ekspor.",
      },
      {
        q: "Apa taktik militer yang digunakan Belanda untuk membatasi gerak gerilya dalam Perang Padri dan Perang Diponegoro?",
        opts: ["Pelayaran Hongi", "Benteng Stelsel", "Sumpah Pemuda", "Garis Van Mook"],
        ans: 1,
        exp: "Benteng Stelsel membangun jaringan benteng-benteng kecil yang saling terhubung untuk menjepit wilayah gerak pasukan gerilya.",
      },
      {
        q: "Apa makna kata 'Puputan' dalam Perang Jagaraga di Bali (1846–1849)?",
        opts: [
          "Menyerah damai lewat perundingan kapal perang",
          "Bertempur habis-habisan sampai titik darah penghabisan demi kehormatan",
          "Menebang pohon rempah untuk menjaga harga pasar",
          "Mengungsi ke luar pulau untuk menyusun organisasi politik",
        ],
        ans: 1,
        exp: "Puputan adalah prinsip ksatria Bali untuk bertempur sampai akhir daripada hidup terjajah.",
      },
      {
        q: "Mengapa perlawanan daerah pada abad ke-19 (Maluku, Jawa, Minangkabau, Bali, Aceh) akhirnya dapat dipatahkan Belanda?",
        opts: [
          "Rakyat Indonesia tidak mau berperang",
          "Perlawanan masih bersifat kedaerahan, belum serentak, dan bergantung pada satu tokoh pemimpin",
          "Belanda dibantu oleh tentara Jepang",
          "Senjata rakyat sama sekali tidak bisa digunakan",
        ],
        ans: 1,
        exp: "Karena terpisah-pisah antar daerah, Belanda bisa memusatkan pasukan ke satu wilayah setelah wilayah lain padam.",
      },
    ],
  },
  {
    id: 3,
    slug: "pergerakan",
    periodLabel: "1908–1945",
    title: "Pergerakan Nasional hingga Proklamasi",
    summary:
      "Belajar dari kegagalan perang daerah, kaum terpelajar mengganti strategi menjadi organisasi modern, menyatukan identitas 'Indonesia', hingga memproklamasikan kemerdekaan.",
    events: [
      {
        id: "budi-utomo-1908",
        year: "20 Mei 1908",
        title: "Kebangkitan Nasional: Lahirnya Budi Utomo",
        location: "Batavia (Jakarta)",
        figures: ["Dr. Soetomo", "Dr. Wahidin Soedirohoesodo"],
        trigger:
          "Kebijakan Politik Etis (Balas Budi)—khususnya bidang edukasi—melahirkan generasi terpelajar pribumi yang sadar bahwa penjajahan hanya bisa dilawan dengan ilmu dan organisasi.",
        story:
          "Berawal dari gagasan Dr. Wahidin Soedirohoesodo menggalang dana pendidikan, para mahasiswa sekolah kedokteran STOVIA yang dipimpin Dr. Soetomo mendirikan Budi Utomo di Batavia pada 20 Mei 1908. Meski awalnya berfokus pada kemajuan pendidikan dan budaya di Jawa–Madura, Budi Utomo menjadi organisasi modern pertama dengan struktur kepengurusan, rapat, dan program kerja yang jelas—mengubah wajah perjuangan bangsa dari angkat senjata menjadi gerakan terorganisir.",
        impact:
          "Memicu berdirinya ratusan organisasi kepemudaan, keagamaan, dan politik modern di seluruh Nusantara; tanggal 20 Mei diperingati sebagai Hari Kebangkitan Nasional.",
        fact:
          "Budi Utomo didirikan di ruang kelas anatomi STOVIA pada Minggu pagi jam 09.00 oleh para mahasiswa kedokteran yang usianya rata-rata masih di awal 20-an.",
        shortLabel: "Batavia",
        coords: { x: 306, y: 325 },
      },
      {
        id: "si-pni-1912",
        year: "1912–1927",
        title: "Gerakan Massa & Partai Politik (SI hingga PNI)",
        location: "Surakarta & Bandung",
        figures: ["H. Samanhudi", "H.O.S. Tjokroaminoto", "Ir. Soekarno"],
        trigger:
          "Masyarakat membutuhkan wadah yang bukan hanya milik kaum terpelajar, melainkan juga membela nasib ekonomi rakyat dan berani menuntut kemerdekaan politik secara terang-terangan.",
        story:
          "Di Surakarta, Sarekat Dagang Islam (didirikan H. Samanhudi untuk melindungi pedagang batik pribumi) diubah oleh H.O.S. Tjokroaminoto pada 1912 menjadi Sarekat Islam (SI)—organisasi massa modern pertama yang anggotanya membludak hingga ratusan ribu dari berbagai kalangan. Gerakan makin mengeras pada 4 Juli 1927 ketika Ir. Soekarno mendirikan Partai Nasional Indonesia (PNI) di Bandung yang mengambil sikap tegas non-kooperatif: menolak bekerja sama dengan pemerintah kolonial dan menuntut Indonesia Merdeka.",
        impact:
          "Kesadaran politik menyebar luas lewat surat kabar dan rapat akbar; tokoh-tokoh pergerakan mulai keluar-masuk penjara kolonial karena menyuarakan kemerdekaan.",
        fact:
          "Rumah kos H.O.S. Tjokroaminoto di Surabaya dikenal sebagai 'kawah candradimuka' tempat Soekarno muda dan tokoh-tokoh bangsa lain ditempa berpidato dan berorganisasi.",
        shortLabel: "Surakarta & Bandung",
        coords: { x: 417.2, y: 359.3 },
      },
      {
        id: "sumpah-pemuda-1928",
        year: "28 Okt 1928",
        title: "Kongres Pemuda II & Sumpah Pemuda",
        location: "Jakarta",
        figures: ["Soegondo Djojopoespito", "Muhammad Yamin", "W.R. Supratman"],
        trigger:
          "Organisasi pemuda masih terkotak-kotak berdasarkan daerah (Jong Java, Jong Sumatranen Bond, Jong Celebes, dan lain-lain) sehingga belum punya satu identitas bersama.",
        story:
          "Pada 27–28 Oktober 1928, wakil pemuda dari seluruh penjuru Nusantara berkumpul dalam Kongres Pemuda II di Jakarta yang dipimpin Soegondo Djojopoespito. Di tengah pengawasan ketat polisi rahasia Belanda, mereka merumuskan dan membacakan ikrar Sumpah Pemuda: satu tanah air, satu bangsa, dan satu bahasa persatuan—Indonesia. Pada malam penutupan itu pula, W.R. Supratman menggesekkan biola memperdengarkan lagu 'Indonesia Raya' untuk pertama kalinya.",
        impact:
          "Sekat kedaerahan melebur menjadi satu identitas kebangsaan 'Indonesia', menjadi fondasi moral persatuan menuju negara merdeka.",
        fact:
          "Saat W.R. Supratman memainkan lagu 'Indonesia Raya' dengan biola, liriknya belum dinyanyikan keras karena ada polisi kolonial di dalam ruangan—para pemuda hanya membagikan selebaran syairnya.",
        shortLabel: "Jakarta",
        coords: { x: 320, y: 334 },
      },
      {
        id: "proklamasi-1945",
        year: "17 Agu 1945",
        title: "Rengasdengklok hingga Proklamasi Kemerdekaan",
        location: "Rengasdengklok & Jakarta",
        figures: ["Soekarno", "Mohammad Hatta", "Achmad Soebardjo", "Soekarni", "Sayuti Melik"],
        trigger:
          "Belanda menyerah kepada Jepang (1942), lalu pada Agustus 1945 Jepang menyerah kepada Sekutu setelah Hiroshima dan Nagasaki dibom atom—terjadilah kekosongan kekuasaan (vacuum of power).",
        story:
          "Mendengar berita kekalahan Jepang lewat radio gelap, golongan muda (Soekarni, Wikana, Chaerul Saleh) mendesak agar kemerdekaan segera diproklamasikan tanpa menunggu janji Jepang. Karena golongan tua memilih berhati-hati lewat PPKI, para pemuda membawa Soekarno-Hatta ke Rengasdengklok pada 16 Agustus 1945 dini hari untuk menjauhkan mereka dari pengaruh Jepang. Setelah sepakat, mereka kembali ke Jakarta, merumuskan naskah Proklamasi di rumah Laksamana Maeda, diketik oleh Sayuti Melik, dan dibacakan Soekarno didampingi Hatta pada 17 Agustus 1945 pukul 10.00 WIB di Jalan Pegangsaan Timur No. 56.",
        impact:
          "Lahirnya negara Republik Indonesia yang merdeka dan berdaulat—sekaligus membuka babak baru perjuangan mempertahankan kemerdekaan dari Belanda yang ingin kembali.",
        fact:
          "Bendera Merah Putih yang dikibarkan saat Proklamasi dijahit tangan oleh Ibu Fatmawati dari dua helai kain merah dan putih.",
        shortLabel: "Rengasdengklok",
        coords: { x: 335, y: 320 },
      },
    ],
    routes: [
      {
        from: "budi-utomo-1908",
        to: "si-pni-1912",
        title: "Dari Lingkaran Terpelajar ke Gerakan Massa",
        story:
          "Lahirnya Budi Utomo (1908) di Batavia membuktikan perjuangan modern lewat organisasi dan pendidikan, namun keanggotaannya masih terbatas pada kalangan terpelajar dan priayi Jawa. Kebutuhan akan gerakan yang membela rakyat luas melahirkan Sarekat Islam di Surakarta (1912) yang menghimpun ratusan ribu anggota, lalu mengeras secara politik saat Ir. Soekarno mendirikan PNI di Bandung (1927) dengan sikap non-kooperatif.",
        note: "Gerakan nasional berkembang dari diskusi pendidikan elitis menjadi organisasi massa dan partai politik penuntut kemerdekaan.",
      },
      {
        from: "si-pni-1912",
        to: "sumpah-pemuda-1928",
        title: "Menyatukan Gerakan Pemuda Kedaerahan",
        story:
          "Menguatnya kesadaran politik dari Surakarta hingga Bandung mendorong kaum muda untuk melampaui sekat-sekat kesukuan dan organisasi kedaerahan seperti Jong Java atau Jong Sumatranen Bond. Pada 27–28 Oktober 1928, para wakil pemuda bertemu di Jakarta dalam Kongres Pemuda II dan mengikrarkan Sumpah Pemuda sebagai satu bangsa, satu tanah air, dan satu bahasa.",
        note: "Sumpah Pemuda menjadi jembatan ideologis yang menyatukan berbagai gerakan politik daerah menjadi identitas 'Indonesia'.",
      },
      {
        from: "sumpah-pemuda-1928",
        to: "proklamasi-1945",
        title: "Dari Ikrar Persatuan ke Proklamasi",
        story:
          "Persatuan identitas yang ditempa sejak Sumpah Pemuda (1928) terus bertahan melewati penindasan kolonial Belanda hingga masa pendudukan Jepang (1942–1945). Ketika Jepang menyerah kepada Sekutu pada Agustus 1945, perbedaan sikap antara golongan muda dan tua memicu peristiwa Rengasdengklok sebelum akhirnya Soekarno-Hatta memproklamasikan kemerdekaan di Jakarta pada 17 Agustus 1945.",
        note: "Perjuangan organisasi modern selama hampir empat dekade bermuara pada lahirnya negara Republik Indonesia.",
      },
    ],
    quiz: [
      {
        q: "Apa perubahan paling mendasar dalam cara perjuangan bangsa Indonesia sejak tahun 1908?",
        opts: [
          "Berubah dari perlawanan senjata kedaerahan menjadi perjuangan lewat organisasi modern dan persatuan",
          "Menyerahkan pertahanan kepada serdadu VOC",
          "Menghentikan semua kegiatan pendidikan di sekolah",
          "Kembali mengandalkan perang kerajaan masing-masing",
        ],
        ans: 0,
        exp: "Sejak berdirinya Budi Utomo (1908), perjuangan beralih ke organisasi modern yang terstruktur.",
      },
      {
        q: "Program Politik Etis manakah yang secara tidak langsung melahirkan kaum terpelajar penggerak kemerdekaan?",
        opts: ["Irigasi", "Edukasi (Pendidikan)", "Transmigrasi", "Ekstirpasi"],
        ans: 1,
        exp: "Akses pendidikan melahirkan mahasiswa dan intelektual yang kelak memimpin pergerakan nasional.",
      },
      {
        q: "Apa sikap politik Partai Nasional Indonesia (PNI) yang didirikan Ir. Soekarno pada tahun 1927?",
        opts: [
          "Bekerja sama penuh dengan gubernur jenderal Belanda",
          "Non-kooperatif (menolak kerja sama dengan penjajah) dan tegas menuntut Indonesia Merdeka",
          "Hanya mengurus perdagangan batik di Surakarta",
          "Menolak penggunaan bahasa Indonesia",
        ],
        ans: 1,
        exp: "PNI mengambil jalur non-kooperatif dengan asas menolong diri sendiri demi kemerdekaan penuh.",
      },
      {
        q: "Mengapa para pemuda membawa Soekarno-Hatta ke Rengasdengklok pada 16 Agustus 1945?",
        opts: [
          "Untuk menyelamatkan mereka dari ancaman Inggris",
          "Menjauhkan keduanya dari pengaruh Jepang dan mendesak Proklamasi dilaksanakan atas kekuatan sendiri",
          "Mengikuti Kongres Pemuda II",
          "Menandatangani perjanjian dengan Laksamana Maeda",
        ],
        ans: 1,
        exp: "Golongan muda tidak ingin kemerdekaan Indonesia dianggap sebagai hadiah dari Jepang.",
      },
      {
        q: "Kapan dan di mana naskah Proklamasi Kemerdekaan Indonesia pertama kali dibacakan?",
        opts: [
          "28 Oktober 1928 di Gedung STOVIA",
          "17 Agustus 1945 di Jalan Pegangsaan Timur No. 56, Jakarta",
          "10 November 1945 di Hotel Yamato, Surabaya",
          "19 Desember 1948 di Bukittinggi",
        ],
        ans: 1,
        exp: "Ir. Soekarno didampingi Drs. Mohammad Hatta membacakan Proklamasi pada 17 Agustus 1945 pukul 10.00 WIB.",
      },
    ],
  },
  {
    id: 4,
    slug: "agresi-kmb",
    periodLabel: "1945–1949",
    title: "Agresi Militer Belanda hingga KMB",
    summary:
      "Belanda membonceng Sekutu untuk kembali berkuasa. Indonesia bertahan lewat perpaduan perang fisik, gerilya, pemerintahan darurat, dan diplomasi hingga berdaulat penuh.",
    events: [
      {
        id: "surabaya-1945",
        year: "10 Nov 1945",
        title: "Pertempuran Surabaya",
        location: "Surabaya, Jawa Timur",
        figures: ["Bung Tomo", "Gubernur Suryo", "Brigjen A.W.S. Mallaby"],
        trigger:
          "Pasukan Sekutu (Inggris) mendarat bersama NICA (pemerintahan sipil Belanda) yang ingin mengembalikan kekuasaan kolonial. Ketegangan meledak usai perobekan bendera Belanda di Hotel Yamato dan tewasnya Brigjen Mallaby.",
        story:
          "Inggris mengeluarkan ultimatum keras agar seluruh warga Surabaya menyerahkan senjata paling lambat 10 November 1945 pukul 06.00 pagi. Lewat siaran radio yang membakar semangat, Bung Tomo dan Gubernur Suryo menyerukan penolakan terhadap ultimatum itu. Pertempuran dahsyat pun pecah dari darat, laut, dan udara selama berminggu-minggu. Meski Surabaya akhirnya hancur dan jatuh, perlawanan arek-arek Suroboyo membuka mata dunia bahwa kemerdekaan Indonesia bukan main-main.",
        impact:
          "Tanggal 10 November ditetapkan sebagai Hari Pahlawan; Inggris mulai menyadari bahwa Belanda tidak akan mudah memulihkan kekuasaan di Indonesia.",
        fact:
          "Arek-arek Suroboyo bertempur menghadapi tank dan pesawat tempur modern Sekutu hanya dengan senjata rampasan Jepang dan bambu runcing.",
        shortLabel: "Surabaya",
        coords: { x: 466.4, y: 351.1 },
      },
      {
        id: "linggarjati-agresi1-1947",
        year: "1946–1947",
        title: "Perjanjian Linggarjati & Agresi Militer I",
        location: "Linggarjati, Kuningan (Jawa Barat) & Wilayah RI",
        figures: ["Sutan Sjahrir", "Lord Killearn", "Van Mook"],
        trigger:
          "Untuk menghentikan konflik senjata, Indonesia dan Belanda berunding di Linggarjati (disahkan Maret 1947). Namun perbedaan tafsir membuat Belanda memilih jalur militer.",
        story:
          "Dalam Perjanjian Linggarjati yang dimediasi Inggris, Belanda mengakui secara de facto wilayah RI atas Jawa, Madura, dan Sumatra, serta sepakat membentuk negara serikat (RIS). Namun pada 21 Juli 1947, Belanda melanggar kesepakatan dengan melancarkan Agresi Militer I—menggempur daerah-daerah perkebunan, pelabuhan, dan sumur minyak strategis RI di Jawa dan Sumatra. Serangan ini memicu kecaman internasional hingga Dewan Keamanan PBB turun tangan membentuk Komisi Tiga Negara (KTN).",
        impact:
          "Wilayah RI makin terjepit secara militer, tetapi di panggung dunia posisi Indonesia justru menguat karena masalah RI–Belanda resmi menjadi isu internasional di PBB.",
        fact:
          "Komisi Tiga Negara (KTN) terdiri dari Australia (pilihan Indonesia), Belgia (pilihan Belanda), dan Amerika Serikat (penengah).",
        shortLabel: "Linggarjati",
        coords: { x: 357.4, y: 341.7 },
      },
      {
        id: "renville-1948",
        year: "17 Jan 1948",
        title: "Perjanjian Renville di Teluk Jakarta",
        location: "Kapal USS Renville, Teluk Jakarta",
        figures: ["Amir Sjarifuddin", "Abdul Kadir Widjojoatmodjo"],
        trigger:
          "KTN mempertemukan Indonesia dan Belanda di tempat netral—di atas geladak kapal perang Amerika Serikat, USS Renville—untuk menghentikan Agresi Militer I.",
        story:
          "Hasil Perjanjian Renville sangat berat bagi Indonesia: Belanda hanya mengakui wilayah RI meliputi sebagian Jawa Tengah, Yogyakarta, dan Sumatra, dibatasi oleh Garis Demarkasi Van Mook. Konsekuensinya, sekitar 35.000 prajurit TNI di kantong-kantong gerilya Jawa Barat (Divisi Siliwangi) dan Jawa Timur harus berjalan kaki ratusan kilometer 'hijrah' menuju wilayah Yogyakarta agar perjanjian ditaati.",
        impact:
          "Wilayah RI menyusut drastis di atas kertas dan Kabinet Amir Sjarifuddin jatuh, tetapi kepatuhan RI menjaga dukungan diplomatik negara-negara PBB.",
        fact:
          "Perundingan sengaja digelar di atas kapal perang AS yang berlabuh di Teluk Jakarta karena kedua pihak tidak saling percaya jika berunding di wilayah darat masing-masing.",
        shortLabel: "USS Renville",
        coords: { x: 315.5, y: 311 },
      },
      {
        id: "agresi2-pdri-1948",
        year: "19 Des 1948",
        title: "Agresi Militer II & PDRI Bukittinggi",
        location: "Yogyakarta & Bukittinggi (Sumatera Barat)",
        figures: ["Sjafruddin Prawiranegara", "Jenderal Soedirman", "Soekarno", "Mohammad Hatta"],
        trigger:
          "Belanda kembali melanggar Renville dengan melancarkan serangan udara mendadak ke ibu kota Yogyakarta pada 19 Desember 1948, berharap Republik Indonesia langsung tamat.",
        story:
          "Pasukan payung Belanda menduduki Yogyakarta serta menangkap Soekarno, Hatta, dan sejumlah menteri untuk diasingkan ke Pulau Bangka. Namun sebelum ditangkap, Soekarno sempat mengirim kawat darurat kepada Menteri Kemakmuran Sjafruddin Prawiranegara di Sumatra agar membentuk Pemerintahan Darurat Republik Indonesia (PDRI) di Bukittinggi. Di saat bersamaan, Jenderal Soedirman meski sakit tetap memimpin perang gerilya dari hutan ke hutan, berpuncak pada Serangan Umum 1 Maret 1949 yang merebut Yogyakarta selama 6 jam.",
        impact:
          "Klaim Belanda di PBB bahwa 'RI sudah tidak ada' terbantahkan total. Amerika Serikat dan PBB mendesak keras Belanda untuk menghentikan perang.",
        fact:
          "Selama 7 bulan Agresi Militer II, pimpinan PDRI harus terus berpindah-pindah di pedalaman hutan Sumatera Barat sambil membawa pemancar radio agar tetap terhubung dengan dunia luar.",
        shortLabel: "Bukittinggi (PDRI)",
        coords: { x: 150.3, y: 173.6 },
      },
      {
        id: "kmb-1949",
        year: "2 Nov – 27 Des 1949",
        title: "Konferensi Meja Bundar (KMB) & Pengakuan Kedaulatan",
        location: "Den Haag & Jakarta",
        figures: ["Mohammad Hatta", "Sultan Hamid II", "J.H. van Maarseveen"],
        trigger:
          "Tekanan kuat PBB dan Amerika Serikat (termasuk ancaman pencabutan dana bantuan Marshall Plan) serta perlawanan gerilya yang tak kunjung padam memaksa Belanda ke meja perundingan terakhir.",
        story:
          "Setelah kesepakatan pendahuluan (Roem–Royen) dan kembalinya Soekarno-Hatta ke Yogyakarta, delegasi Indonesia dipimpin Mohammad Hatta berangkat ke Den Haag, Belanda, mengikuti Konferensi Meja Bundar (23 Agustus–2 November 1949). Hasil utamanya: Belanda wajib menyerahkan dan mengakui kedaulatan kepada Republik Indonesia Serikat (RIS) paling lambat akhir 1949, masalah Irian Barat dirundingkan setahun kemudian, dan RIS menanggung sebagian utang Hindia Belanda. Pada 27 Desember 1949, upacara pengakuan kedaulatan digelar serentak di Amsterdam dan Jakarta.",
        impact:
          "Kekuasaan kolonial Belanda di Indonesia resmi berakhir secara hukum internasional (de jure), dan pada Agustus 1950 bentuk serikat kembali menjadi Negara Kesatuan Republik Indonesia (NKRI).",
        fact:
          "Di Jakarta, penurunan bendera Belanda dan pengibaran Sang Saka Merah Putih pada 27 Desember 1949 disambut sorak ribuan rakyat di depan Istana Merdeka.",
        shortLabel: "Jakarta / Den Haag",
        coords: { x: 315, y: 330 },
      },
    ],
    routes: [
      {
        from: "surabaya-1945",
        to: "linggarjati-agresi1-1947",
        title: "Dari Medan Perang ke Meja Perundingan",
        story:
          "Pertempuran dahsyat di Surabaya (November 1945) membuktikan kepada Inggris dan dunia bahwa rakyat Indonesia siap mempertahankan kemerdekaan dengan nyawa. Tekanan militer yang berlarut-larut membuat kedua pihak menempuh jalur diplomasi melalui Perjanjian Linggarjati di Kuningan, Jawa Barat—yang sayangnya dilanggar Belanda lewat Agresi Militer I pada Juli 1947.",
        note: "Perjuangan kemerdekaan mulai memadukan perlawanan bersenjata di lapangan dengan diplomasi internasional.",
      },
      {
        from: "linggarjati-agresi1-1947",
        to: "renville-1948",
        title: "Intervensi PBB di Geladak USS Renville",
        story:
          "Agresi Militer I Belanda memicu kecaman dunia sehingga Dewan Keamanan PBB membentuk Komisi Tiga Negara (KTN) untuk menengahi konflik. Karena kedua pihak tidak saling percaya di darat, perundingan digelar di tempat netral di atas kapal perang AS USS Renville di Teluk Jakarta pada Januari 1948, menghasilkan garis demarkasi yang memaksa puluhan ribu prajurit TNI hijrah ke Yogyakarta.",
        note: "Posisi Indonesia di PBB menguat, meski wilayah RI di atas kertas menyusut drastis.",
      },
      {
        from: "renville-1948",
        to: "agresi2-pdri-1948",
        title: "Serangan ke Ibu Kota & Lahirnya PDRI",
        story:
          "Meski Indonesia telah mematuhi hasil Renville, Belanda tetap melancarkan Agresi Militer II pada 19 Desember 1948 dengan menduduki Yogyakarta dan menawan Soekarno-Hatta. Untuk membantah klaim Belanda bahwa RI sudah bubar, mandat pemerintahan segera dialihkan lewat kawat darurat ke Bukittinggi, Sumatera Barat, tempat Sjafruddin Prawiranegara membentuk PDRI sementara Jenderal Soedirman memimpin gerilya.",
        note: "Kesinambungan pemerintahan di Bukittinggi dan gerilya di Jawa menjaga eksistensi Republik tetap sah di mata dunia.",
      },
      {
        from: "agresi2-pdri-1948",
        to: "kmb-1949",
        title: "Tekanan Dunia Menuju Kedaulatan Penuh",
        story:
          "Kegagalan Belanda memadamkan gerilya serta berdirinya PDRI di Bukittinggi membuat PBB dan Amerika Serikat menekan keras Belanda untuk mengakhiri agresi. Setelah perjanjian Roem–Royen, delegasi Indonesia dan Belanda bertemu di Konferensi Meja Bundar (Den Haag) yang berujung pada upacara pengakuan kedaulatan Indonesia secara resmi pada 27 Desember 1949.",
        note: "Paduan gerilya fisik, pemerintahan darurat, dan diplomasi akhirnya mengakhiri kekuasaan kolonial Belanda secara hukum internasional.",
      },
    ],
    quiz: [
      {
        q: "Apa yang memicu meletusnya Pertempuran Surabaya 10 November 1945?",
        opts: [
          "Rakyat Surabaya menolak ultimatum Inggris untuk menyerahkan senjata setelah kedatangan Sekutu/NICA dan tewasnya Brigjen Mallaby",
          "Belanda menutup Pelabuhan Banten bagi pedagang lada",
          "Jepang memproklamasikan kemerdekaan tandingan",
          "Penolakan rakyat terhadap isi Konferensi Meja Bundar",
        ],
        ans: 0,
        exp: "Ketegangan akibat NICA, insiden Hotel Yamato, tewasnya Mallaby, dan ultimatum Inggris memicu pertempuran 10 November.",
      },
      {
        q: "Dalam Perjanjian Linggarjati (1946–1947), wilayah RI yang diakui Belanda secara de facto meliputi...",
        opts: [
          "Hanya kota Yogyakarta saja",
          "Jawa, Madura, dan Sumatra",
          "Kalimantan, Sulawesi, dan Papua",
          "Seluruh bekas wilayah Hindia Belanda termasuk Irian Barat",
        ],
        ans: 1,
        exp: "Linggarjati mengakui secara de facto wilayah kekuasaan RI atas Jawa, Madura, dan Sumatra sebelum dilanggar Agresi Militer I.",
      },
      {
        q: "Apa akibat langsung Perjanjian Renville (17 Januari 1948) bagi TNI?",
        opts: [
          "TNI dibubarkan dan diganti tentara Sekutu",
          "Pasukan TNI di kantong gerilya Jawa Barat & Jawa Timur harus hijrah ke wilayah RI (Jawa Tengah & Yogyakarta)",
          "TNI langsung menduduki kota Den Haag",
          "Garis Van Mook dihapus dan wilayah RI meluas hingga Maluku",
        ],
        ans: 1,
        exp: "TNI dari Divisi Siliwangi dan kantong gerilya lainnya harus menarik diri di balik Garis Demarkasi Van Mook.",
      },
      {
        q: "Mengapa pembentukan PDRI di Bukittinggi pada 19 Desember 1948 sangat menentukan nasib Republik Indonesia?",
        opts: [
          "Menjaga agar pemerintahan RI tetap sah dan berjalan walau Soekarno-Hatta ditawan di Yogyakarta",
          "Untuk menandatangani perjanjian dagang rempah dengan Inggris",
          "Untuk memindahkan ibu kota RI secara permanen ke Sumatera",
          "Agar pasukan gerilya menghentikan perlawanan",
        ],
        ans: 0,
        exp: "PDRI pimpinan Sjafruddin Prawiranegara membantah klaim Belanda di PBB bahwa negara RI sudah bubar.",
      },
      {
        q: "Apa hasil terpenting dari Konferensi Meja Bundar (KMB) yang puncaknya terjadi pada 27 Desember 1949?",
        opts: [
          "Dimulainya Sistem Tanam Paksa di Jawa",
          "Belanda secara resmi mengakui kedaulatan Indonesia (RIS)",
          "Indonesia menyerahkan Sumatra kepada Belanda",
          "Pembentukan organisasi Budi Utomo",
        ],
        ans: 1,
        exp: "KMB mengakhiri konflik kolonial dengan penyerahan dan pengakuan kedaulatan Indonesia pada 27 Desember 1949.",
      },
    ],
  },
];

// Syarat lulus kuis babak: benar LEBIH dari 3/5 (rasio > 0.6, mis. minimal 4 dari 5).
export const PASS_RATIO = 3 / 5;
export function isQuizPassed(correctCount, total) {
  return total > 0 && correctCount / total > PASS_RATIO;
}
