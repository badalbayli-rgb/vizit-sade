# Vizit Sade

Güncel sürüm: **V1.19.13**

V1.19.13: `MRG, Kolanjiyografi, kontrastsız` dahil MR/MRG/MRI kolanjiografi, kolanjiyografi ve kolanjografi adları Görüntüleme bölümüne dahil edilir. Raporları ilk 12 kayıt dışında olsa da alınır; Word ve HTML çıktısında gösterilir. Diğer görüntülemelerdeki kalın yazı kuralı ve 45 gün sınırı korunur.

V1.19.12: Sağ üstte Replasman yanında **Order** menüsü eklendi. Hastalar mevcut klinik sırasıyla, aktif ilaç orderlarının tamamı ve doz/kullanım bilgileriyle listelenir; **Enox ve Oksapar kırmızı** gösterilir. Menü mevcut tarama verisini kullanır ve yeni tarama veya order işlemi başlatmaz. `Kolanjiografide;` başlığı bulunan raporlarda normal yazılmış bulgular da korunur; görüntüleme çıktısında başlıktan sonraki bölüm gösterilir. Diğer görüntülemelerin yalnız kalın metin alma davranışı korunur. Önceden yalnız başlıkları alınmış biliyer raporlar sonraki veri toplamada yeniden okunur.

V1.19.12: Kültür sonuç metni ve üreyen mikroorganizma bilgisi korunur. Takip'te `Kan kültürü: E. coli üredi`, `Apse kültürü: … üredi` gibi gösterilir. Aynı günkü tekrar kayıtlar birleştirilir; birden fazla mikroorganizma korunur, pozitif sonuç ön sonucu günceller. Üreme yok/bekleyen sonuçlar pozitif olarak işaretlenmez. Yalnız FONET'in döndürdüğü sonuç/organizma bilgisi kullanılır; veri gelmiyorsa kültür adıyla gösterim devam eder.

V1.19.11: Word/Google Docs ve HTML vizit çıktılarındaki ayrı Tanı ve Plan satırları kaldırıldı. Operasyon, klinik izlem ve diğer bölümler korunur.

V1.19.10: INR, İNR ve PT (INR) gibi laboratuvar adları tanınır. Hasta kartında ve Word/HTML laboratuvar tablosunda INR ayrı satır olarak gösterilir; mevcut tarihli sonuçlar ve son 45 gün sınırı korunur. Sonuç yoksa boş değer göstergesi kullanılır.

V1.19.9: BATIN BÜLTENİ başlığı yalnız ilk sayfada 38 punto, sonraki sayfaların üstbilgisinde 13 puntodur.

V1.19.8: Başlık **BATIN BÜLTENİ** olarak değiştirildi. Yalnız üstbilgiye serif gazete yazısı, ince üst çizgi, çift alt çizgi ve tarihli sayı satırı uygulandı. İlk sayfa büyük, sonraki sayfalar küçük üstbilgi kullanır. Hasta tabloları, satır aralıkları ve klinik sırası değişmedi.

V1.19.7: Kağıtta Vizit Sade başlığı yerine ilk sayfada büyük **Servisin Sesi**, sonraki sayfalarda küçük Servisin Sesi üstbilgisi kullanılır. Altında `Sayı: GG.AA.YYYY` bulunur; tarih çıktı anında Europe/Istanbul saat diliminden hesaplanır. Ön kağıt ortadan ikiye bölünür; hasta/oda ve boş Yapılacaklar tablosu önce sol yarıdan aşağı, ardından sağ yarıdan devam eder. Satırlar genişletilmiştir. Mevcut klinik sırası korunur.

V1.19.6: Ön kağıt sayfa genişliğinde tek bir iki sütunlu tablodur. Hasta başına bir satır vardır: solda adı-soyadı ve oda no, sağda tamamen boş Yapılacaklar hücresi. Rejim/Konslar/Order/Görüntüleme alt başlıkları ve üçer boş satır kaldırılmıştır. Klinik sırası GC1 → Gastro/Onko → GC2 → GC3 → Acil GC olarak korunur. Sayfa dolduğunda tablo başlığı tekrarlanarak devam eder.

V1.19.5: Word/Google Docs çıktılarının başına iki sütunlu, çizgili tablo biçiminde ön kağıt eklenir. Tabloda hasta adı-soyadı ve oda solda, Yapılacaklar alanı sağdadır; tablo başlığı devam eden sütunlarda tekrarlanır. Rejim, Konslar, Order ve Görüntüleme başlıklarının her birinin altında üç boş satır bulunur. Hasta sayısına sabit sınır uygulanmaz; sayfaya sığan kadar hasta, sol sütundan sağa doğru yerleşir. Ön kağıt bittiğinde ayrıntılı vizit yeni sayfada başlar. Klinik sırası korunur; ön kağıttaki yazı alanları boş bırakılır.

V1.19.4: Gastrointestinal Kanama Çalışması (Tc-99m RBC) / gastrointestinal kanama sintigrafisi Görüntüleme'ye dahildir. Rapor BULGULAR başlığından itibaren, YORUM bölümü de korunarak gösterilir; önceki endikasyon/teknik açıklamalar alınmaz. BULGULAR yoksa YORUM, iki başlık da yoksa mevcut tam rapor gösterilir. Tetkik Takip'te tarih/ad ile ayrıca listelenir.

V1.19.3: Son 45 gündeki radyoloji işlemleri, son servis naklinden önce olsa da Takip'te tarih/ad olarak ayrı ayrı listelenir; ERCP bileşenleri tek satırda birleştirilmez. Perkütan bilier/biliyer drenaj görüntüleme raporlarına dahildir. Biliyer drenaj/kolanjiografi/ERCP raporunda `Kolanjiografide;` başlığı varsa yalnız başlıktan sonraki metin gösterilir; sonraki bulgular, drenaj işlemi ve öneriler korunur. Başlık yoksa mevcut rapor kuralı uygulanır.

V1.19.2: Panel ve vizit çıktılarında klinikler Genel Cerrahi 1 → Gastroenterolojik ve Onkolojik Cerrahi → Genel Cerrahi 2 → Genel Cerrahi 3 → Acil Genel Cerrahi Servisi sırasındadır. Diğer klinikler bunların ardından gelir. Tek taramadan sonra durma düzeltmesi korunur.

V1.19.1: Açılışta yalnız bir tarama yapılır; başarısız bölümler bir kez tekrar denenir ve tarama durur. Otomatik izleme varsayılan olarak kapalıdır; Araçlar menüsünden isteğe bağlı açılıp kapatılır. Tarama sürerken Yenile'ye tekrar basmak yeni bir tam tarama kuyruğa almaz. Tamamlanan taramadaki eksikler nedeniyle Word/Google Docs indirme veya Replasman sekmesine geçiş bütün hastaları yeniden taramaz. Yeni tarama için Yenile kullanılabilir. V1.19'daki görünüm ve son 45 gün sınırı korunur; ayrı Anestezi bölümü yoktur.

V1.19: Laboratuvar taraması son 45 günle sınırlıdır. Kabul listesi en yeniden eskiye taranır; 45 gün sınırına ulaşılınca sonraki sayfalar ve eski tüpler sorgulanmaz. Marker bulunmazsa sınırsız geçmiş sorgusu yapılmaz. Son 45 günde sonucu olmayan tümör markerleri `—` olarak gösterilir; önceki taramadan kalmış eski sonuçlar temizlenir.

V1.18: İzotonik NaCl ürünleri hacimleri korunarak `İZOTONİK 500` / `İZOTONİK 100` olarak gösterilir. Laboratuvar kabul geçmişindeki ilk 20/40 kayıt kesintisi kaldırılmıştır; bütün kabul sayfaları taranır. Yakın tarihli AFP/CEA bulunması, diğer CA sonuçları için ek sorguyu durdurmaz. Geçmiş/tüp/sonuç sorgusu başarısızsa eksik tarama sessizce boş sonuç sayılmaz; Lab hatası bildirilir.

V1.17: Dengeli elektrolit ürünleri `DENGELİ 1000` / `DENGELİ 500`, metronidazol ürünleri `METRONİDAZOL`, Oksapar ise `OKSAPAR 4000` / `OKSAPAR 6000` olarak gösterilir. Metronidazol infüzyonunun adındaki TORBA sözcüğü nedeniyle vizit ilaç listesinden elenmesi düzeltildi; ilaç aktarım doğrulaması değişmedi. FONET’in `CA-125`, `CA-15-3`, `CA-19-9` adları da tümör markerleri olarak tanınır.

V1.16: Konsültasyonlarda `Öneriler:`, `Önerilr:` veya benzeri öneri başlığı varsa sonrası; başlık yoksa ilk `**` işaretinden sonrası gösterilir. İşaret yoksa tam not korunur, ham konsültasyon verisi değiştirilmez. En fazla 10 konsültasyon gösterme kuralı devam eder. Kan tablosunun altında ve hasta kartlarında CA19-9, CA15-3, CA125 ve CEA daima listelenir; mevcut sonucun tarihi belirtilir, sonuç yoksa `—` yazılır.

Çok sorgulu bölümlere uygulanan toplam 15 saniyelik zaman aşımı kaldırılmıştır. Her okuma sorgusu 20 saniyede iptal edilir; bağlantı/zaman aşımı ve geçici HTTP sunucu hatalarında bir kez tekrar denenir. Devam eden tarama ile kalıcı eksik bölüm uyarısı ayrılır; eksik bölüm adları ve üzerine gelindiğinde oda/bölüm/hata nedeni gösterilir. Başka bölüm yeniden denenirken çözülmemiş bölüm hataları silinmez. İzlemesi durdurulan hastalar tarama paydasında ayrıca belirtilir.

V1.15: Hasta ayrıntıları, vizit metni, Takip ve Word/Google Docs çıktılarında en güncel en fazla 10 konsültasyon gösterilir. Önce yatış ve tarih filtreleri uygulanır, ardından en güncel 10 kayıt seçilir; nakil öncesi konsültasyonları koruyan düzeltme devam eder.

V1.14: İlk yatış için canlı FONET Hasta Geçmişi ekranında doğrulanan `/Hasta/HastaGecmis/getSevkList` sorgusu kullanılır. Son servis naklinden önceki konsültasyonlar aynı kesintisiz yatış içinde korunur; farklı hasta gelişlerinin konsültasyonları birleştirilir ve 50 kayıt sınırı uygulanmaz. İlk yatış doğrulanamazsa uyarı gösterilir ve konsültasyonlar son nakil tarihiyle elenmez; son bir takvim ayı sınırı korunur.

Fonet Canlı Vizit'in çalışan hasta toplama ve ayrıntı çekme altyapısını temel alan; yoğun servis vizitine uygun kompakt klinik panel ve toplu Word/Google Docs çıktısı sunan bağımsız tarayıcı betiği.

## Güvenli kullanım

- Mevcut GitHub dosyasını ve çalışan `window.__FONET_SERVICE_PANEL__` durumunu değiştirmez.
- Kendi `window.__VIZIT_SADE__` ad alanını kullanır.
- Tema, bildirim, kart ve sıralama ayarlarını `vizitSade*` anahtarlarında tutar; Acil OtoExport ayarlarına dokunmaz.
- Hasta verisini başka bir sunucuya göndermez; yalnızca açık Fonet oturumundaki istekleri kullanır.
- Gerçek hasta verisi içeren çıktıların yalnızca kurumun yetkili ortamında saklanması gerekir.

## Kullanım

1. `index.html` sayfasındaki **Vizit Sade** düğmesini yer imleri çubuğuna sürükleyin.
2. Bookmarklet'i Fonet servis hasta listesi açıkken çalıştırın.
3. Panel hastaları toplar ve ayrıntıları arka planda tarar.
4. **Araçlar** menüsünden Word, Google Docs, eski DOCX yükleme ve klinik sırası seçeneklerine erişin.

Bookmarklet yalnızca yükleyicidir ve her tıklamada `main` dalındaki güncel `vizit-sade.js`
dosyasını GitHub API üzerinden önbelleksiz indirir. Yeni sürümlerde yeniden bookmark
oluşturmak gerekmez; FONET sekmesinde mevcut bookmark'a yeniden tıklamak yeterlidir.

Google Docs seçeneği biçimi koruyan DOCX dosyasını indirir ve Google Drive'ı açar.

## Klinik panel

- Kompakt üst bar ve tek satırlık servis özeti
- Hasta, oda, tanı, doktor ve klinik için Türkçe karakter duyarlı arama
- Kritik, yeni order, bekleyen konsültasyon, kritik laboratuvar ve postop filtreleri
- FONET, kritik, oda ve isim sıralaması
- Ekran genişliğine göre 4–5 sütunlu hasta kartları
- Klinik anlamlı kırmızı/turuncu/yeşil/mavi/gri durum etiketleri
- Sağdan açılan geniş hasta detay çekmecesi ve açılır klinik bölümler
- Açık/koyu tema, bildirim sesi ve kritik alarm ayarları
- Değişmeyen kartları yeniden oluşturmayan parçalı DOM güncellemesi

## Belge biçimi

- A4, Word/LibreOffice için zorunlu iki sütunlu tablo yerleşimi
- Tahoma
- Belge başlığı: 17 pt
- Hasta başlığı: 15 pt
- Görüntüleme/ana metin: 9 pt
- Order satırı: ilaç adı ve başlangıç tarihi
- Klinik İzlem: Order üstünde kalın başlık altında yatış sonrası en son klinik izlem kaydı
- Gözlem: en güncel hemşire devir notu
- Tarihli görüntüleme ve konsültasyon bölümleri
- Exportta konsültasyonlar son bir takvim ayıyla ve doğrulanmış ilk yatış tarih-saatinden sonrasıyla sınırlandırılır. İlk yatış çözümlenememişse servis nakli filtre sınırı yapılmaz.
- Görüntülemeler son 45 günle sınırlandırılır; abdomen USG yanında hepatobilier USG de ayrıntılı gösterilir.
- Ayrıntılı Görüntüleme bölümünde alt/üst/tüm abdomen BT, toraks BT, kontrastlı boyun BT, yüzeyel doku USG, abdomen ve hepatobilier USG, tüm Doppler US/RDUS, PET-CT, dinamik karaciğer/pankreas incelemeleri, MRCP, ERCP, EUS, PTK, özefagoskopi, kolonoskopi, rektoskopi ve sigmoidoskopi gösterilir. Perkütan safra kesesi drenajı hem Görüntüleme hem Takip bölümünde yer alır; drenajın kolanjiografi bulguları ve dinamik pankreas BT raporu sonuç dahil korunur.
- BT raporlarında `SONUÇ:` başlığından önceki metin; ERCP ve EUS raporlarında yalnızca `SONUÇ:` bölümü yazılır.
- Takip bölümünde yalnızca yatış tarihinden sonraki işlem kayıtları bulunur; klinik izlem ayrı başlık altındadır. Bütün satırlar en güncel tarih en üstte olacak şekilde sıralanır ve konsültasyonlar `01.10 Kardiyoloji kons` biçiminde yalnız bölüm adıyla gösterilir. Güncel ve geçmiş orderlardaki kan ürünleri adetleriyle `1 ES`, `2 TDP`, `3 TS` olarak yazılır; adet bilgisi yoksa sayı üretilmez.
- Gastroenterolojik Cerrahi ile Cerrahi Onkoloji tek başlıkta birleştirilir ve hastalar oda numarasına göre sıralanır.
- Export klinik sırası `Acil Genel Cerrahi → Genel Cerrahi 6 → Genel Cerrahi 1 → Genel Cerrahi 2 → Gastroenterolojik ve Onkolojik Cerrahi → Genel Cerrahi 3 → Genel Cerrahi 4 → diğer klinikler` şeklindedir; yoğun bakım en sonda, `KONTROL` hastaları ise belgenin sonunda kalır.
- Dünkü DOCX'te olup güncel FONET listesinde bulunmayan hastalar, özgün hasta blokları değiştirilmeden çıktının sonundaki `KONTROL` başlığında kırmızı korunur; satıra bölünmüş hasta başlıkları da tanınır.
- Microsoft Word tarafından eklenen `w14` ve diğer OOXML ad alanlarını kullanan DOCX dosyalarındaki hasta blokları da tam olarak okunur ve `KONTROL` bölümüne taşınır.
- Dünkü DOCX okunurken Word ve Google Docs düğmeleri kilitlenir; `YÜKLENDİ ✓` mesajı görünmeden export alınamadığı için eski belgedeki tanı ve diğer sabit alanların canlı FONET verisiyle değişmesi engellenir.
- `Görüntüleme eşliğinde karaciğer lezyon biopsi işlemi` dahil biyopsi kayıtları Takip'te kısaca `Biyopsi` olarak gösterilir.
- Biyopsi, radyoloji raporu çıkmadan Takip'e eklenmez; rapor çıktığında istem tarihi yerine rapor tarihi kullanılır.
- EKG, PAAG, ADBG, BT, ERCP, PTK ve diğer tüm son 45 günlük görüntülemeler Takip'te yalnızca ad olarak listelenir.
- Eski DOCX'te olup güncel FONET hasta listesinde olmayan hastalar belgenin en sonunda `KONTROL` başlığı altında kırmızı korunur.
- Order başlangıcı, günlük yeniden giriş tarihi yerine kesintisiz yatış sürecindeki bütün servis/yoğun bakım sevkleri taranarak aynı ilacın ilk kez order edildiği tarih olarak gösterilir.
- Yatış tarihi, taburculuk olmadan acil/ameliyathane/yoğun bakım/servis arasında yapılan nakillerde ilk yatış tarihidir. Farklı hasta gelişlerindeki ardışık hareketler de taranır; farklı gelişler arasında en fazla 24 saatlik geçiş aralığı kabul edilir. Eve çıkış/taburcu/exitus ile biten eski yatışlar birleştirilmez. Hareketlerden belirlenen tarih eski DOCX'teki servis yatış tarihinin önüne geçer.
- CA 19-9, CA 125, CA 15-3, CA 72-4, CEA, AFP, PSA, NSE ve diğer desteklenen tümör belirteçlerinin hasta geçmişindeki en güncel değerleri, yeni sonuç çalışılmayan günlerde de Vital satırının altında sabit gösterilir.
- Eski DOCX'ten eşleşen hastaların sabit alanları kilitli kalır. Yeni hastaların tanısında en son yanıtlanan Genel Cerrahi konsültasyonu, yoksa FONET tanı listesi kullanılır.
- BH alanına `CA` yalnızca doğrulanmış kanser ifadesi varsa eklenir; "malignite/tümör izlenmedi" ve kalsiyum gibi kullanımlar CA sayılmaz.
- Aynı tarihteki dört ERCP işlem kalemi Takip'te tek `19.08 ERCP` satırına birleştirilir.
- TANI, OP ve PLAN 11 punto; rejim, yatış ve operasyon tarihi 10 punto yazılır. Rejim satırı `POSTOP 4-R1/Açık sıvı` biçimindedir; gerçekleşmiş ameliyat yoksa yatıştan itibaren `PREOP` kullanılır.
- Genel Cerrahi hastasının son 31 günde gerçekleşmiş ameliyatı varsa ameliyat mevcut servis yatışından önce olsa bile POSTOP kabul edilir; bu, yoğun bakımdan servise gelen hastaları kapsar.

## Not

Fonet kurulumları arasında endpoint ve alan adları değişebilir. Görüntüleme listesinin boş kalması halinde kurum sürümündeki RIS liste endpointi `fetchRadiology` içinde kontrol edilmelidir. Kan ürünü takibi, alınan güncel/geçmiş order ve klinik izlem kayıtlarındaki istem bilgilerini kullanır; ayrı kan bankası modülü için doğrulanmış bir endpoint yoktur.

## Doğrulama

`node --check vizit-sade.js` ve `node tests/regression.cjs` ile sözdizimi ve örnek veri testleri çalıştırılır. Testler görüntüleme adlarını, raporların korunmasını, kan ürünü adetlerini, yatış zincirini, klinik sırasını ve HTML/Word yerleşimini kapsar. Canlı FONET bağlantısı ve gerçek hasta verisiyle uçtan uca doğrulama ayrıca gereklidir.
