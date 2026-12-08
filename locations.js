// 25 Hyper-Realistic Turkish Commercial Locations + Smart Normalized Turkish Business Evaluator
function normalizeTR(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LOCATIONS_POOL = [
  {
    id: "uni-kapi",
    tag: "ÜNİVERSİTE KAPISI",
    rent: "45.000 ₺",
    prompt: "Dev bir devlet üniversitesi kapısının tam karşısı. Akşam 22:00'ye kadar binlerce öğrenci geçiyor.",
    audienceHint: "Bütçe kısıtlı · Hızlı & pratik ihtiyaç",
    cliche: ["kafe", "kahve", "kahveci", "fotokopi", "kirtasiye", "cigkofte", "cig kofte", "doner", "tost", "bufe", "bakkal", "market", "tekel", "fast food", "hamburger", "waffle", "cay", "internet kafe"],
    solid: ["ev yemegi", "lokanta", "esnaf lokantasi", "berber", "kuafor", "telefon tamir", "terzi", "ayakkabi", "spor", "pilates", "kitapci", "sahaf", "kargo", "eczane", "pide", "pilav", "makarna", "gozleme", "simit", "firin", "pastane"],
    monopoly: ["camasir", "camasirhane", "utuleme", "gece corba", "corbaci", "valiz", "emanet", "dolap", "uyku", "kapsul", "calisma odasi", "sessiz oda", "3d", "baski", "matbaa", "bilgisayar tamir", "ikinci el", "spot", "spotcu", "bisiklet", "scooter", "kiralik", "smokin", "mezuniyet", "psikolog", "diyetisyen", "muzik studyo", "prova", "fotobooth", "sarj", "powerbank", "kokorec", "midye", "taco", "ramen", "noodle"],
    showcase: ["7/24 Çamaşırhane", "Valiz Emanet", "Gece Çorbacısı", "İkinci El Spotçu"]
  },
  {
    id: "oto-sanayi",
    tag: "OTO SANAYİ GİRİŞİ",
    rent: "38.000 ₺",
    prompt: "Büyük bir oto sanayi sitesinin ana girişi. Sabah 07:00'de doluyor, ustalar ve arabasını bekleyenler var.",
    audienceHint: "Sabah erken · Erkek ağırlıklı esnaf & bekleyen müşteri",
    cliche: ["oto yikama", "lastik", "lastikci", "tamir", "tamirci", "yedek parca", "kaporta", "boya", "cay ocagi", "tost", "bufe", "elektrik", "egzoz", "rot balans"],
    solid: ["corba", "corbaci", "lokanta", "ev yemegi", "doner", "kebap", "kokorec", "berber", "nalbur", "hirdavat", "kargo", "sigorta", "noter", "kirtasiye", "market", "tekel", "kahve", "kafe"],
    monopoly: ["is guvenligi", "is elbisesi", "tulum", "eldiven", "cizme", "bekleme salonu", "calisma alani", "ofis", "ekspertiz", "arac kiralama", "rent a car", "cekici", "kurtarici", "detayli temizlik", "ppf", "seramik", "cam filmi", "anahtarci", "cilingir", "klima", "aku", "madeni yag", "muhasebe", "avukat", "fizyoterapi", "masaj", "duzeltme", "gocuk", "oto doseme", "aksesuar"],
    showcase: ["İş Güvenliği & Tulum Mağazası", "Müşteri Bekleme & Çalışma Kafesi", "Oto Anahtarcı", "Göçük Düzeltme"]
  },
  {
    id: "hastane-acil",
    tag: "HASTANE ACİL ÇIKIŞI",
    rent: "70.000 ₺",
    prompt: "Büyük bir şehir hastanesinin acil servisi karşısı. 7/24 ışıkları sönmüyor, telaşlı hasta yakınları dolu.",
    audienceHint: "7/24 açık · Acil & duygusal ihtiyaç",
    cliche: ["eczane", "cicekci", "cicek", "bufe", "tost", "cay", "kafe", "kahve", "market", "simit", "pastane", "lokanta"],
    solid: ["medikal", "optik", "gozluk", "corba", "corbaci", "ev yemegi", "firin", "cikolata", "hediyelik", "kirtasiye", "fotokopi", "taksi", "otopark", "berber"],
    monopoly: ["sarj", "powerbank", "telefon aksesuar", "pijama", "ic giyim", "terlik", "havlu", "bebek", "bez", "gunluk kiralik", "pansiyon", "otel", "apart", "refakatci", "uyku", "dinlenme", "ambulans", "evde bakim", "hemsire", "laboratuvar", "tahlil", "kuru temizleme", "camasir", "kargo", "valiz", "emanet", "oyuncak", "balon", "organizasyon", "diyet", "glutensiz"],
    showcase: ["7/24 Pijama & Terlik Dükkanı", "Powerbank & Şarj Noktası", "Refakatçi Apartı", "Evde Bakım Merkezi"]
  },
  {
    id: "plaza-ortasi",
    tag: "PLAZALAR BÖLGESİ",
    rent: "110.000 ₺",
    prompt: "Levent / Maslak plazalarının tam ortası. Öğle 12:00–13:30 arası kaldırımda yürüyecek yer kalmıyor.",
    audienceHint: "Beyaz yakalı · Hızlı öğle arası · Yüksek harcama",
    cliche: ["kafe", "kahve", "kahveci", "starbucks", "doner", "bufe", "tost", "salata", "burger", "hamburger", "fast food", "lokanta", "restoran"],
    solid: ["kuru temizleme", "terzi", "lostra", "ayakkabi", "pilates", "spor", "fitness", "eczane", "kuafor", "berber", "cicek", "cicekci", "kargo", "noter", "kirtasiye", "pastane", "firin", "sushi"],
    monopoly: ["utuleme", "gomlek", "kravat", "corap", "uyku", "sekerleme", "masaj", "boyun masaji", "fizyoterapi", "diyetisyen", "bowl", "protein", "smoothie", "detoks", "matcha", "podcast", "toplanti odasi", "coworking", "vize", "tercume", "pasaport", "fotograf", "vesikalik", "dis klinigi", "estetik", "botoks", "psikolog", "pet", "kopek gezdirme", "kres", "valet", "oto yikama", "saat tamir"],
    showcase: ["15 Dakika Boyun Masajı", "Acil Gömlek & Ütü İstasyonu", "Vesikalık & Vize Ofisi", "Öğle Arası Uyku Kapsülü"]
  },
  {
    id: "nisantasi-sokak",
    tag: "NİŞANTAŞI ARA SOKAK",
    rent: "165.000 ₺",
    prompt: "Nişantaşı / Bebek hattında şık bir ara sokak. Kira çok yüksek ama müşteri kitlesi lüks ve gösteriş seviyor.",
    audienceHint: "Yüksek gelir · Statü & estetik odaklı",
    cliche: ["butik", "giyim", "kafe", "kahve", "kahveci", "kuafor", "guzellik", "restoran", "pastane", "taki", "cicekci"],
    solid: ["pilates", "reformer", "estetik", "cilt bakimi", "tirnak", "nail", "protez tirnak", "sarap", "sarkuteri", "galeri", "sanat", "mimarlik", "ic mimar", "optik", "gozluk", "parfum", "kuru temizleme"],
    monopoly: ["pet kuafor", "kopek oteli", "pet butik", "ikinci el luks", "vintage", "canta tamir", "ayakkabi boya", "lostra", "canta kiralama", "abiye kiralama", "saat eksperi", "koleksiyon", "plak", "matcha", "glutensiz", "vegan", "raw", "seramik atolyesi", "workshop", "mum atolyesi", "astroloji", "tarot", "yasam kocu", "stil danismani", "ozel dikim", "bespoke", "cigar", "puro", "ozel sofor", "concierge"],
    showcase: ["Lüks Çanta Tamir & Bakım", "Pet Kuaför & Köpek Oteli", "Abiye Kiralama Stüdyosu", "Seramik & Şarap Atölyesi"]
  },
  {
    id: "yazlik-iskele",
    tag: "YAZLIK SAHİL İSKELESİ",
    rent: "95.000 ₺",
    prompt: "Alaçatı / Bodrum / Bozcaada tarzı bir yazlık iskele girişi. Temmuz-Ağustos tıklım tıklım, herkes terlikle geziyor.",
    audienceHint: "Tatilci & turist · Anlık keyif & acil sahil ihtiyacı",
    cliche: ["dondurma", "dondurmaci", "kafe", "kahve", "bar", "restoran", "balik", "balikci", "hediyelik", "magnet", "market", "bufe", "midye", "waffle", "lokma"],
    solid: ["mayo", "bikini", "terlik", "gunes gozlugu", "optik", "eczane", "taki", "halhal", "butik", "kokteyl", "burger", "pizza", "tost", "firin", "kuafor", "dovme", "tatto"],
    monopoly: ["gunes kremi", "after sun", "su gecirmez kilif", "sarj", "powerbank", "bisiklet kiralama", "scooter", "sup", "kano", "sorf", "dalis", "tekne turu", "plaj havlusu", "hasir sapka", "canta", "buz", "buz satisi", "soguk meyve", "karpuz", "limonata", "buzlu kahve", "fotografci", "polaroid", "gece corba", "kokorec", "taksi", "transfer", "valiz emanet", "dus", "soyunma", "camasir", "sineklik", "kovucu"],
    showcase: ["Buz & Soğuk Karpuz Standı", "Su Geçirmez Kılıf & Powerbank", "SUP & Bisiklet Kiralama", "Valiz Emanet & Duş Noktası"]
  },
  {
    id: "yeni-dev-site",
    tag: "3.000 DAİRELİK YENİ SİTE",
    rent: "55.000 ₺",
    prompt: "Şehrin gelişen yakasında yeni teslim edilmiş 3.000 dairelik dev sitenin altındaki dükkan. Genç aileler yeni taşınıyor.",
    audienceHint: "Yeni taşınanlar · Çocuklu aileler · Ev ihtiyacı",
    cliche: ["market", "bakkal", "emlak", "emlakci", "kafe", "kahve", "firin", "pastane", "kuafor", "berber", "eczane", "tekel", "doner", "cigkofte", "bufe"],
    solid: ["nalbur", "hirdavat", "cilingir", "anahtarci", "perde", "hali yikama", "kuru temizleme", "terzi", "petshop", "veteriner", "kirtasiye", "manav", "kasap", "sarkuteri", "su bayii", "tup", "kargo"],
    monopoly: ["mobilya montaj", "tamirat", "tadilat", "usta", "temizlik sirketi", "gundelikci", "kres", "anaokulu", "oyun evi", "cocuk atolyesi", "etut", "ingilizce", "yuzme", "jimnastik", "pilates", "nakliye", "depo", "esya depolama", "klima", "kombi", "sineklik", "cam balkon", "ev yemegi", "dondurulmus", "manti", "meze", "pasta", "organizasyon", "dogum gunu", "ikinci el cocuk", "bebek arabasi"],
    showcase: ["Çocuk Oyun Evi & Atölye", "Cam Balkon & Sineklik Ofisi", "Ev Yemeği & Mantı Dükkanı", "Klima / Kombi & Montaj Merkezi"]
  },
  {
    id: "adliye-karsisi",
    tag: "ADLİYE SARAYI KARŞISI",
    rent: "65.000 ₺",
    prompt: "Büyük bir adliye sarayının tam karşısı. Sabah 09:00–16:00 arası avukatlar, stajyerler ve davalılar dolu.",
    audienceHint: "Resmi işler · Evrak & hız · Gergin atmosfer",
    cliche: ["fotokopi", "kirtasiye", "arzuhalci", "kafe", "kahve", "cay", "bufe", "tost", "lokanta", "noter", "avukat"],
    solid: ["tercume", "yeminli tercume", "kargo", "ev yemegi", "pastane", "simit", "berber", "kuafor", "kuru temizleme", "eczane", "otopark", "taksi"],
    monopoly: ["cubbe", "avukat cubbesi", "kravat", "gomlek", "takim elbise", "lostra", "ayakkabi boya", "vesikalik", "biyometrik", "dosya arsiv", "kurye", "motorlu kurye", "bilirkisi", "arabuluculuk", "danismanlik", "toplanti odasi", "ofis kiralama", "sanal ofis", "stres", "masaj", "psikolog", "emanet", "telefon sarj", "powerbank", "cicek", "hediye", "kitap", "hukuk kitabi"],
    showcase: ["Cübbe & Gömlek Kuru Temizleme", "Saatlik Arabuluculuk / Toplantı Odası", "Yeminli Tercüme & Biyometrik", "Acil Motorlu Kurye Noktası"]
  },
  {
    id: "lise-dershane",
    tag: "LİSE & DERSHANE SOKAĞI",
    rent: "32.000 ₺",
    prompt: "Yan yana 4 lise ve 6 dershanenin olduğu sokak. 15–18 yaş arası binlerce genç harçlık bütçesiyle geziyor.",
    audienceHint: "Harçlık bütçesi · Sosyal & trend odaklı gençler",
    cliche: ["kirtasiye", "fotokopi", "tost", "bufe", "cigkofte", "doner", "kafe", "kahve", "waffle", "internet kafe", "playstation", "market", "pastane"],
    solid: ["kitapci", "test kitabi", "sahaf", "simit", "pogaca", "pilav", "makarna", "gozleme", "taki", "aksesuar", "telefon kilif", "berber", "kuafor", "kutu oyunu"],
    monopoly: ["ikinci el test", "soru bankasi", "ders calisma kafe", "sessiz kutuphane", "koc", "egitim kocu", "fotobooth", "ani fotografi", "sticker", "poster", "anime", "manga", "figurler", "bubble tea", "boba", "ramen", "noodle", "patates", "kumpir", "mısır", "buzlas", "slush", "kaykay", "sneaker", "vintage", "thrift", "ikinci el giyim", "gitar", "muzik", "resim", "cizim", "bilgisayar tamir"],
    showcase: ["2. El Test Kitabı Takas Dükkanı", "Sessiz Ders Çalışma Kütüphanesi", "Fotobooth & Poster Dükkanı", "Bubble Tea & Ramen Bar"]
  },
  {
    id: "osb-durak",
    tag: "ORGANİZE SANAYİ DURAĞI",
    rent: "28.000 ₺",
    prompt: "Organize sanayi bölgesinin ana servis durağı. Sabah 07:30 ve akşam 17:30 vardiya çıkışlarında büyük kalabalık.",
    audienceHint: "Vardiya çalışanları · Hızlı, ekonomik & doyurucu",
    cliche: ["bufe", "cay", "tost", "simit", "firin", "market", "tekel", "doner", "lokanta", "kahve", "cigkofte"],
    solid: ["corba", "corbaci", "ev yemegi", "pilav", "borek", "pogaca", "berber", "eczane", "kargo", "manav", "kasap", "nalbur", "hirdavat", "terzi"],
    monopoly: ["is elbisesi", "is ayakkabisi", "baret", "eldiven", "termos", "sefer tasi", "kargo dolabi", "emanet", "fatura odeme", "kontor", "telefon tamir", "ikinci el telefon", "bisiklet", "elektrikli bisiklet", "scooter tamir", "oto yikama", "lastik", "cilingir", "kuru temizleme", "yorgan yikama", "hali yikama", "toptan gida", "ucuzluk pazari", "spot", "fizyoterapi", "ortopedi", "tabanlik", "gozluk"],
    showcase: ["İş Ayakkabısı & Termos Dükkanı", "Vardiya Çıkışı Kargo Teslim Dolabı", "Ortopedik Tabanlık & İş Ekipmanı", "Elektrikli Bisiklet Tamiri"]
  },
  {
    id: "stadyum-cevresi",
    tag: "STADYUM ÇEVRESİ",
    rent: "60.000 ₺",
    prompt: "Büyük bir futbol stadyumunun hemen önü. Maç günleri 45.000 kişi akın ediyor, diğer günler sakin.",
    audienceHint: "Maç günü patlaması · Taraftar & hızlı tüketim",
    cliche: ["kofte", "kofteci", "kokorec", "doner", "bufe", "tekel", "market", "forma", "atki", "kafe", "kahve", "bar", "pub", "midye"],
    solid: ["tost", "pilav", "tantuni", "burger", "pizza", "otopark", "taksi", "spor magazasi", "krampon", "bilet", "kargo", "restoran"],
    monopoly: ["emanet", "canta emanet", "powerbank", "sarj", "yagmurluk", "semsiye", "yuz boyama", "baski", "ozel forma baski", "vintage forma", "retro forma", "koleksiyon", "kart", "sticker", "hali saha", "spor kafe", "dev ekran", "playstation", "espor", "turnuva", "fizyoterapi", "spor masaji", "diyetisyen", "supplement", "protein", "ambulans", "valet", "sofor"],
    showcase: ["Maç Günü Çanta & Eşya Emanet", "Retro / Vintage Forma Mağazası", "Acil Yağmurluk & Powerbank Standı", "Kişiye Özel Forma Baskı Atölyesi"]
  },
  {
    id: "otogar-ic",
    tag: "ŞEHİRLERARASI OTOGAR",
    rent: "52.000 ₺",
    prompt: "Büyük bir şehirlerarası otogarın peron çıkışı. Gece-gündüz yolcular, bekleyenler ve memlekete gidenler var.",
    audienceHint: "Yolcular · Bekleme süresi · Hediye & konfor",
    cliche: ["bufe", "tost", "cay", "simit", "market", "lokanta", "doner", "kahve", "kafe", "hediyelik", "lokum", "pismaniye", "tuvalet"],
    solid: ["corba", "corbaci", "pastane", "borek", "eczane", "kargo", "emanet", "valiz", "bavul", "canta", "kitap", "gazete", "berber", "taksi"],
    monopoly: ["boyun yastigi", "kulak tikaci", "uyku gozlugu", "sarj", "powerbank", "kulaklik", "kablo", "dus", "saatlik uyku", "kapsul otel", "dinlenme salonu", "lounge", "valiz tamir", "tekerlek tamir", "strecleme", "bavul sarma", "yoresel urun", "peynir", "sucuk", "baklava", "terlik", "corap", "yedek tisort", "bebek bakim", "arac kiralama", "rent a car", "doviz", "sim kart", "internet"],
    showcase: ["Saatlik Uyku Kapsülü & Duş", "Valiz Tekerlek Tamiri & Streçleme", "Boyun Yastığı & Powerbank Noktası", "Şehrin Meşhur Yöresel Paketçisi"]
  },
  {
    id: "vapur-iskelesi",
    tag: "VAPUR İSKELESİ ÖNÜ",
    rent: "85.000 ₺",
    prompt: "Kadıköy / Beşiktaş / Eminönü tarzı kalabalık bir vapur iskelesi çıkışı. Her 15 dakikada 800 kişi boşalıyor.",
    audienceHint: "Çok hızlı yürüyen kalabalık · Tek elle tüketim & acil ihtiyaç",
    cliche: ["simit", "simitci", "bufe", "cay", "kahve", "kafe", "doner", "tost", "midye", "kestane", "misir", "market", "tekel", "pastane"],
    solid: ["borek", "pogaca", "sandvic", "waffle", "dondurma", "cicek", "cicekci", "eczane", "taki", "gozluk", "kitap", "kirtasiye", "doviz", "kargo"],
    monopoly: ["semsiye", "yagmurluk", "corap", "atki", "bere", "eldiven", "sarj", "powerbank", "kulaklik", "istanbulkart", "akbil", "bisiklet", "scooter", "kuru temizleme", "terzi", "lostra", "ayakkabi boya", "emanet", "valiz", "smoothie", "taze meyve suyu", "salep", "boza", "limonata", "onigiri", "wrap", "kruvasan", "matcha", "gazete", "dergi", "plak", "sahaf"],
    showcase: ["Yağmurlu Gün Şemsiye & Çorap", "Vapur Çıkışı Taze Salep & Boza", "Hızlı Kruvasan & Tek El Wrap", "Valiz Emanet & Kargo Dolabı"]
  },
  {
    id: "dugun-salonu-cadde",
    tag: "DÜĞÜN SALONLARI CADDESİ",
    rent: "48.000 ₺",
    prompt: "Aynı caddede 7 farklı düğün ve kına salonu var. Hafta sonları akşam 18:00–23:00 arası aşırı yoğun.",
    audienceHint: "Acil şıklık · Davetliler & gelin-damat yakınları",
    cliche: ["kuafor", "berber", "gelinlik", "gelinlikci", "cicekci", "cicek", "fotografci", "kuyumcu", "pastane", "davetiye", "organizasyon"],
    solid: ["abiye", "takim elbise", "ayakkabi", "canta", "taki", "makyaj", "guzellik", "kuru temizleme", "terzi", "cikolata", "sekerleme", "vale", "otopark"],
    monopoly: ["corap", "ince corap", "yedek ayakkabi", "babet", "terlik", "igne iplik", "leke cikarici", "acil terzi", "utu", "kiralik smokin", "abiye kiralama", "gelin arabasi", "klasik araba", "susleme", "konfeti", "havai fisek", "mesale", "davul zurna", "bando", "cocuk bakim", "palyaço", "oyun ablası", "gece corba", "kokorec", "taksi", "transfer", "bozuk para", "dolar", "zarf", "altin kesesi", "hediye paketi"],
    showcase: ["Acil Babet, İnce Çorap & Leke Çıkarıcı", "10 Dakikada Acil Terzi & Ütü", "Kiralık Smokin & Abiye", "Düğün Çıkışı Gece Çorbacısı"]
  },
  {
    id: "yeni-havalimani-yolu",
    tag: "HAVALİMANI SERVİS NOKTASI",
    rent: "75.000 ₺",
    prompt: "Havalimanı otobüslerinin kalktığı ana durak. Bavullu turistler, iş insanları ve yurt dışına çıkanlar bekliyor.",
    audienceHint: "Uluslararası yolcular · Döviz, valiz & son dakika eksikleri",
    cliche: ["kafe", "kahve", "bufe", "market", "doviz", "simit", "tost", "restoran", "taksi", "hediyelik", "lokum"],
    solid: ["bavul", "valiz", "canta", "eczane", "kargo", "otel", "apart", "arac kiralama", "rent a car", "otopark", "pastane", "baklava"],
    monopoly: ["esim", "sim kart", "internet", "priz donusturucu", "adaptor", "powerbank", "kablo", "valiz tarti", "bavul tartma", "strecleme", "emanet", "kilit", "seyahat boy", "kozmetik", "boyun yastigi", "vize", "sigorta", "seyahat sigortasi", "tercume", "vergi iade", "tax free", "kuru temizleme", "dus", "lounge", "masaj", "transfer", "vip arac", "pet transfer", "kafes"],
    showcase: ["Valiz Tartma, Kilit & Streçleme", "Adaptör, eSIM & Seyahat Boy Kozmetik", "7/24 Valiz Emanet & Kargo", "VIP Transfer & Hızlı Sigorta"]
  },
  {
    id: "avm-karsisi",
    tag: "BÜYÜK AVM KARŞISI",
    rent: "80.000 ₺",
    prompt: "Şehrin en işlek AVM'sinin tam karşısındaki cadde dükkanı. İçeride her büyük zincir marka zaten var.",
    audienceHint: "AVM'de olmayan veya pahalı olan pratik hizmetler",
    cliche: ["kafe", "kahve", "giyim", "butik", "burger", "doner", "market", "taki", "kozmetik", "ayakkabi", "telefon", "restoran"],
    solid: ["eczane", "kuafor", "berber", "terzi", "kuru temizleme", "otopark", "oto yikama", "cicekci", "petshop", "veteriner", "kargo", "noter"],
    monopoly: ["telefon tamir", "ekran degisim", "bilgisayar tamir", "saat tamir", "pil degisim", "anahtarci", "cilingir", "lostra", "canta tamir", "gozluk tamir", "esnaf lokantasi", "ev yemegi", "ucuz yemek", "sigara", "tekel", "ikinci el", "vintage", "toptan", "ucuzluk", "cocuk emanet", "oyun atolyesi", "kopek emanet", "pet kres", "doviz", "kuyumcu", "dis klinigi", "fizyoterapi", "masaj"],
    showcase: ["AVM'de Olmayan: 15 Dk Telefon & Saat Tamiri", "Ev Yemeği Esnaf Lokantası", "Anahtarcı & Lostra / Çanta Tamiri", "Pet Kreş (Alışverişte Köpek Emanet)"]
  },
  {
    id: "spor-salonu-yani",
    tag: "DEV SPOR SALONU YANI",
    rent: "42.000 ₺",
    prompt: "Günde 1.200 kişinin girdiği dev bir fitness & pilates merkezinin hemen yanındaki dükkan.",
    audienceHint: "Sağlıklı yaşam · Protein, bakım & spor ekipmanı",
    cliche: ["kafe", "kahve", "market", "bufe", "su", "salata", "spor giyim", "supplement", "protein"],
    solid: ["diyetisyen", "pilates", "yoga", "fizyoterapi", "masaj", "eczane", "manav", "kasap", "tavuk", "pilav", "kuafor", "berber", "kuru temizleme"],
    monopoly: ["protein bowl", "fit tatli", "sekersiz", "smoothie", "detoks", "matcha", "cold press", "meyve suyu", "spor masaji", "buz banyosu", "sauna", "recovery", "toparlanma", "kriyoterapi", "ortopedi", "tabanlik", "spor ayakkabi temizlik", "sneaker temizlik", "camasir", "havlu", "yedek tisort", "corap", "kilit", "matara", "shaker", "vucut analizi", "kan tahlili", "cilt bakimi", "solaryum", "lazer"],
    showcase: ["Spor Masajı & Buz Banyosu (Recovery)", "Sneaker Temizleme & Bakım", "Şekersiz Fit Tatlı & Protein Bowl", "Acil Havlu, Çorap & Dolap Kilidi"]
  },
  {
    id: "tarihi-carsi",
    tag: "TARİHİ TURİSTİK ÇARŞI",
    rent: "120.000 ₺",
    prompt: "Sultanahmet / Karaköy / Kemeraltı gibi günde binlerce yerli ve yabancı turistin geçtiği tarihi sokak.",
    audienceHint: "Deneyim, fotoğraf & otantik hediye arayan turistler",
    cliche: ["hediyelik", "magnet", "lokum", "baklava", "doner", "kebap", "kafe", "kahve", "hali", "kilim", "deri", "taki", "doviz", "restoran"],
    solid: ["seramik", "cini", "baharat", "aktar", "cay", "antika", "nargile", "dondurma", "kumpir", "gozleme", "taze meyve suyu", "nar suyu", "butik otel"],
    monopoly: ["valiz emanet", "emanet", "kargo", "yurt disi kargo", "tur rehberi", "sesli rehber", "esim", "sim kart", "wifi", "powerbank", "sarj", "workshop", "ebru", "seramik atolyesi", "mozaik lamba", "turk kahvesi atolyesi", "parfum yapim", "el yapimi sabun", "hamam", "kese", "peshtemal", "pestemal", "kostum fotograf", "polaroid", "vintage", "plak", "karikatur", "portre", "vegan turk", "glutensiz", "sokak lezzeti turu"],
    showcase: ["Mozaik Lamba & Ebru Workshop'u", "Valiz Emanet & Yurt Dışı Kargo", "Kendi Parfümünü Yap Atölyesi", "Yabancı Turist eSIM & Powerbank"]
  },
  {
    id: "belediye-tapu",
    tag: "BELEDİYE & TAPU MÜDÜRLÜĞÜ ÖNÜ",
    rent: "44.000 ₺",
    prompt: "İlçe belediyesi, nüfus ve tapu müdürlüğünün hemen karşısı. Hafta içi 08:30–17:00 arası evrak peşinde koşanlar dolu.",
    audienceHint: "Evrak, emlak alım-satım & bekleme süresi",
    cliche: ["fotokopi", "kirtasiye", "emlak", "emlakci", "kafe", "kahve", "cay", "bufe", "tost", "noter", "lokanta"],
    solid: ["sigorta", "dask", "vesikalik", "biyometrik", "fotografci", "tercume", "danismanlik", "harita", "mimar", "muhasebe", "kargo", "pastane", "simit"],
    monopoly: ["ekspertiz", "tapu takip", "belediye takip", "ruhsat", "iskan", "vergi danismani", "hukuk", "avukat", "arabulucu", "nakliye", "cilingir", "anahtarci", "kasa", "para sayma", "doviz", "altin", "kuyumcu", "cicek", "nikah sekeri", "nikah fotografi", "gelin cicegi", "evrak kurye", "sarj", "powerbank", "otopark", "vale"],
    showcase: ["Nikah Çiçeği & Anlık Nikah Fotoğrafçısı", "DASK, Ekspertiz & Tapu Takip Ofisi", "5 Dakikada Biyometrik & Yeminli Tercüme", "Evrak Kurye & Emanet Kasası"]
  },
  {
    id: "gece-hayati-sokak",
    tag: "BARLAR SOKAĞI ÇIKIŞI",
    rent: "90.000 ₺",
    prompt: "Kadıköy / Taksim / Alsancak barlar sokağının çıkışı. Gece 23:00–04:00 arası aşırı hareketli.",
    audienceHint: "Gece açlığı, ulaşım & eğlence çıkışı",
    cliche: ["bar", "pub", "tekel", "kokorec", "midye", "doner", "islak hamburger", "hamburger", "tost", "bufe", "kafe", "market", "cigkofte"],
    solid: ["corba", "corbaci", "tantuni", "pide", "lahmacun", "kofte", "pizza", "taksi", "cicekci", "gul", "borek", "simit", "waffle", "lokma"],
    monopoly: ["powerbank", "sarj", "telefon sarj", "sofor", "ayik sofor", "vale", "gece transfer", "babet", "terlik", "semsiye", "yagmurluk", "fotobooth", "ani kabini", "polaroid", "ramen", "noodle", "taco", "patates", "kumpir", "makarna", "gece kahve", "soda", "ayran", "elektrolit", "hangover", "mide", "nane", "sakiz", "parfum", "canta emanet", "vestiyer", "dovme", "piercing", "plak"],
    showcase: ["Ayık Şoför & Gece Transfer Noktası", "Gece 03:00 Powerbank & Babet Standı", "Anı Kabini (Fotobooth)", "Gece Ramen & Taco Penceresi"]
  },
  {
    id: "köy-otoyol-cikis",
    tag: "OTOYOL DİNLENME ÇIKIŞI",
    rent: "50.000 ₺",
    prompt: "Hafta sonları şehirden kaçanların geçtiği ana otoyol çıkışı. Arabalı aileler ve uzun yol şoförleri duruyor.",
    audienceHint: "Arabalı yolcular · Kamp, piknik & yol ihtiyaçları",
    cliche: ["benzin", "market", "bufe", "tost", "cay", "kahve", "restoran", "kofte", "kofteci", "lokanta", "tuvalet", "yoresel"],
    solid: ["firin", "ekmek", "gozleme", "kahvalti", "kasap", "mangal", "manav", "meyve", "fidan", "cicek", "oto yikama", "lastik", "tamir"],
    monopoly: ["kamp", "cadir", "kamp sandalyesi", "buz", "buzluk", "komur", "mangal paketi", "hazir et", "marine et", "piknik sepeti", "arac sarj", "elektrikli arac", "ev sarj", "aku", "cam suyu", "silecek", "cocuk koltugu", "oyuncak", "pet park", "kopek alani", "kedi kumu", "karavan", "karavan park", "bisiklet", "bal", "zeytinyagi", "peynir", "taze yumurta", "serpme", "termos"],
    showcase: ["Elektrikli Araç Hızlı Şarj + Kahvaltı", "Hazır Mangal, Buz & Kamp Sandalyesi", "Araç İçi Silecek, Cam Suyu & Lastik", "Pet Mola Parkı & Yol Atıştırmalığı"]
  },
  {
    id: "ilkokul-onu",
    tag: "İLKOKUL & ANAOKULU ÖNÜ",
    rent: "30.000 ₺",
    prompt: "Büyük bir ilkokul ve anaokulunun tam önü. Sabah 08:30 ve öğleden sonra 15:00'te yüzlerce veli bekliyor.",
    audienceHint: "Bekleyen anneler/veliler · Çocuk etkinlikleri",
    cliche: ["kirtasiye", "bufe", "tost", "simit", "pastane", "market", "bakkal", "kafe", "kahve", "oyuncak", "oyuncakci"],
    solid: ["firin", "borek", "kitapci", "cocuk giyim", "ayakkabi", "berber", "kuafor", "terzi", "eczane", "manav", "etut", "kurs"],
    monopoly: ["okul kiyafeti", "forma", "isim etiketi", "baski", "beslenme cantasi", "suluk", "matara", "saglikli atistirmalik", "meyve tabagi", "oyun atolyesi", "resim kursu", "satranc", "robotik", "kodlama", "ingilizce", "drama", "bale", "jimnastik", "dogum gunu", "parti", "balon", "kostum", "23 nisan", "ikinci el oyuncak", "kitap takas", "pedagog", "psikolog", "dil terapisti", "goz", "dis", "kuru temizleme", "ev yemegi", "manti", "servis"],
    showcase: ["Okul Forması & İsim Etiketi Baskı", "Robotik Kodlama & Satranç Atölyesi", "Sağlıklı Beslenme Çantası & Meyve Bar", "23 Nisan Kostüm & Parti Evi"]
  },
  {
    id: "teknokent-kampus",
    tag: "TEKNOKENT / YAZILIM VADİSİ",
    rent: "68.000 ₺",
    prompt: "2.500 yazılımcı ve mühendisin çalıştığı bir teknokentin orta meydanı. Çoğu kulaklıkla geziyor, kahve bağımlısı.",
    audienceHint: "Yazılımcılar · Hızlı yemek, teknoloji & konfor",
    cliche: ["kafe", "kahve", "kahveci", "burger", "doner", "tost", "bufe", "market", "salata", "lokanta"],
    solid: ["pilates", "spor", "kargo", "berber", "kuafor", "eczane", "terzi", "kuru temizleme", "sushi", "pizza", "pastane", "ev yemegi"],
    monopoly: ["nitelikli kahve", "kavurma", "matcha", "enerji", "cold brew", "ramen", "noodle", "bowl", "taco", "bilgisayar tamir", "mac tamir", "klavye", "mekanik klavye", "aksesuar", "kablo", "sarj", "3d yazici", "elektronik", "masaj", "boyun masaji", "fizyoterapi", "ergonomi", "sandalye", "uyku", "kapsul", "espor", "langirt", "bilardo", "kutu oyunu", "figur", "poster", "tisort", "baski", "podcast", "studyo", "pet", "kedi kafe", "diyetisyen", "psikolog"],
    showcase: ["Mekanik Klavye & Mac Acil Tamir", "15 Dk Boyun/Bel Masajı & Ergonomi", "Cold Brew, Matcha & Ramen Bar", "Podcast & Demo Çekim Stüdyosu"]
  },
  {
    id: "mahalle-pazari-yan",
    tag: "SEMT PAZARI GİRİŞİ",
    rent: "29.000 ₺",
    prompt: "Haftada 2 gün dev semt pazarı kurulan, diğer günler kalabalık mahalle caddesi. Pazar arabasıyla gezen çok.",
    audienceHint: "Ev hanımları, emekliler · Ekonomik & pratik",
    cliche: ["manav", "market", "bakkal", "firin", "simit", "cay", "bufe", "cigkofte", "doner", "tuhafiye", "corap", "giyim"],
    solid: ["kasap", "sarkuteri", "peynirci", "yufkaci", "aktar", "baharat", "kuruyemis", "terzi", "ayakkabi tamir", "nalbur", "zuccaciye", "kuafor", "berber", "eczane", "pastane", "lokanta"],
    monopoly: ["pazar arabasi", "tekerlek tamir", "file", "bez canta", "bicak bileme", "makas bileme", "duduklu tencere", "tencere tamir", "kucuk ev aleti", "utu tamir", "supurge tamir", "hali yikama", "yorgan", "yastik", "tursucu", "tursu", "zeytin", "ev yapimi", "manti", "sarma", "gozleme", "boza", "salgam", "fatura", "kargo", "emanet", "canta tasima", "ikinci el", "spot", "ortopedik terlik", "gozluk tamir"],
    showcase: ["Pazar Arabası & Küçük Ev Aleti Tamiri", "Bıçak Bileme & Düdüklü Tencere Servisi", "Ev Yapımı Mantı, Sarma & Turşucu", "Yorgan / Yastık Yenileme & Halı Yıkama"]
  },
  {
    id: "tren-metro-aktarma",
    tag: "METRO & METROBÜS AKTARMA",
    rent: "92.000 ₺",
    prompt: "Günde 150.000 kişinin aktarma yaptığı dev metro-metrobüs geçidi. Kimsenin 2 dakikadan fazla vakti yok.",
    audienceHint: "Koşturan İstanbullular · 30 saniyede al-git",
    cliche: ["simit", "bufe", "cay", "kahve", "kafe", "tost", "doner", "market", "su", "pastane", "borek", "cigkofte"],
    solid: ["sandvic", "pogaca", "cicek", "cicekci", "eczane", "taki", "aksesuar", "telefon kilif", "kitap", "kargo", "doviz", "kuru temizleme"],
    monopoly: ["semsiye", "yagmurluk", "corap", "kulaklik", "sarj", "powerbank", "kablo", "kargo dolabi", "emanet", "lostra", "ayakkabi boya", "anahtarci", "gozluk temizlik", "parfum", "mendil", "atki", "bere", "eldiven", "taze meyve", "bardakta meyve", "smoothie", "granola", "kruvasan", "onigiri", "wrap", "salep", "buzlu cay", "limonata", "hizli terzi", "dugme", "fermuar", "vesikalik", "kart kabı"],
    showcase: ["30 Saniyede Fermuar / Düğme & Lostra", "Kulaklık, Şarj & Acil Şemsiye Standı", "Bardakta Taze Meyve & Granola", "Otomatik Kargo & Emanet Dolabı"]
  }
];

// General valid Turkish business roots so creative answers outside lists still get fair credit!
const GENERAL_BUSINESS_ROOTS = [
  "dukkan", "magaza", "atolye", "studyo", "merkez", "ofis", "klinik", "salon", "evi",
  "tamir", "bakim", "kiralama", "servis", "danisman", "kurs", "egitim", "yikama",
  "temizleme", "baski", "tasarim", "satis", "uretim", "paket", "kurye", "depo",
  "otel", "pansiyon", "apart", "lokanta", "restoran", "firin", "pastane", "kasap",
  "manav", "eczane", "optik", "terzi", "berber", "kuafor", "nalbur", "cilingir",
  "kargo", "noter", "sigorta", "avukat", "muhasebe", "psikolog", "diyetisyen",
  "veteriner", "pet", "spor", "pilates", "yoga", "masaj", "kres", "anaokulu",
  "kutuphane", "kitap", "plak", "antika", "spot", "vintage", "galeri", "bar",
  "corba", "manti", "borek", "pide", "kebap", "kofte", "balik", "sushi", "pizza",
  "burger", "taco", "ramen", "noodle", "dondurma", "waffle", "tatli", "cikolata",
  "cicek", "taki", "saat", "gozluk", "ayakkabi", "canta", "giyim", "butik",
  "telefon", "bilgisayar", "elektronik", "bisiklet", "scooter", "arac", "oto",
  "taksi", "otopark", "vale", "emanet", "camasir", "utu", "hali", "perde", "mobilya"
];

function isGibberishTR(norm) {
  if (norm.length < 3) return true;
  if (/^\d+$/.test(norm)) return true;
  if (!/[aeiou]/.test(norm)) return true;
  if (/(.)\1{3,}/.test(norm)) return true;
  if (/[bcdfghjklmnpqrstvwxyz]{5,}/.test(norm)) return true;
  const mash = ["asdf", "qwer", "zxcv", "hjkl", "sdfg", "dfgh", "fghj", "test", "deneme", "aaaa", "sdfs"];
  if (mash.some((m) => norm.includes(m))) return true;
  return false;
}

const SHOP_SUFFIX_RE = /(ci|cu|lik|hane|evi|salonu|atolye|merkez|dukkan|magaza|ofis|kafe|bar|market|tamir|servis|kiralama|bakim)$/;

function evaluateBusinessIdea(rawInput, loc) {
  const norm = normalizeTR(rawInput);
  if (isGibberishTR(norm)) {
    return { accepted: false, reason: "Anlamlı bir dükkan veya iş fikri yaz (ör. çamaşırhane, oto anahtarcı)!" };
  }

  let hash = 0;
  for (let i = 0; i < norm.length; i++) hash = (hash * 31 + norm.charCodeAt(i)) % 1000;

  const matchesList = (list) => list.some((kw) => norm.includes(kw) || (kw.length >= 5 && norm.split(" ").some((w) => w.length >= 4 && kw.includes(w))));

  // 1. TEZGÂH KRALI (Monopoly / Genius niche)
  if (matchesList(loc.monopoly)) {
    const profit = 200000 + Math.floor((hash % 5) * 12500);
    return {
      accepted: true,
      tier: "tekel",
      profit,
      emoji: "🟩",
      badge: "👑 TEZGÂHI KURDUN!",
      comment: `Kimsenin aklına gelmeyen tam nokta atışı bir boşluk yakaladın! "${rawInput.trim()}" önünde kuyruk uzuyor.`
    };
  }

  // 2. SOLID (Smart, steady profit)
  if (matchesList(loc.solid)) {
    const profit = 110000 + Math.floor((hash % 5) * 10000);
    return {
      accepted: true,
      tier: "solid",
      profit,
      emoji: "🟧",
      badge: "📈 SAĞLAM CİRO",
      comment: `Akıllı seçim! "${rawInput.trim()}" bu lokasyonda kirayı rahat çıkarıp güzel kâr bırakıyor.`
    };
  }

  // 3. CLICHE (Everyone opens this -> competition kills margin!)
  if (matchesList(loc.cliche)) {
    const profit = 15000 + Math.floor((hash % 4) * 5000);
    return {
      accepted: true,
      tier: "cliche",
      profit,
      emoji: "⬜",
      badge: "🐑 REKABETTEN EZİLDİN",
      comment: `Eyvah! Yan sokakta zaten 11 tane "${rawInput.trim()}" var. Müşteri bölündü, anca kirayı kurtardın!`
    };
  }

  // 4. General Valid Business Root or Turkish Shop Suffix (-ci, -hane, -evi, etc.)
  const words = norm.split(" ");
  const hasShopFeel = GENERAL_BUSINESS_ROOTS.some((r) => norm.includes(r)) || words.some((w) => w.length >= 5 && SHOP_SUFFIX_RE.test(w));
  if (hasShopFeel) {
    const profit = 90000 + Math.floor((hash % 5) * 11000);
    return {
      accepted: true,
      tier: "mid",
      profit,
      emoji: "🟨",
      badge: "💡 ÖZGÜN FİKİR",
      comment: `Farklı bir bakış! "${rawInput.trim()}" bu caddede kendi özel müşterisini çekmeyi başardı.`
    };
  }

  // 5. Accept any real Turkish phrase as a creative wildcard (ZERO unfair rejections!)
  const profit = 65000 + Math.floor((hash % 5) * 9000);
  return {
    accepted: true,
    tier: "mid",
    profit,
    emoji: "🟨",
    badge: "🎲 RİSKLİ DENEME",
    comment: `Cesur ve sıradışı hamle! "${rawInput.trim()}" meraktan müşteri çekti, fena olmayan bir ciro yaptı.`
  };
}

function getDailyInfo() {
  const now = new Date();
  const epoch = new Date(2026, 0, 1);
  const localMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayIndex = Math.max(1, Math.floor((localMidnight - epoch) / 86400000) + 1);
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return { dayIndex, dateKey };
}

function seededShuffle(arr, seed) {
  const a = arr.slice();
  let s = seed >>> 0;
  function rand() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  }
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getDailyLocations() {
  const { dayIndex } = getDailyInfo();
  return seededShuffle(LOCATIONS_POOL, dayIndex * 6131 + 17).slice(0, 5);
}

function getRandomLocations(excludeIds = []) {
  const fresh = LOCATIONS_POOL.filter((l) => !excludeIds.includes(l.id));
  const src = fresh.length >= 5 ? fresh : LOCATIONS_POOL;
  const copy = src.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 5);
}
