const $ = selector => document.querySelector(selector);
const projects = {
  flowmap: ['FlowMap-Trade-Terminal',
    'Emir defterindeki likiditenin zaman içinde nasıl değiştiğini ısı haritasında gösterir. İşlem baloncuklarıyla gerçekleşen alım satımları takip edebilir, kaydettiğiniz seansı yeniden oynatabilirsiniz.',
    'See how liquidity shifts across the order book on a heatmap. Follow executed trades as bubbles and replay recorded sessions to examine a move in detail.'],
  showme: ['showMe',
    'Şirket bilançolarını, ekonomik takvimi ve haberleri tek bir masaüstü terminalinde toplar. Piyasayı farklı zaman aralıklarında tarayabilir, portföyünüzdeki varlıkların birlikte nasıl hareket ettiğini inceleyebilirsiniz.',
    'Explore financial statements, economic releases and news in one desktop terminal. Scan markets across timeframes and examine how assets in your portfolio move together.'],
  panoptes: ['Panoptes',
    'Hisse senetlerini, borsa yatırım fonlarını ve kripto varlıkları web ve Windows üzerinde inceleyin. Fiyat grafiklerine göstergeler ekleyebilir, kendi çizimlerinizi yapabilir ve farklı zaman aralıkları arasında geçiş yapabilirsiniz.',
    'Study equities, ETFs and crypto on the web or Windows. Add indicators, annotate price charts and switch between timeframes.'],
  awareness: ['awareness',
    'Herkese açık web arşivlerinden ve RSS akışlarından gelen metinleri bilgisayarınızda aranabilir bir arşive dönüştürür. Bir konunun hangi kaynaklarda, ne zaman ve ne sıklıkta geçtiğini araştırabilirsiniz.',
    'Turn public web archives and RSS feeds into a searchable local collection. Trace when a topic first appeared, which sources covered it and how often it came up.'],
  prizma: ['Prizma',
    'Bir model yeni bir görev öğrenirken eski bilgilerini nasıl koruyabilir? Prizma, sürekli öğrenme, dizi modelleri ve bellek üzerine küçük ölçekli deneylerle bu soruyu araştırır. Kod, karşılaştırmalar ve deneylerin sınırları birlikte yayımlanır.',
    'How can a model learn a new task while retaining earlier knowledge? Prizma explores continual learning, sequence models and memory through small-scale experiments, with code, comparisons and limitations published together.'],
  about: ['', 
    'Entropy, Nazmi Efe Armutcu’nun beş açık kaynak projesini bir araya getiriyor. FlowMap, ShowMe ve Panoptes piyasaları farklı açılardan inceliyor. Awareness web metinlerini araştırmaya açarken Prizma, öğrenme ve bellek üzerine deneylere odaklanıyor.',
    'Entropy brings together five open-source projects by Nazmi Efe Armutcu. FlowMap, ShowMe and Panoptes explore financial markets from different angles. Awareness makes web archives searchable, while Prizma investigates learning and memory.']
};
const dialog = $('dialog');
let english = false;
const t = (tr,en) => english ? en : tr;
function describe(id) {
  const [repo,tr,en] = projects[id];
  const item = document.querySelector('[data-id="'+id+'"]');
  $('#title').textContent = item ? item.querySelector('h3').textContent : t('Entropy hakkında','About Entropy');
  $('dialog img').src = (item || $('.brand')).querySelector('img').src;
  $('dialog p').textContent = t(tr,en);
  const actions = $('.actions');
  actions.replaceChildren();
  function link(label,url) {
    const el = document.createElement('a');
    el.textContent = label;
    el.href = url;
    el.target = '_blank';
    el.rel = 'noopener';
    el.append($('.project svg').cloneNode(true));
    if (!actions.childElementCount) el.className='primary';
    actions.append(el);
  }
  if (item && !item.href.includes('github.com')) link(t('Siteye git','Open website'),item.href);
  link(repo ? t('Kaynak kodu','Source code') : 'GitHub', $('.gh').href+(repo?'/'+repo:''));
  dialog.showModal();
}
for (const el of document.querySelectorAll('.project,#about')) {
  el.addEventListener('click', event => {
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault();
    describe(el.dataset.id || 'about');
  });
}
dialog.addEventListener('click', e => {
  if(e.target!==dialog) return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
});
for(const el of document.querySelectorAll('.mode button')) el.onclick = () => {
  $('.shelf').classList.toggle('rows',el.id==='list');
  for (const button of document.querySelectorAll('.mode button')) button.setAttribute('aria-pressed',button===el);
};
function setLanguage(en) {
  english = en;
  document.documentElement.lang=t('tr','en');
  document.title='Entropy — '+t('Projeler','Projects');
  for (const el of document.querySelectorAll('[data-en]')) {
    el.dataset.tr ??= el.textContent;
    el.textContent=t(el.dataset.tr,el.dataset.en);
  }
  $('#language span').textContent=t('EN','TR');
  $('#language').lang=t('en','tr');
  $('#language').ariaLabel=t('English','Türkçe');
  $('#close').ariaLabel=t('Kapat','Close');
  $('#grid').title=$('#grid').ariaLabel=t('Izgara görünümü','Grid view');
  $('#list').title=$('#list').ariaLabel=t('Liste görünümü','List view');
}
setLanguage(new URLSearchParams(location.search).get('lang')==='en');
$('#language').onclick=()=>{
  setLanguage(!english);
  const url=new URL(location.href);
  if(english) url.searchParams.set('lang','en'); else url.searchParams.delete('lang');
  try {history.replaceState(null,'',url)} catch {}
};
