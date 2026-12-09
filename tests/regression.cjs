const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(require('node:path').join(__dirname, '../vizit-sade.js'), 'utf8');
class FixedDate extends Date { static now() { return new Date('2026-10-21T12:00:00+03:00').getTime(); } }
const context = vm.createContext({ console, Date:FixedDate, state: { aoePreviousFixed: {} } });
const declarations = [...source.matchAll(/^  (?:async )?function (\w+)\(/gm)].map(match => {
  const end = source.indexOf('\n  }', match.index);
  return source.slice(match.index, end + 4);
});
const cleanStart = source.indexOf('  const clean =');
const normEnd = source.indexOf('\n', source.indexOf('  const norm =', cleanStart));
vm.runInContext(source.slice(cleanStart, normEnd) + '\n' + declarations.join('\n'), context);
vm.runInContext(source.slice(source.indexOf('  const VISIT_LAB_ROWS'), source.indexOf('  function latestTumorMarkerText')) +
  source.slice(source.indexOf('  const LAB_NORMAL_RANGES'), source.indexOf('  function labNumericValue')), context);
const run = code => vm.runInContext(code, context);
const originalApiJson = run('apiJson');
let count = 0;
function test(name, fn) { fn(); count++; console.log('PASS ' + name); }
test('Cholangiography retains ordinary findings below bold headings; other imaging stays bold-only', () => {
  const originalBold=run('extractBoldRadiologyText');
  run(`extractBoldRadiologyText=()=> 'Kolanjiografide;\\nPerkütan biliyer drenaj işlemi:';`);
  context.reportHtml='<p><b>Teknik:</b> TEKNIK_GIZLI</p><p><strong>Kolanjiografide;</strong></p><p>SENTETIK_BULGU_NORMAL_YAZI</p><p><b>Perkütan biliyer drenaj işlemi:</b></p><p>SENTETIK_DRENAJ_NORMAL_YAZI</p>';
  const text=run('radiologyReportText({data:{raporText:reportHtml}})');
  assert.ok(text.includes('SENTETIK_BULGU_NORMAL_YAZI'));
  assert.ok(text.includes('SENTETIK_DRENAJ_NORMAL_YAZI'));
  assert.ok(text.includes('\n'));
  context.capturedReport=text;
  const excerpt=run('aoeImagingReport({exam:"Perkütan bilier drenaj",reportText:capturedReport})');
  assert.ok(!excerpt.includes('TEKNIK_GIZLI'));
  assert.ok(excerpt.includes('SENTETIK_BULGU_NORMAL_YAZI'));
  run(`extractBoldRadiologyText=()=> 'KALIN_BULGU';`);
  assert.equal(run('radiologyTextFromRaw("<p><b>KALIN_BULGU</b> NORMAL_YAZI_ALINMASIN</p>")'),'KALIN_BULGU');
  context.extractBoldRadiologyText=originalBold;
});

test('Order view lists all medicines, highlights Enox/Oksapar and escapes source content', () => {
  const theme=run('activeTheme');
  run(`activeTheme=()=>({text:'#111',surface:'#fff',border:'#ccc'});`);
  context.orderPatients=[{adSoyad:'TEST <AD>',oda:'5301',birim:'Genel Cerrahi 1',orders:[
    {name:'ENOX 4000 IU',dose:'1x1'}, {name:'OKSAPAR 6000 IU',dose:'1x1'},
    {name:'PARASETAMOL',dose:'3x1 <script>'}]}];
  const html=run('orderViewHtml(orderPatients)');
  assert.equal((html.match(/background:#fef2f2/g)||[]).length,2);
  for(const value of ['ENOX','OKSAPAR','PARASETAMOL','5301','TEST &lt;AD&gt;','3x1 &lt;script&gt;']) assert.ok(html.includes(value));
  assert.ok(!html.includes('<script>'));
  context.activeTheme=theme;
});
test('Culture growth preserves organism names, handles negative/pending results and does not mistake Gram-negative for no growth', () => {
  for(const [value,expected] of [['E. coli','E. coli üredi'],['Escherichia coli','Escherichia coli üredi'],
    ['S. aureus','S. aureus üredi'],['E. coli üredi','E. coli üredi'],['Üreme olmadı','Üreme olmadı'],['Sonuç bekleniyor','Sonuç bekleniyor']]) {
    context.result=value;assert.equal(run('cultureResultInfo({},result).text'),expected);
  }
  assert.equal(run('cultureResultInfo({},"Üreme olmadı").positive'),false);
  assert.equal(run('cultureResultInfo({},"Sonuç bekleniyor").positive'),false);
  assert.equal(run('cultureResultInfo({mikroorganizma:{adi:"E. coli"}},"Gram negatif basil").positive'),true);
  assert.equal(run('cultureResultInfo({mikroorganizma:{adi:"E. coli"}},"Antibiyogram sonucu bekleniyor").text'),'E. coli üredi');
  assert.equal(run('cultureResultInfo({mikroorganizma:123},"S").text'),'');
});
test('Culture report rows merge preliminary/final results and keep blood and abscess isolates separate', () => {
  context.cultureRows=[
    {tetkikAdi:'Kan kültürü',sonuc:'Sonuç bekleniyor',sonucTarihi:'20.10.2026'},
    {tetkikAdi:'Kan kültürü',sonuc:'E. coli',sonucTarihi:'20.10.2026'},
    {tetkikAdi:'Kan kültürü',sonuc:'E. coli',sonucTarihi:'20.10.2026'},
    {tetkikAdi:'Abse kültürü',mikroorganizma:{adi:'Klebsiella pneumoniae'},sonucTarihi:'20.10.2026'},
    {tetkikAdi:'Abse kültürü',sonuc:'Candida albicans',sonucTarihi:'20.10.2026'}];
  run('cultureSummary=summarizeLabs(flattenLabDetailRows({data:cultureRows})).cultures');
  assert.equal(context.cultureSummary.length,2);
  assert.equal(context.cultureSummary.find(x=>x.name==='Kan kültürü').resultText,'E. coli üredi');
  const abscess=context.cultureSummary.find(x=>x.name==='Apse kültürü');
  assert.ok(abscess.resultText.includes('Klebsiella pneumoniae üredi'));
  assert.ok(abscess.resultText.includes('Candida albicans üredi'));
});
test('INR aliases are collected and dated values reach patient cards and HTML/Word lab tables', () => {
  for(const name of ['INR','İNR','PT (INR)','INR (Koagülasyon)','International Normalized Ratio']) {
    context.labName=name;assert.equal(run('normalizeLabName(labName)'),'INR');
  }
  assert.equal(run('normalizeLabName("Protrombin zamanı (saniye)")'),'');
  run(`labs=summarizeLabs([{tetkikAdi:'PT (INR)',sonuc:'1.24',sonucTarihi:'19.10.2026'},
    {tetkikAdi:'INR',sonuc:'1,08',sonucTarihi:'20.10.2026'}]).labs;`);
  assert.equal(context.labs.INR[0].value,'1,08');
  assert.equal(context.labs.INR[0].date,'20.10.2026');
  for(const output of [run('visitLabTableHtml(labs)'),run('aoeWordLabTable(labs)'),
    run('labTilesHtml(labs)'),run('labTilesHtmlV16(labs,{})')]) {
    assert.ok(output.includes('INR'));assert.ok(output.includes('1,08'));
  }
  assert.ok(run('aoeWordLabTable({WBC:[{value:"7",date:"20.10.2026",primaryLab:true}]})').includes('INR'));
});
test('Front sheet has exactly two table columns, one row per patient and an empty task cell', () => {
  context.frontPatients=Array.from({length:11},(_,i)=>({adSoyad:'ÖRNEK HASTA '+(i+1),oda:String(5301+i)}));
  context.frontPatients[0].adSoyad='ÖRNEK & TEST <AD>';
  const html=run('aoeFrontSheetHtml(frontPatients)'),word=run('aoeFrontSheetWord(frontPatients)');
  assert.equal((html.match(/class="front-row"/g)||[]).length,11);
  assert.equal((word.match(/<w:cantSplit\/>/g)||[]).length,11);
  assert.equal((html.match(/<td class="front-tasks">&nbsp;<\/td>/g)||[]).length,11);
  const cells=word.match(/<w:tc>[\s\S]*?<\/w:tc>/g)||[];
  cells.slice(2).filter((_,i)=>i%2===1).forEach(cell=>{
    assert.equal((cell.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)||[]).map(tag=>tag.replace(/<[^>]*>/g,'')).join('').trim(),'');
  });
  for(const output of [html,word]) {
    assert.ok(output.includes('ÖRNEK &amp; TEST &lt;AD&gt;'));
    assert.ok(output.indexOf('ÖRNEK HASTA 4')<output.indexOf('ÖRNEK HASTA 11'));
  }
  assert.equal((word.match(/<w:gridCol /g)||[]).length,2);
  assert.ok(word.includes('<w:cols w:num="2"'));
  assert.ok(word.includes('w:trHeight w:val="700"'));
  for(const label of ['Rejim','Konslar','Order','Görüntüleme']) {
    assert.ok(!word.includes(label)); assert.ok(!html.includes(label));
  }
  assert.ok(word.includes('<w:tblHeader/>'));
  assert.ok(word.includes('<w:insideV'));
  assert.ok(word.includes('<w:insideH'));
  assert.ok(!/w:br w:type="(?:page|column)"/.test(word));
  assert.equal(run('aoeFrontSheetWord([])'), '');
});
test('Batin Bulteni newspaper masthead changes only headers and keeps the Turkey issue date', () => {
  const first=run('aoePaperHeaderWord(true)'),regular=run('aoePaperHeaderWord(false)');
  for(const header of [first,regular]) {
    assert.ok(header.includes('BATIN BÜLTENİ'));
    assert.ok(header.includes('Sayı: 21.10.2026'));
    assert.ok(!header.includes('VİZİT SADE'));
    assert.ok(!header.includes('Servisin Sesi'));
    assert.ok(header.includes('w:val="double"'));
    assert.ok(header.includes('<w:top'));
  }
  assert.ok(first.includes('w:sz w:val="76"'));
  assert.ok(regular.includes('w:sz w:val="26"'));
  assert.ok(first.includes('GÜNLÜK SERVİS VİZİTİ'));
  assert.equal(run('aoePaperDate(Date.UTC(2026,11,9,22,30))'),'10.12.2026');
  assert.ok(run('aoeFrontSheetWord(frontPatients)').includes('<w:titlePg/>'));
});
test('Infusion names retain volume and Oksapar units while metronidazole brands collapse', () => {
  for (const [name, expected] of [
    ['TURKFLEKS DENGELİ ELEKTROLİT 1000 ML SOLÜSYONU PVC (SETSİZ)', 'DENGELİ 1000'],
    ['TURKOFLEKS DENGELİ ELEKTROLİT 500ML', 'DENGELİ 500'],
    ['DENGELİ ELEKTROLİT 500 ML (İZOLEN) SETSİZ', 'DENGELİ 500'],
    ['SER. %0,5 METRONİDAZOL IV 100 ML TORBA(SETSİZ)', 'METRONİDAZOL'],
    ['SER. %5 METRONIDAZOL', 'METRONİDAZOL'],
    ['TURKFLEKS %0,5 METRONİDAZOL I.V. ENJEKSIYONLUK COZELTI', 'METRONİDAZOL'],
    ['OKSAPAR 4000 Anti-Xa IU/0,4 ML ENJEKTÖR', 'OKSAPAR 4000'],
    ['OKSAPAR 6000 Anti-Xa IU/0,6 ML ENJEKTÖR', 'OKSAPAR 6000'],
    ['PROGAS 40 MG IV FLAKON', 'PROGAS']]) {
    context.drug = name; assert.equal(run('aoeDrugName(drug)'), expected);
  }
});
test('Isotonic saline names retain the requested bag volume', () => {
  for (const [name, expected] of [
    ['SER. %0,9 İZOTONİK NACL 500ML SETLİ', 'İZOTONİK 500'],
    ['SER. %0,9 İZOTONİK NACL 100 ML', 'İZOTONİK 100'],
    ['İZOTONİK 100 ML SODYUM KLORÜR ÇÖZELTİSİ %0.9 PVC SETLİ', 'İZOTONİK 100']]) {
    context.drug=name; assert.equal(run('aoeDrugName(drug)'), expected);
  }
});
test('Metronidazole infusion bags stay in visit orders without relaxing transfer validation', () => {
  context.order = {stok:{adi:'SER. %0,5 METRONİDAZOL IV 100 ML TORBA(SETSİZ)'},doz:'3x1',turu:1};
  assert.equal(run('isMedicineDisplayOrderRaw(order)'), true);
  assert.equal(run('isMedicineOrderRaw(order)'), false);
  for (const row of [{...context.order,turu:2}, {...context.order,stokTuru:'Sarf'},
    {stok:{adi:'KOLOSTOMİ TORBA'},doz:'3x1',turu:1}]) {
    context.excluded = row; assert.equal(run('isMedicineDisplayOrderRaw(excluded)'), false);
  }
});
test('FONET hyphenated CA names survive grouped reports into the tumor footer', () => {
  context.report = {data:[{children:[
    {tetkikAdi:'CA-125',sonuc:'33.1',sonucTarihi:'20.10.2026'},
    {tetkikAdi:'CA-15-3',sonuc:'12.3',sonucTarihi:'20.10.2026'},
    {tetkikAdi:'CA-19-9',sonuc:'4.5',sonucTarihi:'20.10.2026'}]}]};
  const footer = run('latestTumorMarkerText(summarizeLabs(flattenLabDetailRows(report)).labs, true)');
  assert.ok(footer.includes('CA19-9:4.5')); assert.ok(footer.includes('CA15-3:12.3'));
  assert.ok(footer.includes('CA125:33.1'));
  assert.equal(run('normalizeLabName("CA 19-9")'), 'CA199');
  assert.equal(run('normalizeLabName("Kalsiyum (Ca)")'), 'Ca');
});
test('Consultation excerpts use recommendation headings, spelling variants, and double-star markers', () => {
  for (const [text, expected] of [
    ['Öykü ve muayene. Öneriler: Takip önerilir.', 'Takip önerilir.'],
    ['Öykü\nÖNERİLER:\n1. Kontrol\n2. Rekons', '1. Kontrol\n2. Rekons'],
    ['Öykü Önerilr: Kontrol', 'Kontrol'], ['Öykü\n**Tedavi ve takip', 'Tedavi ve takip'],
    ['Öykü\n**Öneriler:**\nTakip', 'Takip'], ['İşaret yok: Tam not', 'İşaret yok: Tam not'],
    ['Öykü\nÖneriler:', '']]) {
    context.note = text; assert.equal(run('aoeConsultAnswerExcerpt(note)'), expected);
  }
});
test('Tumor marker footer always lists four requested markers, dates, and zero values', () => {
  context.labs = {CA199:[{value:4,date:'10.10.2026'},{value:8,date:'20.10.2026'}], CEA:[{value:0,date:'21.10.2026'}]};
  assert.equal(run('latestTumorMarkerText(labs, true)'), 'CA19-9:8 (20.10) CA15-3:— CA125:— CEA:0 (21.10)');
  assert.equal(run('latestTumorMarkerText({})'), '');
  for (const output of [run('visitLabTableHtml(labs)'), run('aoeWordLabTable(labs)')]) {
    for (const label of ['CA19-9', 'CA15-3', 'CA125', 'CEA']) assert.ok(output.includes(label));
  }
});
test('Tumor footer excludes results older than 45 days and future dates', () => {
  context.labs={CA199:[{value:99,date:'01.08.2026'}],CA125:[{value:12,date:'07.09.2026'}],
    CEA:[{value:4,date:'22.10.2026'}]};
  assert.equal(run('latestTumorMarkerText(labs,true)'), 'CA19-9:— CA15-3:— CA125:12 (07.09) CEA:—');
  assert.equal(run('withinLabLookback("06.09.2026 12:00", Date.now())'), true);
  assert.equal(run('withinLabLookback("06.09.2026 11:59", Date.now())'), false);
});
test('Readiness shows exact failed sections and excludes paused patients from scan progress', () => {
  run(`state.patients=[{key:'active',birimSevkId:1,oda:'TEST',lastFailedLabels:['Lab'],sectionErrors:{Lab:'Lab: HTTP 503'}},
    {key:'paused',birimSevkId:2}]; state.pausedKeys=['paused']; state.metrics={processed:1}; state.bootstrapComplete=true; state.busy=false;`);
  assert.equal(run('aoeReadiness().failureSummary'), 'Lab: 1');
  assert.ok(run('aoeReadiness().failureDetails').includes('HTTP 503'));
  assert.equal(run('aoeReadiness().total'), 1);
  run(`state.patients[0].lastFailedLabels=[]`);
  assert.equal(run('aoeReadiness().ready'), true);
});

test('Requested imaging names and existing imaging remain allowed', () => {
  for (const exam of ['Yüzeyel doku USG', 'BT Boyun kontrastlı', 'Boyun BT (kontrastlı)',
    'Perkütan safra kesesi drenajı', 'Perkütan kolesistostomi', 'BT Pankreas dinamik kontrastlı',
    'Rektoskopi', 'Sigmoidoskopi', 'Sigmoideoskopi', 'Sigmmoideskopi', 'Karotis renkli Doppler US',
    'Alt ekstremite venöz RDUS', 'Hepatobilier USG', 'Hepatobiliyer ultrasonografi', 'Hepatobiliyer US',
    'Toraks BT', 'Alt abdomen BT', 'MRCP', 'ERCP', 'EUS', 'PTK', 'Kolonoskopi',
    'MRG, Kolanjiyografi, kontrastsız', 'MRG Kolanjiografi', 'MR Kolanjiyografi',
    'MR Kolanjografi', 'MRI, Kolanjiyografi, kontrastlı']) {
    context.item = {exam}; assert.equal(run('aoeAllowedImaging(item)'), true, exam);
  }
  for (const exam of ['Boyun BT kontrastsız', 'PA akciğer grafisi', 'Beyin BT']) {
    context.item = {exam}; assert.equal(run('aoeAllowedImaging(item)'), false, exam);
  }
});
test('Drainage begins after cholangiography heading while pancreatic CT preserves full report', () => {
  const report = 'Bulgular\nSONUÇ:\nKolanjiografide;\nKoledok distalde oklüde izlendi.';
  for (const exam of ['Perkütan safra kesesi drenajı', 'BT pankreas dinamik kontrastlı']) {
    context.item = {exam, reportText:report};
    assert.equal(run('aoeImagingReport(item)'), exam.includes('Pankreas') || exam.includes('pankreas') ? report : 'Koledok distalde oklüde izlendi.');
  }
  context.item = {exam:'Toraks BT', reportText:'Bulgular\nSONUÇ: özet'};
  assert.equal(run('aoeImagingReport(item)'), 'Bulgular');
});
test('Biliary drainage variants appear in imaging and preserve everything after the cholangiography heading', () => {
  for (const exam of ['Perkütan bilier drenaj','Perkütan biliyer drenaj','Perkütan transhepatik kolanjiografi']) {
    for(const heading of ['Kolanjiografide;','KOLANJİOGRAFİDE:','**Kolanjiografide;**','Kolanjiyografide;']) {
      context.item={exam,reportText:'Teknik: Örnek teknik açıklama.\n'+heading+
        '\nÖrnek safra yolu bulgusu.\nPerkütan biliyer drenaj işlemi:\n10F drenaj kateteri.\nÖneriler: Takip.'};
      assert.equal(run('aoeAllowedImaging(item)'),true);
      const output=run('aoeImagingReport(item)');
      assert.ok(output.startsWith('Örnek safra yolu bulgusu.'));
      assert.ok(output.includes('10F drenaj kateteri.'));
      assert.ok(!output.includes('Teknik:'));
    }
  }
});
test('GI bleeding scintigraphy includes both findings and interpretation without indication or technique', () => {
  for(const exam of ['Gastrointestinal Kanama Çalışması (Tc-99m RBC)',
    'Gastrointestinal kanama yerinin saptanması sintigrafisi','GİS Kanama Sintigrafisi']) {
    for(const bold of ['', '**']) {
      context.item={exam,reportText:'ENDİKASYON: Örnek endikasyon.\nTEKNİK: Örnek teknik.\n'+
        bold+'BULGULAR'+bold+':\nÖrnek görüntüleme bulgusu.\n'+bold+'YORUM'+bold+':\nÖrnek rapor yorumu.'};
      assert.equal(run('aoeAllowedImaging(item)'),true);
      assert.equal(run('aoeImagingReport(item)'), 'BULGULAR:\nÖrnek görüntüleme bulgusu.\nYORUM:\nÖrnek rapor yorumu.');
    }
  }
  context.item={exam:'Gastrointestinal Kanama Çalışması (Tc-99m RBC)',reportText:'TEKNİK: Örnek.\nYORUM: Örnek yorum.'};
  assert.equal(run('aoeImagingReport(item)'),'YORUM: Örnek yorum.');
  context.item.reportText='Başlık olmayan rapor';
  assert.equal(run('aoeImagingReport(item)'),'Başlık olmayan rapor');
});
test('All radiology list entries remain separate in follow-up, including ERCP components before ward transfer', () => {
  context.exams=['Endoskopik biliyer stend yerleştirilmesi','Endoskopik sfinkterotomi',
    'Koledokdan balon veya basketle taş çıkarılması','Endoskopik retrograd kolanjio-pankreatografi',
    'Perkütan bilier drenaj','Perkütan transhepatik kolanjiografi','Akciğer P.A.',
    'Ayakta direkt batın grafisi (ADBG)','Perkütan asit, plevral effüzyon drenajı',
    'MRG, Kolanjiyografi, kontrastsız','Tüm Abdomen US','BT, Abdomen - üst, kontrastlı',
    'BT, Abdomen- alt Pelvis, kontrastlı'];
  run(`patient={yatis:'20.10.2026',radiology:exams.map(exam=>({exam,date:'10.10.2026'}))};`);
  assert.equal(run('aoeFollowEvents(patient).filter(x=>x.group===1).length'),context.exams.length);
  assert.equal(run('aoeFollowEvents(patient).some(x=>x.label==="ERCP")'),false);
});
test('Blood counts, abbreviations, Turkish names, and unrelated words', () => {
  for (const [text, amount, expected] of [
    ['1 ES 2 TDP 3 TS', '', '1 ES, 2 TDP, 3 TS'],
    ['Eritrosit süspansiyonu', 1, '1 ES'], ['Taze donmuş plazma', 2, '2 TDP'],
    ['Trombosit süspansiyonu', 3, '3 TS'], ['Aferez trombosit', 2, '2 TS'],
    ['2 ünite eritrosit süspansiyonu', '', '2 ES'], ['ES: 2', '', '2 ES'],
    ['Trombosit süspansiyonu 300 ml', 1, '1 TS'], ['ES', '', 'ES'],
    ['SERUM FİZYOLOJİK', '', ''], ['TESTS', '', ''], ['Suspansiyon antibiyotik', '', ''],
    ['Trombosit sayımı', '', ''], ['Eritrosit sedimentasyon hızı', '', ''], ['ES istenmedi', '', '']]) {
    context.text = text; context.amount = amount;
    assert.equal(run('aoeBloodPreparationLabel(text, amount)'), expected, text);
  }
});

const row = (id, visit, unit, start, end, exit) => ({ id, hastaGelis:{id:visit, hasta:{id:99}}, birim:{adi:unit}, sevkTarihi:start, cikisTarihi:end, cikisSekli:{adi:exit || ''} });
const chain = [row(1, 10, 'Acil Genel Cerrahi', '10.10.2026 10:00', '10.10.2026 13:00', 'Nakil'),
  row(2, 11, 'Ameliyathane', '10.10.2026 13:00', '10.10.2026 17:00', 'Nakil'),
  row(3, 12, 'Yoğun Bakım', '10.10.2026 17:00', '15.10.2026 10:00', 'Nakil'),
  row(4, 13, 'Genel Cerrahi 1', '15.10.2026 10:00')];
context.patient = {hastaId:99, hastaGelisId:13, birimSevkId:4};
test('First admission spans emergency, operating theatre, ICU and current ward across visits', () => {
  context.rows = [...chain, chain[1], row(0, 1, 'Yoğun Bakım', '01.09.2026 10:00')];
  assert.equal(run('continuousAdmissionRows(patient, rows).length'), 4);
  assert.equal(run('admissionRowStart(continuousAdmissionRows(patient, rows)[0])'), '10.10.2026 10:00');
});
test('Discharged previous admission and another patient cannot join current admission', () => {
  context.rows = [chain[3], row(3, 12, 'Yoğun Bakım', '14.10.2026 17:00', '15.10.2026 09:00', 'Eve çıkış'),
    {...chain[0], hastaGelis:{id:10, hasta:{id:100}}}];
  assert.equal(run('continuousAdmissionRows(patient, rows).length'), 1);
});
test('Same-visit inpatient chain is retained even with missing transfer end times', () => {
  context.rows = chain.map(x => ({...x, hastaGelis:{id:13}, cikisTarihi:''}));
  assert.equal(run('continuousAdmissionRows(patient, rows).length'), 4);
});
test('Empty clinic objects on outpatient consultations are not admission movements', () => {
  context.rows = [...chain, {id:9, sevkTipi:1, klinik:{}, hastaGelis:{id:13},
    birim:{adi:'Genel Cerrahi Kons.(15:00 - 08:00)'}, sevkTarihi:'09.10.2026 10:00'}];
  assert.equal(run('continuousAdmissionRows(patient, rows).length'), 4);
});
test('An unrelated operation does not hide an older ICU interval ending at ward transfer', () => {
  context.rows = [chain[3], row(3,12,'Yoğun Bakım','10.10.2026 10:00','15.10.2026 10:00','Nakil'),
    row(9,99,'Ameliyathane','11.10.2026 10:00','11.10.2026 12:00')];
  assert.equal(run('admissionRowStart(continuousAdmissionRows(patient, rows)[0])'), '10.10.2026 10:00');
});
test('Consultations before ward transfer remain visible when admission has not been resolved', () => {
  context.patient = {yatis:'21.10.2026 10:29', consults:[
    {unit:'Kardiyoloji', date:'20.10.2026 10:00', answer:'Yanıt'},
    {unit:'Nefroloji', date:'06.10.2026 10:00', answer:'Yanıt'},
    {unit:'Eski', date:'01.09.2026 10:00', answer:'Yanıt'}]};
  assert.equal(run('aoeRecentConsults(patient).length'), 2);
  assert.equal(run('aoeFollowEvents(patient).filter(x=>x.group===0).length'), 2);
});
test('Resolved first admission excludes earlier stays while retaining pre-transfer consultations', () => {
  context.patient = {yatis:'03.10.2026 04:15', admissionHistoryResolved:true, consults:[
    {unit:'Kardiyoloji', date:'20.10.2026 10:00', answer:'Yanıt'},
    {unit:'Nefroloji', date:'06.10.2026 10:00', answer:'Yanıt'},
    {unit:'Önceki yatış', date:'01.10.2026 10:00', answer:'Yanıt'}]};
  assert.equal(run('aoeRecentConsults(patient).length'), 2);
});
test('Consultation displays select the latest ten after applying admission and date filters', () => {
  context.patient = {yatis:'03.10.2026', admissionHistoryResolved:true, consults:[
    ...Array.from({length:15}, (_,i)=>({id:i+1, unit:'Kons '+(i+1), answer:'Yanıt', date:`${String(i+4).padStart(2,'0')}.10.2026`})),
    {id:99, date:'01.10.2026'}, {id:100, date:'01.09.2026'}]};
  const before = JSON.stringify(context.patient.consults);
  assert.equal(run('aoeRecentConsults(patient).length'), 10);
  assert.equal(run('aoeRecentConsults(patient)[0].id'), 15);
  assert.equal(run('aoeRecentConsults(patient)[9].id'), 6);
  assert.equal(run('aoeFollowEvents(patient).filter(x=>x.group===0).length'), 10);
  assert.equal(run('latestConsults(patient.consults).length'), 10);
  assert.equal(JSON.stringify(context.patient.consults), before);
});
test('Clinic order uses GC1, gastro/onco, GC2, GC3, emergency, then other clinics', () => {
  const names = ['Genel Cerrahi 1', 'Gastroenterolojik ve Onkolojik Cerrahi', 'Genel Cerrahi 2',
    'Genel Cerrahi 3', 'Acil Genel Cerrahi', 'Genel Cerrahi 6', 'Genel Cerrahi 4', 'Diğer Klinik', 'Yoğun Bakım'];
  context.names = names;
  assert.equal(run('JSON.stringify(names.slice().reverse().sort((a,b)=>aoeClinicPriority(a)-aoeClinicPriority(b)))'), JSON.stringify(names));
});
test('Panel and export group clinics in the requested order regardless of old saved order', () => {
  context.names=['Genel Cerrahi Kliniği 1 (B Blok)','Gastro ve Onko Cerrahi',
    'Genel Cerrahi Kliniği 2 (B Blok)','Genel Cerrahi Kliniği 3 (B Blok)','Acil Genel Cerrahi Servisi (B Blok)'];
  run(`state.patients=names.map((birim,i)=>({key:String(i),birim,oda:String(10-i),adSoyad:'Test'})).reverse();
    state.aoeClinicOrder=names.slice().reverse(); state.sortMode='fonet';state.fonetOrder=state.patients.map(displayKey);`);
  assert.equal(run('sortPatientsForDisplay(state.patients).map(p=>p.key).join()'),'0,1,2,3,4');
  assert.equal(run('aoeSortedPatients().map(p=>p.key).join()'),'0,1,2,3,4');
});

test('Historical blood orders and drainage appear in follow-up; clinical prose is separate', () => {
  context.patient = { yatis:'10.10.2026', orderHistoryRows:[
    {stok:{adi:'Eritrosit süspansiyonu'}, miktar:1, istemTarihi:'11.10.2026'},
    {stok:{adi:'Taze donmuş plazma'}, miktar:2, istemTarihi:'09.10.2026'}],
    radiology:[{exam:'Perkütan safra kesesi drenajı', date:'12.10.2026'}],
    clinicalHistory:[{text:'Hastanın genel durumu iyi.', date:'13.10.2026'}] };
  const labels = JSON.parse(run('JSON.stringify(aoeFollowEvents(patient).map(x=>x.label))'));
  assert.deepEqual(labels, ['Perkütan safra kesesi drenajı', '1 ES']);
});

// Isolate presentation from unrelated patient-summary calculations.
run(`extractCardMeta = () => ({}); aoeConsultFacts = () => ({});
aoeSurgeryInfo = () => ({}); compactDietInfo = () => ({});
aoeLiveFixed = p => ({name:'Test', admission:aoeDate(p.yatis)});
doctorInitials = () => ''; latestVitalLine = () => '';
visitLabTableHtml = () => ''; aoeWordLabTable = () => '';`);
test('Confirmed first admission replaces imported stale admission without unlocking diagnosis', () => {
  run(`state.aoePreviousFixed = {'hasta:99': {admission:'15.10.2026', diagnosis:'Korunan tanı'}}`);
  context.patient = {hastaId:99, yatis:'10.10.2026', admissionHistoryResolved:true};
  assert.equal(run('aoeFixedFor(patient).admission'), '10.10.2026');
  assert.equal(run('aoeFixedFor(patient).diagnosis'), 'Korunan tanı');
});
test('HTML and Word put bold clinical heading above Order and outside Takip', () => {
  context.patient = {yatis:'10.10.2026', clinicalHistory:[{date:'12.10.2026', text:'BENZERSIZ_KLINIK_NOT'}]};
  const html = run('aoePatientHtml(patient)');
  const xml = run('aoeWordPatient(patient)');
  for (const text of [html, xml]) {
    assert.ok(text.indexOf('Klinik İzlem:') < text.indexOf('Order:'));
    assert.ok(text.indexOf('BENZERSIZ_KLINIK_NOT') < text.indexOf('Order:'));
    assert.equal(text.split('BENZERSIZ_KLINIK_NOT').length - 1, 1);
    assert.ok(!text.slice(text.indexOf('Takip:')).includes('BENZERSIZ_KLINIK_NOT'));
  }
  assert.ok(html.includes('<b>Klinik İzlem:</b>'));
  assert.match(xml, /<w:b\/>[^]*?Klinik İzlem:/);
});
test('Visit exports omit diagnosis and plan fields while preserving operation', () => {
  const oldLiveFixed=run('aoeLiveFixed');
  run(`aoeLiveFixed=p=>({name:'TEST',diagnosis:'TANI_ALANI_KALDIRILDI',plan:'PLAN_ALANI_KALDIRILDI',operation:'KORUNAN_OPERASYON'});`);
  context.patient={hastaId:222};
  for(const output of [run('aoePatientHtml(patient)'),run('aoeWordPatient(patient)')]) {
    assert.ok(!output.includes('TANI:'));assert.ok(!output.includes('PLAN:'));
    assert.ok(!output.includes('TANI_ALANI_KALDIRILDI'));assert.ok(!output.includes('PLAN_ALANI_KALDIRILDI'));
    assert.ok(output.includes('KORUNAN_OPERASYON'));
  }
  context.aoeLiveFixed=oldLiveFixed;
});
test('Blood and abscess growth reaches follow-up in HTML and Word', () => {
  run(`patient={yatis:'19.10.2026',cultures:cultureSummary};`);
  for(const output of [run('aoePatientHtml(patient)'),run('aoeWordPatient(patient)')]) {
    const follow=output.slice(output.indexOf('Takip:'),output.indexOf('Konsültasyonlar:'));
    assert.ok(follow.includes('Kan kültürü: E. coli üredi'));
    assert.ok(follow.includes('Apse kültürü: Klebsiella pneumoniae üredi'));
    assert.ok(follow.includes('Candida albicans üredi'));
    assert.ok(!follow.includes('Sonuç bekleniyor'));
  }
});
test('HTML and Word show biliary findings after the heading and retain every procedure in follow-up', () => {
  run(String.raw`patient={yatis:'20.10.2026',radiology:[
    {exam:'Perkütan bilier drenaj',date:'10.10.2026',reportText:radiologyReportText({data:{raporText:'<p><b>Teknik:</b> GIZLENECEK_TEKNIK</p><p><b>Kolanjiografide;</b></p><p>KORUNACAK_BULGU</p><p><b>Perkütan biliyer drenaj işlemi:</b> KORUNACAK_ISLEM</p>'}})},
    {exam:'Endoskopik biliyer stend yerleştirilmesi',date:'10.10.2026'},
    {exam:'Endoskopik sfinkterotomi',date:'10.10.2026'}]};`);
  for(const output of [run('aoePatientHtml(patient)'),run('aoeWordPatient(patient)')]) {
    assert.ok(!output.includes('GIZLENECEK_TEKNIK'));
    assert.ok(output.includes('KORUNACAK_BULGU'));
    assert.ok(output.includes('KORUNACAK_ISLEM'));
    const follow=output.slice(output.indexOf('Takip:'),output.indexOf('Konsültasyonlar:'));
    for(const name of ['Perkütan bilier drenaj','Endoskopik biliyer stend yerleştirilmesi','Endoskopik sfinkterotomi']) assert.ok(follow.includes(name));
  }
});
test('MRG cholangiography report appears in imaging in HTML and Word', () => {
  context.patient={radiology:[{exam:'MRG, Kolanjiyografi, kontrastsız',date:'20.10.2026',reportText:'SENTETIK_KALIN_MR_BULGUSU'}]};
  for(const output of [run('aoePatientHtml(patient)'),run('aoeWordPatient(patient)')]) {
    const imaging=output.slice(output.indexOf('Görüntüleme:'));
    assert.ok(imaging.includes('MRG, Kolanjiyografi, kontrastsız'));
    assert.ok(imaging.includes('SENTETIK_KALIN_MR_BULGUSU'));
  }
});

test('GI bleeding study appears in follow-up and its full findings and interpretation reach HTML and Word', () => {
  context.patient={radiology:[{exam:'Gastrointestinal Kanama Çalışması (Tc-99m RBC)',date:'20.10.2026',
    reportText:'TEKNİK: TEKNIK_ALINMAYACAK\nBULGULAR:\nBULGU_KORUNACAK\nYORUM:\nYORUM_KORUNACAK'}]};
  for(const output of [run('aoePatientHtml(patient)'),run('aoeWordPatient(patient)')]) {
    const follow=output.slice(output.indexOf('Takip:'),output.indexOf('Konsültasyonlar:'));
    assert.ok(follow.includes('Gastrointestinal Kanama Çalışması (Tc-99m RBC)'));
    assert.ok(follow.includes('20.10'));
    const report=output.slice(output.indexOf('Görüntüleme:'));
    assert.ok(report.includes('BULGU_KORUNACAK'));
    assert.ok(report.includes('YORUM_KORUNACAK'));
    assert.ok(!report.includes('TEKNIK_ALINMAYACAK'));
  }
});
test('HTML and Word exports retain pre-transfer consultation answers and follow-up entries', () => {
  context.patient = {yatis:'03.10.2026', admissionHistoryResolved:true, consults:[
    {unit:'Nefroloji', date:'06.10.2026 10:00', answer:'KORUNAN_KONSULTASYON_YANITI'},
    {unit:'Önceki yatış', date:'01.10.2026', answer:'DISLANAN_ESKI_YATIS'}]};
  for (const text of [run('aoePatientHtml(patient)'), run('aoeWordPatient(patient)')]) {
    assert.ok(text.includes('KORUNAN_KONSULTASYON_YANITI'));
    assert.ok(text.includes('Nefroloji kons'));
    assert.ok(!text.includes('DISLANAN_ESKI_YATIS'));
  }
});
async function integration() {
  let reportReads=0;
  context.state.radiologyTextCache={'902':'Kolanjiografide;'};
  context.apiJson=async url=>{
    if(url.endsWith('getRisHizmetSonucInfoList')) return {data:[{raporId:902,risOrderKodAdi:'Perkütan bilier drenaj',istemTarihi:'20.10.2026'}]};
    if(url.endsWith('/902')) {reportReads++; return {data:{raporText:'<p><b>Kolanjiografide;</b></p><p>YENIDEN_OKUNAN_SENTETIK_BULGU</p>'}};}
    throw Error('Unexpected radiology request');
  };
  context.radPatient={hastaGelisId:100,hastaId:200,radiology:[{reportId:'902',reportText:'Kolanjiografide;'}]};
  await run('fetchRadiology(radPatient)');
  assert.equal(reportReads,1);
  assert.ok(context.radPatient.radiology[0].reportText.includes('YENIDEN_OKUNAN_SENTETIK_BULGU'));
  await run('fetchRadiology(radPatient)');
  assert.equal(reportReads,1);
  count++;console.log('PASS Legacy biliary heading-only cache is refreshed once and then reused');
  context.AbortController = AbortController;
  context.URLSearchParams = URLSearchParams;
  context.window = {location:{origin:'http://example.test'},setTimeout,clearTimeout};
  let calls = 0;
  context.fetch = async () => { calls++; return calls === 1
    ? {ok:false,status:503} : {ok:true,text:async()=>'{"data":[]}'}; };
  await originalApiJson('/read');
  assert.equal(calls, 2);
  calls = 0;
  context.fetch = async () => { calls++; return {ok:false,status:403}; };
  await assert.rejects(originalApiJson('/read'), /HTTP 403/);
  assert.equal(calls, 1);
  context.fetch = async (url, options) => new Promise((resolve,reject) => options.signal.addEventListener('abort',()=>{
    const error = new Error('aborted'); error.name='AbortError'; reject(error);
  }));
  await assert.rejects(originalApiJson('/read',{}, {timeoutMs:5}), /zaman aşımı/);
  count++; console.log('PASS Read queries retry transient errors, reject permission errors, and abort timed-out requests');
  const labRequests = [];
  context.apiJson = async (url, options) => {
    labRequests.push({url,options});
    const filter = JSON.parse(options.filter)[0];
    if (url.endsWith('getLisRaporHastaInfoList')) {
      const records=Array.from({length:121}, (_,i)=>({lisKabulId:i+1,lisKabulTarihi:i===120 ? '01.10.2026' : '21.10.2026'}));
      return {data:records.slice(options.start, options.start+options.limit), total:121};
    }
    if (url.endsWith('getLisHastaTupInfo')) return {data:[{barkodNo:filter.value}]};
    if (url.endsWith('getLisRaporDetay')) return {data:Array.isArray(filter.value) && filter.value.map(String).includes('121')
      ? ['CA-125','CA-15-3','CA-19-9','CEA'].map((tetkikAdi,i)=>({tetkikAdi,sonuc:String(12+i),sonucTarihi:'01.10.2026'}))
      : [{tetkikAdi:'AFP',sonuc:'2',sonucTarihi:'21.10.2026'}]};
    throw Error('Unexpected lab request');
  };
  context.patient = {hastaId:99,hastaGelisId:13};
  await run('fetchLabs(patient)');
  assert.equal(context.patient.labs.CA199[0].value, '14');
  assert.equal(context.patient.labs.CA125[0].date, '01.10.2026');
  assert.ok(labRequests.some(x=>x.url.endsWith('getLisRaporHastaInfoList') && x.options.start===100));
  count++; console.log('PASS Older CA results beyond 100 acceptances are fetched even when a recent AFP exists');
  context.apiJson = async()=>({data:Array.from({length:100},(_,i)=>({lisKabulId:i+1,lisKabulTarihi:'21.10.2026'})),total:200});
  await assert.rejects(run('fetchLabAcceptances("hastaId",99)'), /tekrar döndürdü/);
  count++; console.log('PASS Repeated lab history pages report incomplete scanning instead of looping');
  const boundedRequests=[];
  context.apiJson=async(url,options)=>{
    boundedRequests.push({url,options});
    if(url.endsWith('getLisRaporHastaInfoList')) return {data:[
      {lisKabulId:1,lisKabulTarihi:'20.10.2026'},
      {lisKabulId:2,lisKabulTarihi:'01.08.2026'}],total:300};
    if(url.endsWith('getLisHastaTupInfo')) {
      assert.equal(JSON.parse(options.filter)[0].value,1);
      return {data:[{barkodNo:1}]};
    }
    if(url.endsWith('getLisRaporDetay')) {
      assert.equal(JSON.parse(options.filter)[0].operator,'IN');
      return {data:[{tetkikAdi:'CA-125',sonuc:'15',sonucTarihi:'01.08.2026'},
        {tetkikAdi:'WBC',sonuc:'7',sonucTarihi:'20.10.2026',oncekiSonucList:[{sonuc:'8',sonucTarihi:'01.08.2026'}]}]};
    }
    throw Error('Unexpected unbounded request');
  };
  context.patient={hastaId:99,hastaGelisId:13,labs:{CA199:[{value:'100',date:'01.08.2026'}]}};
  await run('fetchLabs(patient)');
  assert.equal(context.patient.labs.CA125.length,0);
  assert.equal(context.patient.labs.CA199,undefined);
  assert.equal(context.patient.labs.WBC.length,1);
  assert.ok(!boundedRequests.some(x=>x.options.start>0));
  count++;console.log('PASS Lab scan stops at 45 days, skips older tubes, removes stale cached markers and never retries unbounded history');
  context.rows = chain;
  context.patient = {hastaId:99, hastaGelisId:13, birimSevkId:4, errors:[]};
  run(`apiJson = async (url, options) => {
    const scope = JSON.parse(options.filter)[0].property;
    if (scope !== 'hastaGelis.hasta.id') throw Error('Unsupported field');
    return {data:rows};
  }`);
  await run('fetchAdmissionHistory(patient)');
  assert.equal(context.patient.yatis, '10.10.2026 10:00');
  assert.equal(context.patient.admissionHistoryResolved, true);
  assert.equal(context.patient.errors.length, 0);
  count++; console.log('PASS Admission fetch tolerates unsupported fallback fields');
  run(`apiJson = async (url, options) => {
    if (url !== '/Hasta/HastaGecmis/getSevkList') throw Error('Unexpected fallback');
    const filters = JSON.parse(options.filter);
    if (filters[1].property !== 'tumHastane' || filters[1].value !== 1) throw Error('Missing FONET filter');
    return {data:rows, success:'true', total:rows.length};
  }`);
  context.patient = {hastaId:99, hastaGelisId:13, birimSevkId:4, errors:[]};
  await run('fetchAdmissionHistory(patient)');
  assert.equal(context.patient.yatis, '10.10.2026 10:00');
  assert.equal(context.patient.errors.length, 0);
  count++; console.log('PASS Uses the live FONET history endpoint and filters');

  context.patient = {hastaId:99, hastaGelisId:13, birimSevkId:4, yatis:'21.10.2026', errors:[]};
  run(`apiJson = async () => ({data:[], success:'true'})`);
  await run('fetchAdmissionHistory(patient)');
  assert.equal(context.patient.admissionHistoryResolved, undefined);
  assert.ok(context.patient.errors[0].includes('İlk yatış doğrulanamadı'));
  count++; console.log('PASS Empty admission response is reported instead of silently treated as success');

  context.patient = {hastaGelisId:13, admissionHistory:[{hastaGelis:{id:12}},{hastaGelis:{id:13}}]};
  run(`consultAnswerText = x => x.answer || '';
    apiJson = async url => ({data:url.includes('/12/')
      ? [{id:1, birimSevk:{sevkTarihi:'06.10.2026', birim:{adi:'Nefroloji'}}, answer:'Önceki geliş yanıtı'}]
      : [{id:1, birimSevk:{sevkTarihi:'06.10.2026', birim:{adi:'Nefroloji'}}},
          ...Array.from({length:55}, (_,i)=>({id:i+2, birimSevk:{sevkTarihi:'20.10.2026', birim:{adi:'Kons'}}}))]})`);
  await run('fetchConsults(patient)');
  assert.equal(context.patient.consults.length, 56);
  assert.equal(context.patient.consults.find(x=>x.id===1).answer, 'Önceki geliş yanıtı');
  count++; console.log('PASS All episode visits are queried, duplicate answers retained, and 50-row truncation removed');
  run(`state.active=true; state.patientRefreshAt={}; state.endpointFailures={}; state.metrics={cycles:3,requests:0,errors:0};
    notifyChanges=()=>{}; scheduleRender=()=>{};
    fetchOrders=async()=>{}; fetchLabs=async()=>{throw Error('HTTP 503')};`);
  context.patient = {key:'retry-test',lastFailedLabels:['Lab','Order'],sectionErrors:{Lab:'Lab: eski hata',Order:'Order: eski hata'}};
  await run(`refreshPatientDetails(patient, false, true, ['Order'])`);
  assert.deepEqual(Array.from(context.patient.lastFailedLabels), ['Lab']);
  await run(`refreshPatientDetails(patient, false, true, ['Lab'])`);
  assert.equal(context.patient.sectionErrors.Lab, 'Lab: HTTP 503');
  run(`fetchLabs=async()=>{}`);
  await run(`refreshPatientDetails(patient, false, true, ['Lab'])`);
  assert.equal(context.patient.lastFailedLabels.length, 0);
  assert.equal(context.patient.errors.length, 0);
  count++; console.log('PASS Partial retries preserve unresolved sections and clear only successfully recovered errors');
  const intervalCallbacks = new Map();
  const listeners = new Set();
  let intervalId = 0;
  context.performance = {now:()=>0};
  context.setTimeout = fn=>{fn();return 1;};
  context.window = {setTimeout:context.setTimeout,clearTimeout:()=>{},
    setInterval:fn=>{intervalCallbacks.set(++intervalId,fn);return intervalId;},
    clearInterval:id=>intervalCallbacks.delete(id)};
  context.document = {addEventListener:(name,fn)=>listeners.add(fn),removeEventListener:(name,fn)=>listeners.delete(fn)};
  run(`Object.assign(state,{active:true,busy:false,bootstrapStarted:false,bootstrapComplete:false,
    monitor:null,visibilityHandler:null,patients:[{key:'once',hastaId:1}],pausedKeys:[],metrics:{cycles:0}});
    collectServicePatients=()=>{}; pageIsHidden=()=>false; scheduleRender=()=>{};
    var scanCalls=0;
    refreshPatientDetails=async()=>{scanCalls++;return scanCalls===1 ? ['Lab'] : [];};`);
  await run('bootstrapFullRefresh()');
  assert.equal(run('scanCalls'),2);
  assert.equal(run('state.metrics.cycles'),1);
  assert.equal(run('state.bootstrapComplete'),true);
  assert.equal(run('state.metrics.nextCycleAt'),0);
  assert.equal(intervalCallbacks.size,0);
  await run('refreshAllDetails(false)');
  assert.equal(run('scanCalls'),2);
  count++;console.log('PASS Startup scans once, retries failed sections once, and does not start periodic scanning');
  run(`refreshPatientDetails=async()=>{scanCalls++;await refreshAllDetails(true,'manual');return [];};`);
  await run(`refreshAllDetails(true,'manual')`);
  assert.equal(run('scanCalls'),3);
  assert.equal(run('state.metrics.cycles'),2);
  assert.equal(run('state.pendingForceRefresh'),false);
  count++;console.log('PASS Refresh clicks during a scan do not queue another full scan');
  run('startAutoMonitor()');
  assert.equal(intervalCallbacks.size,1);
  await [...intervalCallbacks.values()][0]();
  assert.equal(run('scanCalls'),4);
  run('stopAutoMonitor()');
  assert.equal(intervalCallbacks.size,0);
  assert.equal(listeners.size,0);
  assert.equal(run('state.metrics.nextCycleAt'),0);
  await run(`refreshAllDetails(false,'visible')`);
  assert.equal(run('scanCalls'),4);
  run(`aoeReadiness=()=>({ready:false,total:1,loading:0,failures:1});`);
  assert.equal(await run('aoeEnsureReady()'),true);
  assert.equal(run('scanCalls'),4);
  count++;console.log('PASS Optional auto monitoring can be stopped and exporting partial results does not restart scanning');
  console.log(`${count} regression groups passed`);
}
integration().catch(error => { console.error(error); process.exitCode = 1; });
