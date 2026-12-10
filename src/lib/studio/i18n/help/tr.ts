import type { HelpMessages } from "./en";

const helpTr: HelpMessages = {
  meta: "Yardım",
  kicker: "OLIVED Studio · Yardım",
  title: "Etiketinizi nasıl tasarlarsınız",
  intro: "İlk fikirden baskıya onaylanmış etikete: Studio’daki her şey, adım adım. Takıldınız mı? [OLIVED ekibine sorun](#contact).",
  tocLabel: "Bu sayfada",
  toc: {
    quickStart: "Hızlı başlangıç",
    products: "ORZETA, Oussoul veya özel marka",
    steps: "Beş adım",
    editor: "Etiket editörünü kullanma",
    logos: "Logolar ve görseller",
    barcode: "Barkodlar",
    after: "Gönderdikten sonra",
    account: "Hesabınız",
    faq: "Sorular",
    contact: "OLIVED ekibine sorun",
  },
  quickTitle: "Hızlı başlangıç",
  quick: [
    { title: "Ürünü seçin", text: "ORZETA, Oussoul veya kendi özel markanız, şişe ve pazar." },
    { title: "Bilgileri doldurun", text: "Marka, ürün adı, menşe, miktar, ithalatçı, tarihler ve barkod." },
    { title: "Ön yüzü tasarlayın", text: "Logo, marka ve ürün adı: alıcıya bakan yüz." },
    { title: "Yan yüzleri tasarlayın", text: "Solda içindekiler, ithalatçı ve barkod; sağda besin değerleri." },
    { title: "3D kontrol edin ve gönderin", text: "Şişeyi çevirin, listeyi tamamlayın, sonra OLIVED’e gönderin." },
    { title: "İnceleme ve onay", text: "OLIVED baskı için onaylar veya değişiklik ister; e-postayla da bildirilir." },
  ],
  startNew: "Yeni tasarım başlat",
  products: {
    eyebrow: "Başlamadan önce",
    title: "ORZETA, Oussoul veya kendi özel markanız",
    lead: "Yeni bir tasarımdaki ilk seçim. Etiketin neyle başlayacağını ve neleri değiştirebileceğinizi belirler.",
    items: [
      {
        name: "Özel marka",
        sub: "Sizin markanız, sizin tasarımınız",
        points: [
          "OLIVED zeytinyağı, **kendi markanızla**: adınız, logonuz, renkleriniz.",
          "Pazarın şablonundan başlayın ve her şeyi değiştirin: metin, yazı tipleri, renkler, bloklar, görseller.",
          "Logonuzu **Logolar ve görseller** bölümüne yükleyin ve ön yüze yerleştirin.",
          "Barkod **sizindir**: kendi ülkenizin GS1 ofisinden alınır (bkz. [Barkodlar](#barcode)).",
          "Pazar için şirketinizi tam adresiyle ithalatçı olarak yazın.",
        ],
      },
      {
        name: "ORZETA",
        sub: "Sun, Grove ve Organic",
        points: [
          "OLIVED’in kendi markası. Seriyi seçin: **Sun** (turuncu), **Grove** (yeşil) veya **Organic** (krem).",
          "Etiket gerçek ORZETA tasarımı ve renkleriyle, logosu yerinde olarak başlar.",
          "Pazarınızın istediklerini siz eklersiniz: dillerindeki metinler, ithalatçı, tarihler ve parti.",
          "Barkod **OLIVED**’den gelir (GS1 Tunus, 619 ile başlar): numarayı ekipten isteyin.",
        ],
      },
      {
        name: "Oussoul / أصول",
        sub: "Siyah ve altın koleksiyonu",
        points: [
          "OLIVED’in köklü markası, siyah ve altın renklerinde, işareti etikette hazır.",
          "Marka görünümünü koruyun; pazar metinlerini, ithalatçıyı, tarihleri ve partiyi tamamlayın.",
          "Barkod yine **OLIVED**’den gelir (GS1 Tunus, 619).",
        ],
      },
    ],
  },
  steps: {
    eyebrow: "Adım adım",
    title: "Bir tasarımın beş adımı",
    lead: "Tasarımın üstündeki adım çubuğu nerede olduğunuzu gösterir. Başka bir adıma geçtiğinizde çalışmanız kaydedilir ve istediğiniz zaman geri dönebilirsiniz.",
    product: {
      title: "1 · Ürün: ne tasarlayacağınızı seçin",
      points: [
        "**Yeni tasarım**’a tıklayın (sayfanın üstünde).",
        "**ORZETA**, **Oussoul** veya **Özel marka**’yı, ardından ürünü ve şişeyi seçin (örneğin Marasca cam, 250 ml).",
        "**Pazarı** seçin: şişenin satıldığı ülke. Studio böylece dillerini ve etiketleme kurallarını bilir.",
        "Tasarıma tanıyacağınız bir ad verin; nerede (şehir veya bölge) ve nasıl (mağazalar, çevrimiçi…) satıldığını belirtin.",
      ],
    },
    details: {
      title: "2 · Bilgiler: yasanın istediği metin",
      points: [
        "Her alan ne için olduğunu gösterir. Ne yazacağınızı görmek için alanın yanındaki **?** işaretine tıklayın; **Bu metni kullan**, pazarın şablon metnini yerleştirir.",
        "`[XXXXX]` veya `[GG/AA/YYYY]` gibi köşeli parantez içindeki metin bir yer tutucudur. Gerçek değeri alanın altındaki sarı **Doldur** kutusuna yazın ve **Yerleştir**’e tıklayın.",
        "Yeşil **✓ … için uygun** ifadesi alanın doğru olduğunu gösterir; kırmızı metin eksik olanı söyler.",
      ],
    },
    front: {
      title: "3 · Ön yüz: alıcının gördüğü yüz",
      points: [
        "Ön yüzde marka veya logo, pazarın dillerinde ürün adı, menşe ve net miktar bulunur.",
        "Taşımak, boyutlandırmak veya biçimini değiştirmek için etiketteki bir bloğa tıklayın. Ayarları yan paneldeki **Blok** sekmesinde açılır.",
        "Arka plan rengini **Renkler ve şekiller** sekmesinde değiştirin.",
      ],
    },
    sides: {
      title: "4 · Sol ve sağ yüzler: bilgi ve besin değerleri",
      points: [
        "**Sol yüz:** içindekiler, saklama, üretici, ithalatçı, tavsiye edilen tüketim tarihi, parti ve barkod.",
        "**Sağ yüz:** kategori beyanı ve besin değerleri tablosu.",
        "Metin, logo veya şekil eklemeden önce araç çubuğundaki **Şuraya ekle** altından yüzü seçin.",
        "Bir bloğu diğer yüze taşımak için Blok sekmesindeki **Taşı: sol / sağ yüz** seçeneğini kullanın.",
      ],
    },
    review: {
      title: "5 · 3D kontrol ve gönderim",
      points: [
        "Her yüzü rafta duracağı gibi görmek için şişeyi çevirin.",
        "**Kontrol listesi** pazarın hâlâ neye ihtiyaç duyduğunu gösterir. Alana gitmek için bir maddeye tıklayın; **Etikete ekle** sildiğiniz bir bloğu geri koyar, boyut düzeltmesi küçük metni yeterince büyütür.",
        "İsteğe bağlı: **satış kutusunu** ve **sevkiyat kolisini** tasarlayın, etiketin şişedeki yüksekliğini ayarlayın.",
        "Liste tamamlandığında **İncelemeye gönder**’e tıklayın. OLIVED ekibi hemen bilgilendirilir.",
      ],
    },
  },
  editor: {
    eyebrow: "Araçlar",
    title: "Etiket editörünü kullanma",
    topics: [
      {
        title: "Etiketin üstündeki araç çubuğu",
        points: [
          "**Şuraya ekle:** bir sonraki bloğun gideceği yüz.",
          "**+ Metin** kendi metninizi ekler; **+ Alan** formdaki alanlardan birini basan bir blok ekler (alan değişince o da değişir).",
          "**+ Logo / görsel** logo ve görsel kitaplığınızı açar.",
          "**Dikdörtgen**, **Elips** ve **Çizgi** şekil ekler: çerçeveler, bantlar, ayırıcılar.",
          "**Geri al / Yinele**, yakınlaştırma **− / +** ve katlama yerleriyle güvenli kenar boşluklarını göstermek için **Kılavuzlar**.",
          "Tıkladığınız yerde aynı işlemler için etikete sağ tıklayın.",
        ],
      },
      {
        title: "Yan panel: Blok, Metin, Renkler ve Katmanlar",
        points: [
          "**Metin:** bu adımın form alanları.",
          "**Renkler ve şekiller:** her yüzün arka planı ve “Ön yüz rengini tüm yüzlerde kullan”.",
          "**Katmanlar:** yüzdeki tüm bloklar. Düzenlemek için birine tıklayın; ● gizler, 🔓 hareket etmemesi için kilitler.",
          "**Blok:** bir bloğa tıkladığınızda açılır: metin, yazı tipi, boyut, kalınlık, renkler, konum, döndürme, hizalama, sıra, kilit, çoğalt ve sil.",
        ],
      },
      {
        title: "Blokları hassas taşıma",
        points: [
          "Taşımak için sürükleyin; boyutlandırmak veya döndürmek için tutamaçları sürükleyin. Bloklar kılavuzlara ve birbirlerine hizalanır.",
          "Ok tuşları seçili bloğu 0,5 mm, [[Shift]] ile 5 mm taşır. Hizalamayı durdurmak için [[Alt]] tuşunu basılı tutun.",
          "[[Ctrl]] + [[D]] seçili bloğu çoğaltır.",
          "Zorunlu metni güvenli kenar boşluklarının içinde ve katlama yerlerinden uzak tutun: liste sizi uyarır.",
        ],
      },
    ],
  },
  logos: {
    eyebrow: "Markanız",
    title: "Logolar ve görseller",
    points: [
      "**+ Logo / görsel**’e tıklayın, ardından dosyanızı yükleyin. Tüm tasarımlarınız için şirketinizin kitaplığında saklanır.",
      "**PNG, JPEG, WebP veya SVG** kullanın, en fazla 5 MB. Baskı için şeffaf arka planlı büyük bir PNG veya sade bir SVG en iyisidir.",
      "Komut dosyası veya başka dosyalara bağlantı içeren bir SVG reddedilir: sade SVG olarak yeniden dışa aktarın.",
      "Bir tasarımın logosunu değiştirmek için etikette ona tıklayın, ardından Blok sekmesinde **Görseli değiştir…** seçeneğine tıklayın.",
      "Dosyalarınızı yalnızca şirketiniz ve OLIVED ekibi görebilir.",
    ],
  },
  barcode: {
    eyebrow: "GTIN",
    title: "Barkodlar",
    points: [
      "Barkod alanına tam numarayı yazın: Studio barkodu etikete çizer.",
      "Çoğu pazar **EAN-13** (13 hane) okur; ABD ve Kanada ayrıca **UPC-A** (12 hane) kullanır. Alan, pazarınızın hangisini beklediğini söyler.",
      "**Özel marka:** numara marka sahibine aittir. Şirket öneki almak için kendi ülkenizin GS1 ofisine üye olun.",
      "**ORZETA ve Oussoul:** numara OLIVED’in GS1 Tunus üyeliğinden gelir (619 ile başlar). Ekipten isteyin.",
      "Ürün ve şişe boyutu başına bir numara. Son hane kontrol hanesidir: Studio kontrol eder ve eksikse eklemeyi önerir.",
      "Barkod alanındaki **Doğru barkod nasıl alınır** bölümünde pazarınız için adım adım bir kılavuz vardır.",
    ],
  },
  after: {
    eyebrow: "İnceleme",
    title: "Tasarımı gönderdikten sonra",
    points: [
      "OLIVED ekibi tasarımınızı etiketin bir görseliyle birlikte alır ve kontrol eder.",
      "Tasarım **baskı için onaylanır** veya ekip bir yorumla **değişiklik ister**.",
      "Studio’da (üstteki zil) ve **e-postayla** bilgilendirilirsiniz.",
      "Değişiklik mi istendi? Tasarımı açın, değişiklikleri yapın ve yeniden gönderin.",
      "Bir tasarımla ilgili sorular: son adımdaki (3D kontrol ve gönderim) **mesajlarına** yazın. Ekip orada yanıt verir ve size e-posta gelir.",
    ],
    note: "Studio, pazarınız için bildiği etiketleme kurallarını kontrol eder. Baskıdan önce varış ülkesinin resmî onayı yine de gereklidir.",
  },
  account: {
    eyebrow: "Ayarlar",
    title: "Hesabınız",
    points: [
      "[Hesabınız](/studio/account) sayfasını açın (sayfanın üstündeki adınız).",
      "Bir **profil fotoğrafı** veya logonuzu ekleyin: logo için “Tamamını göster”, fotoğraf için “Çerçeveyi doldur” seçin.",
      "E-postanızı yazmadan giriş yapmak için bir **kullanıcı adı** seçin.",
      "Şirketinizin yöneticisi **şirket bilgilerini** güncel tutar: ticari unvan, vergi numarası, adres, telefon ve web sitesi.",
      "Şifrenizi orada değiştirin; unuttunuz mu? Giriş sayfasında “Şifrenizi mi unuttunuz?” seçeneğini kullanın.",
      "Studio’nun dilini her sayfanın üstündeki **dil düğmesiyle** değiştirin. Seçiminiz hatırlanır.",
    ],
  },
  faq: {
    eyebrow: "SSS",
    title: "Sık sorulan sorular",
    items: [
      { q: "Gönderdikten sonra bir tasarımı değiştirebilir miyim?", a: "İnceleme sırasında kilitlidir. Ekip değişiklik isterse yeniden açılır; mesajlarına yazarak da isteyebilirsiniz." },
      { q: "Çalışmam kaydediliyor mu?", a: "Evet: başka bir adıma geçtiğinizde veya Kaydet’e tıkladığınızda kaydedilir. Tasarımlarınız [Tasarımlarım](/studio/designs) altındadır." },
      { q: "Liste bir metnin çok küçük olduğunu söylüyor. Ne yapmalıyım?", a: "Maddeye tıklayın: Studio onu yeterince büyütmeyi önerir. Her pazarın en küçük harf yüksekliği vardır." },
      { q: "Etikette hangi diller gerekli?", a: "Pazarın dilleri kurallarıyla belirlenir; Bilgiler adımı bunları gösterir ve şablon metni zaten bu dillerdedir. Studio’nun dili etiketi değiştirmez." },
      { q: "Tasarımlarımı kim görür?", a: "Şirketinizdeki kişiler ve OLIVED ekibi. Başka hiçbir şirket göremez." },
    ],
  },
  contact: {
    eyebrow: "İletişim",
    title: "OLIVED ekibine sorun",
    lead: "Bir soru, bir sorun, anlaşılmayan bir şey mi var? Buradan gönderin: **contact@olived.tn** adresine gider ve yanıt e-postanıza gelir.",
  },
};

export default helpTr;
