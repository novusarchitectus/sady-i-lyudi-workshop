const stage = document.querySelector('#stage');
const drawer = document.querySelector('#drawer');
const paging = document.querySelector('#paging');
const imagePath = name => 'assets/' + name + (name.includes('.') ? '' : '.webp');
const routeNames = Object.keys(routes);
const ordered = routeNames.flatMap(color => routes[color].steps.map(step => ({color, ...step})));
let current, accrued = 0, wheelTime = 0, locked = false, opener;
let transitionCount = 0, transitioning = false, resetTimer, completionTimer;
const wheelThreshold = 480;
const oldSteps = {
 lake: 'qgis', 'site-project': 'qgis', 'qgis-plugin': 'qgis', 'qgis-client': 'qgis',
 'model-check': 'lu-dattilo',
 heights: 'terrain-transfer', revit: 'lu-dattilo',
 'revit-client': 'lu-dattilo', detail: 'landscape'
};
function link(key) {
 const [label,url] = links[key];
 return '<a class="link" target="_blank" rel="noopener" href="'+url+'">'+label+'</a>';
}
function choice(color) {
 const route = routes[color];
 return '<div class="choice '+color+'"><span class="handScene"><img class="hand" alt="" src="assets/palm-'+(color==='red'?'left':'right')+'.svg?v=3"><a class="pillTrigger" aria-label="'+route.name+' — '+route.subtitle+'" href="#'+route.steps[0].id+'"><span class="pill"><img class="montage" data-src="assets/'+color+'-montage.gif" alt="" aria-hidden="true"></span></a></span></div>';
}
const home = '<section class="home" aria-label="Выбери красную или синюю капсулу"><div class="choices">'+choice('red')+choice('blue')+'</div></section>';
function art(s){
 if(s.image) {
  const image = '<img class="photo" src="'+imagePath(s.image)+'" alt="'+s.caption+'">';
  return s.fullImage ? '<a class="fullImage" target="_blank" rel="noopener" href="'+imagePath(s.image)+'" aria-label="Открыть изображение целиком">'+image+'</a>' : image;
 }
 switch(s.art){
 case 'flow': return '<dl class="toolRoles"><dt>'+link('codex')+'</dt><dd>Даём задание</dd><dt>'+link('qgis')+'</dt><dd>Берём берег и высоты</dd><dt>'+link('revit')+'</dt><dd>Собираем модель</dd></dl>';
 case 'prompt': return '<div class="promptCard"><span class="eyebrow">Запрос в Codex</span><p>'+s.sample+'</p><button class="copyPrompt">Скопировать запрос</button><span class="copyStatus" role="status"></span></div>';
 case 'checks': return '<table class="heightCheck" aria-label="Высоты одних и тех же точек"><thead><tr><th scope="col">Точка</th><th scope="col">QGIS, м</th><th scope="col">Revit, м</th></tr></thead><tbody><tr><th scope="row">1</th><td>2,665</td><td>2,665</td></tr><tr><th scope="row">2</th><td>5,723</td><td>5,723</td></tr><tr><th scope="row">3</th><td>5,957</td><td>5,957</td></tr></tbody></table>';
 case 'pair': return '<div class="pair"><img alt="Белая модель" src="'+imagePath('model')+'"><img alt="Снимок местности" src="'+imagePath('satellite')+'"></div>';
 case 'states': return '<div class="stateExample"><div class="stateTabs" role="group" aria-label="Состояние территории"><button data-state="existing-state.png" aria-pressed="true">Исходное состояние</button><button data-state="renewed-state.png" aria-pressed="false">После благоустройства</button></div><a class="stateImage" target="_blank" rel="noopener" href="'+imagePath('existing-state.png')+'" aria-label="Открыть изображение целиком"><img src="'+imagePath('existing-state.png')+'" alt="Исходное состояние территории"></a></div>';
 }
}
function navigate(offset){
 if(transitioning)return;
 const idx=ordered.indexOf(current)+offset;
 location.hash=idx<0 || idx>=ordered.length?'start':ordered[idx].id;
}
function resetWheel(){
 clearTimeout(resetTimer);
 accrued=0;
 updateWheel();
}
function updateWheel(){
 const fraction=Math.min(1,Math.abs(accrued)/wheelThreshold);
 document.documentElement.style.setProperty('--wheel',fraction);
 document.querySelector('.scrollMeter')?.setAttribute('aria-valuenow',Math.round(fraction*100));
 const label=document.querySelector('.scrollLabel');
 if(label)label.textContent=accrued<0?'Предыдущий шаг':'Следующий шаг';
}
async function changeScreen(){
 const sequence=++transitionCount;
 transitioning=true;
 clearTimeout(completionTimer);
 const old=stage.firstElementChild;
 const requested=oldSteps[location.hash.slice(1)] || location.hash.slice(1);
 const nextIndex=ordered.findIndex(step=>step.id===requested);
 const direction=nextIndex<ordered.indexOf(current)?-1:1;
 if(old){
  const exit=old.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY('+(-direction*26)+'px)'}],{duration:190,easing:'ease-in',fill:'forwards'});
  await exit.finished.catch(()=>{});
 }
 if(sequence!==transitionCount)return;
 render();
 const enter=stage.firstElementChild.animate([{opacity:0,transform:'translateY('+(direction*34)+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'cubic-bezier(.2,.75,.2,1)'});
 await enter.finished.catch(()=>{});
 if(sequence===transitionCount){
  transitioning=false;
  stage.focus({preventScroll:true});
 }
}
function render(){
 closePanel();
 stopFilm();
 const requested=location.hash.slice(1);
 const id=oldSteps[requested] || requested;
 if(id!==requested)history.replaceState(null,'','#'+id);
 current=ordered.find(s=>s.id===id);
 document.body.dataset.color=current?.color || '';
 document.title=(current?.title || 'Сады и люди')+' · Воркшоп';
 stage.innerHTML=home;
 if(current){
  const s=current, route=routes[s.color];
  const index=route.steps.findIndex(step=>step.id===s.id)+1;
  stage.innerHTML='<section class="step"><div class="copy"><div class="eyebrow">'+route.name+' · '+index+' / '+route.steps.length+'</div><h1>'+s.title+'</h1><p>'+s.text+'</p><div class="stepLinks">'+(s.links || []).map(link).join('')+'</div></div><figure><div class="visual">'+art(s)+'</div>'+(s.caption?'<figcaption>'+s.caption+'</figcaption>':'')+'</figure></section>';
  stage.querySelector('.copyPrompt')?.addEventListener('click',async()=>{
   const status=stage.querySelector('.copyStatus');
   try{await navigator.clipboard.writeText(s.sample);status.textContent='Скопировано'}
   catch{status.textContent='Выдели текст запроса и скопируй его'}
  });
  stage.querySelectorAll('[data-state]').forEach(button=>button.addEventListener('click',()=>{
   const image=stage.querySelector('.stateImage img');
   const anchor=stage.querySelector('.stateImage');
   image.src=imagePath(button.dataset.state);
   image.alt=button.textContent;
   anchor.href=image.src;
   stage.querySelectorAll('[data-state]').forEach(item=>item.setAttribute('aria-pressed',item===button));
  }));
 }else{
  stage.querySelectorAll('.choice').forEach(el=>{
   const pill=el.querySelector('.pillTrigger');
   pill.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')startFilm(el)});
   pill.addEventListener('pointerleave',stopFilm);
   pill.addEventListener('focus',()=>startFilm(el));
   pill.addEventListener('blur',stopFilm);
  });
 }
 paging.innerHTML=(current?'<button id="prev" aria-label="Предыдущий шаг">‹</button>':'')+'<div class="scrollControl"><span class="scrollLabel">Следующий шаг</span><div class="scrollMeter" role="progressbar" aria-label="Прокрутка до следующего шага" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div><button id="next">'+(current===ordered.at(-1)?'К началу':'Дальше')+'</button>';
 document.querySelector('#prev')?.addEventListener('click',()=>navigate(-1));
 document.querySelector('#next')?.addEventListener('click',()=>navigate(1));
 resetWheel(); stage.scrollTop=0;
}
function stopFilm(){
 document.body.classList.remove('watching');
 stage.querySelectorAll('.playing').forEach(el=>{
  el.classList.remove('playing');
  el.querySelector('.montage').removeAttribute('src');
 });
}
function startFilm(el){
 if(el.classList.contains('playing'))return;
 stopFilm();
 el.classList.add('playing');document.body.classList.add('watching');
 const montage=el.querySelector('.montage');
 montage.src=montage.dataset.src;
}
function showPanel(files){
 stopFilm();opener=document.activeElement;
 document.querySelector('#panelTitle').textContent=files?'Материалы':'Содержание';
 const panel=document.querySelector('#panelBody');
 if(files){
  panel.innerHTML='<h3>Для работы с рельефом</h3><p class="fileNote">На показе используем Codex, QGIS 3.44 и Revit 2026. Для повторения понадобятся модель здания в Revit, контур участка и данные высот.</p>'+['codex','qgis','revit','map','heights'].map(link).join('')+
   '<h3>Плагины для работы через Codex</h3><p class="fileNote">На демонстрационном ноутбуке оба плагина уже подключены. Для Revit нужен выпуск под ваш год программы.</p>'+['qplug','qhelp','rplug','rhelp'].map(link).join('')+
   '<h3>Для визуализации</h3><p class="fileNote">В архиве два изображения для Leonardo.Ai — вид белой модели и спутниковый снимок.</p>'+link('kit')+link('leo')+
   '<h3>Подробнее о рельефе</h3>'+link('lesson')+'<p class="fileNote">Для урока нужен доступ к курсу автора.</p>';
 }else{
  panel.innerHTML='<a href="#start">Выбор направления</a>'+routeNames.map(c=>'<h3 class="'+c+'">'+routes[c].name+'</h3>'+routes[c].steps.map(s=>'<a '+(current?.id===s.id?'aria-current="step"':'')+' href="#'+s.id+'">'+s.title+'</a>').join('')).join('');
 }
 drawer.showModal();drawer.scrollTop=0;
}
function closePanel(){if(drawer.open)drawer.close()}
drawer.addEventListener('close',()=>opener?.focus({preventScroll:true}));
drawer.addEventListener('click',e=>{if(e.target===drawer || e.target.matches('a[href^="#"],.close'))closePanel()});
document.querySelector('#files').onclick=()=>showPanel(true);
document.querySelector('#contents').onclick=()=>showPanel(false);
window.addEventListener('hashchange',changeScreen);
window.addEventListener('keydown',e=>{
 if(drawer.open || e.target.matches('input') || e.altKey || e.ctrlKey || e.metaKey)return;
 if(['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)){
  e.preventDefault();navigate(['ArrowUp','PageUp'].includes(e.key)?-1:1);
 }
});
window.addEventListener('wheel',e=>{
 if(drawer.open||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.deltaY===0)return;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(stage.scrollHeight>stage.clientHeight+2 && (delta>0?stage.scrollTop+stage.clientHeight<stage.scrollHeight-2:stage.scrollTop>1))return;
 e.preventDefault();
 const now=performance.now();
 if(now-wheelTime>280 && !transitioning)locked=false;
 wheelTime=now;
 if(locked||transitioning)return;
 clearTimeout(resetTimer);
 if(Math.sign(delta)!==Math.sign(accrued))accrued=0;
 accrued+=Math.sign(delta)*Math.min(120,Math.abs(delta));
 updateWheel();
 if(Math.abs(accrued)>=wheelThreshold){
  locked=true;
  completionTimer=setTimeout(()=>navigate(Math.sign(accrued)),160);
 }else{
  resetTimer=setTimeout(resetWheel,2200);
 }
},{passive:false});
render();
