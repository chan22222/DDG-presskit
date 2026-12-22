'use strict';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const steam = 'https://store.steampowered.com/app/5863380/';
const email = 'master@saltvinegar.kr';
const icons = {
  down:'<path d="m5 9 7 7 7-7"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h.5"/>',
  left:'<path d="m14.5 5-7 7 7 7"/>', right:'<path d="m9.5 5 7 7-7 7"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>', link:'<path d="M5.5 18.5 18 6M6.5 6H18v11.5"/>',
  play:'<path d="M6.5 4.6c0-1.3 1.2-1.8 2.15-1.2l12 7.4a1.4 1.4 0 0 1 0 2.4l-12 7.4c-.95.6-2.15.1-2.15-1.2Z" fill="currentColor" stroke="none"/>',
  expand:'<path d="M4 10V4h6M4 14v6h6M14 4h6v6M14 20h6v-6"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  steam:'<g fill="currentColor" stroke="none"><path d="M12 1a11 11 0 0 0-10.94 9.84l5.9 2.44a3.2 3.2 0 0 1 1.94-.59l2.62-3.79a4.32 4.32 0 1 1 4.34 4.37l-3.74 2.67a3.28 3.28 0 0 1-6.47.75L1.5 15A11 11 0 1 0 12 1Z"/><circle cx="15.84" cy="8.95" r="2.04"/><path d="m7 17.05 1.13.46a1.92 1.92 0 0 0 1.5-3.53l-1.15-.49a2.47 2.47 0 1 1-1.48 3.56Z"/></g><circle cx="15.84" cy="8.95" r="3.32" stroke-width="1.17"/>'
};
const ico = name => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
let artType = 'steam';
let slide = 0, track = [], selected = 0, toastTimeout, restoreFocus;
const t = (ko,en) => lang==='ko' ? ko : en;
const size = n => n < 1e6 ? Math.round(n/1000)+' KB' : (n/1e6).toFixed(1)+' MB';
const pad = n => String(n).padStart(2,'0');
const duration = n => Math.floor(Math.round(n)/60)+':'+pad(Math.round(n)%60);
const zipHref = id => bundles[id].file;
const isVideo = id => files[id].file.endsWith('.mp4');
const title = () => t('땃쥐','Sengi');
const view = $('#viewer');

const shorts = ['showreel-vertical','photo','friends','raft','carpool','flight'];
const screens = ['shot1','shot2','shot3','shot4','shot5','shot6','shot7'];
const all = Object.keys(files);
const localized = all.filter(id=>files[id].kind==='info').map(id=>files[id].lang);
let edition = lang==='ko' ? 'koreana':'english';
let coverLang=lang, aspect='wide', motion='gameplay';
const art={
  steam:all.filter(id=>files[id].kind && files[id].kind!=='info'),
  logos:['ko-white','ko-black','en-white','en-black',...all.filter(id=>files[id].kind==='logo')],
  covers:all.filter(id=>files[id].variant),
  characters:['ttat','jwi','pals','duo'],
  'key-art':['forest','sky','balloon','art-koreana','art-english','portrait','poster-koreana','poster-english'],
  gif:all.filter(id=>files[id].group)
};
const navigation = () => ({
  about:t('게임 소개','Overview'), videos:t('영상','Videos'),screens:t('스크린샷','Screenshots'),
  art:t('자료실','Media library'),contact:t('문의','Contact')
});
const groupNames = () => ({
  steam:t('스팀 커버','Steam artwork'),logos:t('투명 로고','Logos'),covers:t('영상 커버','Video covers'),
  characters:t('캐릭터 누끼','Cutouts'),'key-art':t('키 아트','Key art'),gif:'GIF'
});
const motionNames=()=>({
  gameplay:t('모험','Adventure'),friends:t('친구와 장난치기','Mischief'),banner:t('배너','Banners'),
  sticker:t('투명 스티커','Stickers')
});
const countFor = id=>id==='steam'?localized.length:art[id].length;
function label(id){
  const file=files[id];
  if(file?.kind==='logo')return file.native+' · '+file[lang];
  if(file?.variant)return file[lang]+' · '+file.variant;
  if(file?.[lang])return file[lang];
  const names = {
    'showreel-vertical':t('한 입의 대가','One bite too many'),
    showreel:t('한 입의 대가','One bite too many'),
    'trailer-vertical':t('공식 트레일러','Official trailer'),
    'flight-wide':t('기러기 막차','Last flight'),
    'raft-wide':t('배가 왜 안 가지?','Why aren’t we moving?'),
    trailer:t('공식 트레일러','Official trailer'),photo:t('야, 사진 한 장만!','Get my good side!'),
    friends:t('친구가 떨어진다!','Your friend’s falling!'), raft:t('배가 왜 안 가지?','Why aren’t we moving?'),
    carpool:t('차 한 대. 운전자는 둘.','One car. Two drivers.'),flight:t('기러기 막차','Last flight'),
    ttat:t('땃','Tta'),jwi:t('쥐','Jwi'),pals:t('마주 본 두 친구','Face to face'),duo:t('공중의 땃과 쥐','Tta & Jwi in flight'),
    'ko-white':t('한글 · 흰색','Korean · White'),'ko-black':t('한글 · 검정','Korean · Black'),
    'en-white':t('영문 · 흰색','English · White'),'en-black':t('영문 · 검정','English · Black'),
    forest:t('숲에서 만난 두 친구','Forest portrait'),sky:t('구름 위로','Above the clouds'),
    balloon:t('열기구와 함께','Up and away'),
    portrait:t('숲속 초상','A quiet moment'),'art-koreana':t('메인 이미지 · 한글','Key visual · Korean'),'art-english':t('메인 이미지 · 영문','Key visual · English'),
    'poster-koreana':t('포스터 · 한글','Poster · Korean'),'poster-english':t('포스터 · 영문','Poster · English')
  };
  const screenNames=t(['구름 위의 연','동굴 폭포','웜뱃 댄스 시험','기러기 비행','화성행 로드스터','절벽 건너기','화성의 진자'],
    ['Kites above the clouds','Cave waterfall','Wombat dance exam','Goose flight','Roadster to Mars','Crossing the cliff','Martian pendulums']);
  if (screens.includes(id)) return screenNames[screens.indexOf(id)];
  return names[id.replace(/-(ko|en)$/,'')];
}
const paragraphs = () => t([
  '수상한 열매를 먹고 코가 치즈처럼 늘어나 버린 코끼리땃쥐 두 마리. 땃과 쥐는 코를 되돌릴 단서를 찾아 숲 바닥에서 화성까지 모험을 떠납니다.',
  '나뭇가지에 코를 걸고 몸을 휘두르세요. 반대편에 닿기엔 조금 모자란다면, 먼저 건넌 친구에게 코를 걸어 보세요.'
],[
  'Two elephant shrews take one bite each of a strange fruit. Now their noses stretch like melted cheese. Tta and Jwi set off from the forest floor in search of a cure. The trail leads all the way to Mars.',
  'Hook your nose onto a branch and swing across. A little short of the ledge? Grab the friend who made it there first.'
]);
const facts = () => [
  [t('개발사','Developer'),'Salt&amp;Vinegar'],
  [t('플랫폼','Platform'), t('PC (Windows) · Steam','Windows PC · Steam')],
  [t('플레이 인원','Players'), t('1~2인 · 온라인 협동, 로컬 분할 화면, 솔로','1–2 · Online co-op, local split-screen, solo')]
];
function download(id, text='', svg=false){
  const file = files[id];
  const hint = label(id)+' · '+(isVideo(id)?ratio(id)+' · ':'')+(svg?'SVG':file.file.split('.').pop().toUpperCase()+' · '+size(file.size))+' '+t('다운로드','download');
  return `<a class="download ${text?'named':''}" download href="${svg?file.svg:file.file}" title="${hint}" aria-label="${hint}">${text}${ico('download')}</a>`;
}
function groupLink(id,full=false){
  const copy = full?t('프레스킷 다운로드','Download press kit'):id==='steam'?t('17개 언어 전체','All 17 languages'):
    id.startsWith('gif-')?t('이 분류 받기','Get this set'):t('모두 받기','Download all');
  const info = 'ZIP · '+size(bundles[id].size);
  return `<a class="${full?'primary':'textlink'}" download href="${zipHref(id)}" title="${full?t('이미지, 로고, 게임 정보 · ','Artwork, logos, game information · '):''}${info}">${copy}${ico('download')}${full?'':'<small>'+info+'</small>'}</a>`;
}
function steamLink(){
  return `<a class="outline" href="${steam}" target="_blank" rel="noopener">${t('Steam에서 보기','View on Steam')}${ico('link')}</a>`;
}
function poster(id){
  return files[id].thumb || files[id].svg || 'preview/'+id+'.webp';
}
// Ambient gameplay stops when off screen or while a clip is playing.
const ambient=$('#ambient');
const quiet=matchMedia('(prefers-reduced-motion: reduce), (max-width: 940px)');
let paused=false, inView=true, unavailable=false;
function syncAmbient(){
  const button=$('#motion');
  const show=slide===0 && !quiet.matches && !navigator.connection?.saveData && !unavailable;
  if(button) {
    button.hidden=!show;
    button.innerHTML=ico(paused?'play':'pause');
    button.setAttribute('aria-label',paused?t('배경 재생','Play background'):t('배경 일시정지','Pause background'));
  }
  if(!show || paused || !inView || view.open || document.hidden){
    ambient.pause();
    if (!show) ambient.classList.remove('ready');
    return;
  }
  if(!ambient.hasAttribute('src'))ambient.src='preview/clearing.mp4';
  ambient.play().catch(err=>{if(err.name!=='AbortError'){paused=true;syncAmbient()}});
}
ambient.addEventListener('playing',()=>ambient.classList.add('ready'));
ambient.addEventListener('error',()=>{unavailable=true;syncAmbient()});
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;syncAmbient();
}).observe($('#top'));
document.addEventListener('visibilitychange',syncAmbient);
quiet.addEventListener('change',syncAmbient);
function makeNav(){
  $('#menu').innerHTML=Object.entries(navigation()).map(([key,name])=>`<a href="#${key}">${name}</a>`).join('');
  $('#language').value=lang;
  const markLang=t('en','ko');
  $('.brand .light').src=files[markLang+'-white'].svg;
  $('#langLabel').textContent=t('한국어','English');
  $('.menuToggle').setAttribute('aria-label',t('메뉴','Menu'));
  $('#wordmark').src=files[lang+'-white'].svg;
  $('#wordmark').alt=title();
  $('#top').setAttribute('aria-label',title());
  $('#tagline').textContent=t('코가 늘어난 두 친구의 2인 협동 로프 액션 플랫포머','A co-op platformer about two friends with stretchy noses');
  $('.heroActions').innerHTML=groupLink('press-kit',true)+`<button data-view="trailer-${lang}">${t('트레일러 보기','Watch trailer')}${ico('play')}</button>`+steamLink();
  $('.pager').innerHTML=`<button id="motion" hidden></button><div class="pages" aria-live="polite"><span></span><i></i>${pad($$('.scene').length)}</div><button class="round" data-slide="-1" aria-label="${t('이전 배경','Previous artwork')}">${ico('left')}</button><button class="round" data-slide="1" aria-label="${t('다음 배경','Next artwork')}">${ico('right')}</button>`;
  changeScene(0);
}
function changeScene(step){
  const scenes=$$('.scene');
  slide=(slide+step+scenes.length)%scenes.length;
  const img=$('img',scenes[slide]);
  if (!img.hasAttribute('src')) img.src=img.dataset.src;
  scenes.forEach((e,i)=>e.classList.toggle('active',i===slide));
  $('.pages span').textContent=pad(slide+1);
  $('#top').dataset.scene=slide;
  syncAmbient();
}
// The four paired editions share a single entry in the media browser.
function formats(id){
  return [id,files[id].alternate].filter(Boolean);
}
const ratio=id=>files[id].width>files[id].height?'16:9':'9:16';
function showVideos(){
  $('#videos').innerHTML=`<div class="heading"><h2>${t('쇼릴과 쇼츠','Showreel & Shorts')}</h2><span class="spec">1080p · 60 fps</span></div>
    <div class="grid vertical">${shorts.map(id=>filmCard(id)).join('')}</div>`;
}
function filmCard(id,main=false){
  const key=id+'-'+lang, f=files[key];
  return `<article id="${id}" class="film ${main?'trailer':''}">
    <button class="media" data-view="${key}" aria-label="${t('재생','Play')} · ${label(key)}">
      <img src="${main?poster('sky'):poster(key)}" alt="" ${main?'':'loading="lazy"'}>
      <span class="play">${ico('play')}</span><time>${duration(f.seconds)}</time>
    </button>
    <div class="meta"><h3>${label(key)}</h3><div class="filmDownloads">${formats(key).map(k=>download(k,ratio(k))).join('')}</div></div>
  </article>`;
}
function ratioChoice(id){
  if(!files[id].alternate)return '';
  const options=formats(id).sort((a,b)=>files[b].width-files[a].width);
  return `<div class="choices ratio" role="group" aria-label="${t('화면 비율','Aspect ratio')}">${options.map(k=>
    `<button data-ratio="${k}" aria-pressed="${k===id}">${ratio(k)}</button>`).join('')}</div>`;
}
function pictureCard(id,kind){
  const f=files[id], shot=kind==='screens';
  const variant=(f.svg?' logo':'')+(id.endsWith('-white')?' onBlack':'')+(kind==='characters'?' cutout':'')+
    (f.kind?' '+f.kind+(f.kind==='logo'?' onBlack':''):'')+(f.group?' '+f.group:'');
  const gif=!!f.group;
  const format=f.variant?'JPG':gif?'GIF':'PNG';
  const name=label(id);
  const titleText=f.kind==='logo'?(kind==='localized'?f.native:f[lang]):f.variant?f[lang]:name;
  const note=f.kind && f.kind!=='logo'?`<small>${f.width} × ${f.height}</small>`:'';
  return `<article class="picture${variant}">
    <button class="media" data-view="${id}" aria-label="${t('크게 보기','View')} · ${name}">
      <img loading="${kind==='characters'?'eager':'lazy'}" fetchpriority="low" src="${poster(id)}" alt="${name}">
      ${gif?'<span class="play">'+ico('play')+'</span><time>'+f.seconds.toFixed(1)+'s</time>':''}
      ${shot?'<span class="expand">'+ico('expand')+'</span>':''}
    </button>
    ${shot?download(id):`<div class="meta"><h3>${titleText}${f.variant?' <b>'+f.variant+'</b>':''}${note}</h3>${f.svg?download(id,'SVG',true):''}${download(id,format)}</div>`}
  </article>`;
}
function chooseFilter(name,options,active){
  return '<div class="choices">'+Object.entries(options).map(([key,text])=>
    `<button data-filter="${name}" data-value="${key}" aria-pressed="${active===key}">${text}</button>`).join('')+'</div>';
}
function gallery(ids,type){
  return `<div class="grid ${type}">${ids.map(id=>pictureCard(id,type)).join('')}</div>`;
}
function steamArt(){
  const info=files['steam-'+edition+'-info'];
  const options=localized.map(code=>{
    const item=files['steam-'+code+'-info'];
    return `<option value="${code}" ${code===edition?'selected':''}>${item.native} · ${item.title}</option>`;
  }).join('');
  const ids=art.steam.filter(id=>files[id].lang===edition);
  const shared=art.steam.filter(id=>files[id].lang==='shared');
  const pack=bundles['lang-'+edition];
  return `<div class="filters">
     <label class="edition"><span>${info.native}</span> <span class="localname">${info.title}</span>${ico('down')}
       <select id="edition" aria-label="${t('스팀 자료 언어','Steam asset language')}">${options}</select>
     </label>
     <div class="miniLinks">
       <a class="textlink" download href="${info.file}">${t('소개문','Description')} TXT ${ico('download')}</a>
       <a class="textlink" download href="${pack.file}">${info.native} ZIP ${ico('download')}</a>
     </div></div>
    ${gallery(ids,'steam-set')}
    <h3 class="subheading">${t('공용 배경','Shared backgrounds')}</h3>
    ${gallery(shared,'shared-art')}`;
}
function libraryContent(){
  if (artType==='steam')return steamArt();
  if (artType==='covers'){
    const ids=art.covers.filter(k=>files[k].lang===coverLang && (files[k].width>files[k].height)===(aspect==='wide'));
    return `<div class="filters">${chooseFilter('aspect',{wide:t('가로 16:9','Landscape 16:9'),tall:t('세로 9:16','Portrait 9:16')},aspect)}
      ${chooseFilter('language',{ko:'한국어',en:'English'},coverLang)}</div>
      ${gallery(ids,'covers '+aspect)}`;
  }
  if(artType==='gif'){
    const filtered=art.gif.filter(id=>files[id].group===motion);
    return `<div class="filters">${chooseFilter('motion',motionNames(),motion)}<a class="textlink" download href="${zipHref('gif')}">${t('스팀 소개용 7종','Steam selection · 7 GIFs')} ${ico('download')}</a></div>
      ${gallery(filtered,'gif '+motion)}`;
  }
  if(artType==='logos'){
    return gallery(art.logos.slice(0,4),'logos')+
     `<h3 class="subheading">${t('스팀 언어별 로고','Steam logos by language')}</h3>
      <p class="explain">${t('17개 언어로 제공하는 11종의 디자인입니다. 영어를 비롯한 6개 언어는 Sengi를, 중국어 간체와 번체는 小象鼩를 함께 씁니다.','11 designs for 17 languages. Six editions use Sengi, and both Chinese editions use 小象鼩.')} </p>
      ${gallery(art.logos.slice(4),'localized')}`;
  }
  return gallery(art[artType],artType);
}
function showArt(){
  const bundle=artType==='gif'?'gif-'+motion:artType;
  $('#art').innerHTML=`<div class="heading"><h2>${navigation().art}</h2>${groupLink(bundle)}</div>
    <div class="tabs" role="group" aria-label="${navigation().art}">${Object.entries(groupNames()).map(([id,name])=>`<button data-tab="${id}" aria-pressed="${id===artType}">${name}<span>${countFor(id)}${id==='steam'?t('개 언어',' langs'):''}</span></button>`).join('')}</div>
    ${libraryContent()}`;
}
function saveLibraryLink(){
  const url=new URL(location.href);
  for(const param of ['edition','group','covers','shape'])url.searchParams.delete(param);
  if(artType==='steam')url.searchParams.set('edition',edition);
  if(artType==='gif')url.searchParams.set('group',motion);
  if(artType==='covers'){
    url.searchParams.set('covers',coverLang);url.searchParams.set('shape',aspect);
  }
  url.hash=artType;
  try{history.replaceState(null,'',url)}catch{}
}
$('#art').addEventListener('change',event=>{
  if(event.target.id!=='edition')return;
  edition=event.target.value;
  showArt();saveLibraryLink();$('#edition').focus({preventScroll:true});
});
$('#art').addEventListener('click',event=>{
  const trigger=event.target.closest('[data-filter]');
  if(!trigger)return;
  const {filter,value}=trigger.dataset;
  if(filter==='language')coverLang=value;
  if(filter==='aspect')aspect=value;
  if(filter==='motion')motion=value;
  showArt();saveLibraryLink();
  $('[data-filter="'+filter+'"][aria-pressed=true]').focus({preventScroll:true});
});
function render(){
  document.documentElement.lang=lang;
  document.title=t('땃쥐 (Sengi) — 프레스킷','Sengi — Press Kit')+' | Salt&Vinegar';
  $('#skip').textContent=t('본문으로','Skip to content');
  makeNav();
  const names=navigation();
  $('#about').innerHTML=`
    <div class="details">
      <div class="heading"><h2>${names.about}</h2>
        <button class="textlink copy" data-copy="summary">${ico('copy')}${t('소개 복사','Copy text')}</button>
      </div>
      <div class="summary">${paragraphs().map(s=>'<p>'+s+'</p>').join('')}</div>
      <dl>${facts().map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </div>
    ${filmCard('trailer',true)}`;
  showVideos();
  $('#screens').innerHTML=`<div class="heading"><h2>${names.screens}</h2>${groupLink('screenshots')}</div>
    <div class="grid gallery">${screens.map(id=>pictureCard(id,'screens')).join('')}</div>`;
  showArt();
  $('#contact').innerHTML=`
    <div><h2>${t('취재 및 협업 문의','Press & partnerships')}</h2>
      <div class="mail"><a href="mailto:${email}">${email}</a><button data-copy="email" aria-label="${t('이메일 주소 복사','Copy email address')}">${ico('copy')}</button></div>
      <p>${t('직접 플레이한 게임 화면은 녹화, 방송, 공유 및 수익화가 가능합니다.','You may record, stream, share and monetize your own gameplay.')}</p>
    </div>
    <div class="package">${groupLink('press-kit',true)}
      <small>${t('17개 언어 소개문·로고, 캐릭터, 대표 이미지','17 languages, logos, characters and selected images')} · ${size(bundles['press-kit'].size)}</small>
      <a download href="assets/info/sengi-${lang}.txt" class="textlink">${ico('download')}${t('게임 정보만 받기','Game information')} <small>TXT</small></a>
    </div>`;
  $('footer .wrap').innerHTML=`<small>© Salt&amp;Vinegar</small><a href="#top">${t('맨 위로','Back to top')}${ico('up')}</a>`;
  onScroll();
}
function showItem(index,resume=null){
  selected=(index+track.length)%track.length;
  const id=track[selected], f=files[id], video=isVideo(id), titleText=label(id);
  const gif=art.gif.includes(id);
  const bigSrc=gif?f.file:poster(id);
  const main=video&&f.width>f.height;
  const kind=video?'MP4':gif?'GIF':f.variant?'JPG':'PNG';
  const step=track.length>1;
  ambient.pause();
  view.className=video&&!main?'portrait':'';
  view.innerHTML=`
    <div class="viewerBar"><span>${pad(selected+1)} &nbsp;/&nbsp; ${pad(track.length)}</span>
     <button class="dismiss" aria-label="${t('닫기','Close')}" autofocus>${ico('close')}</button></div>
    <div class="viewerBody">
      ${step?`<button class="round prev" data-offset="-1" aria-label="${t('이전','Previous')}">${ico('left')}</button>`:''}
      <div class="frame ${id.endsWith('-black')?'white':''}">
       ${video?`<video playsinline controls preload="metadata" poster="${id==='trailer-'+lang?poster('sky'):bigSrc}" src="${f.file}" aria-label="${titleText}"></video>`:`<img alt="${titleText}" src="${bigSrc}">`}
      </div>
      ${step?`<button class="round next" data-offset="1" aria-label="${t('다음','Next')}">${ico('right')}</button>`:''}
    </div>
    <div class="viewerFoot"><div><div class="movieTitle"><h3 id="viewTitle">${titleText}</h3>${video?ratioChoice(id):''}</div>
     <small>${f.width} × ${f.height} · ${video?duration(f.seconds)+' · ':''}${size(f.size)}</small></div>
     ${f.cover?`<a class="download named" href="${f.cover}" download title="${t('영상 표지 다운로드','Download cover')}" aria-label="${t('영상 표지 다운로드','Download cover')}">JPG${ico('download')}</a>`:''}
     ${f.svg?download(id,'SVG',true):''}${download(id,kind)}</div>`;
  if(!view.open) { document.body.classList.add('watching'); view.showModal(); }
  $('.dismiss',view).focus({preventScroll:true});
  if(video) {
    const player = $('video',view);
    if(resume){
      player.currentTime=resume.position;
      player.muted=resume.muted;
      player.volume=resume.volume;
      player.playbackRate=resume.speed;
      $('.ratio [aria-pressed=true]',view)?.focus({preventScroll:true});
    }
    if(!resume?.paused)player.play().catch(()=>{ /* Native controls remain available when autoplay is restricted. */ });
  } else if(!gif && !f.svg){
    const original=new Image(), img=$('img',view);
    original.onload=()=>{if(img.isConnected)img.src=f.file};
    original.src=f.file;
  }
}
function openMedia(button){
  restoreFocus=button;
  const id=button.dataset.view;
  track=isVideo(id) ? ['trailer',...shorts].map(x=>x+'-'+lang) : screens.includes(id)?screens:$$('#art [data-view]').map(el=>el.dataset.view);
  showItem(track.indexOf(id));
}
view.addEventListener('close',()=>{
  view.replaceChildren();syncAmbient();
  document.body.classList.remove('watching');
  restoreFocus?.focus({preventScroll:true});
});
view.addEventListener('click',e=>{
  const next=e.target.closest('[data-ratio]')?.dataset.ratio;
  if(next && next===files[track[selected]].alternate){
    const player=$('video',view);
    const resume={position:player.currentTime,paused:player.paused,muted:player.muted,volume:player.volume,speed:player.playbackRate};
    player.pause();
    track[selected]=next;
    showItem(selected,resume);
    return;
  }
  const go=e.target.closest('[data-offset]');
  if(go) showItem(selected+Number(go.dataset.offset));
  else if(e.target.closest('.dismiss')||e.target===view||e.target.classList.contains('viewerBody'))view.close();
});
let xStart=null;
view.addEventListener('touchstart',e=>{ xStart=e.touches.length===1 && e.target.matches('img')?e.touches[0].clientX:null; },{passive:true});
view.addEventListener('touchend',e=>{
 if(xStart===null)return;
 const dx=e.changedTouches[0].clientX-xStart;
 if(Math.abs(dx)>60)showItem(selected+(dx<0?1:-1));
 xStart=null;
},{passive:true});
function notify(s){
  const n=$('#notice'); n.textContent=s; n.classList.add('visible');
  clearTimeout(toastTimeout); toastTimeout=setTimeout(()=>n.classList.remove('visible'),2300);
}
async function copy(type) {
  const value=type==='email'?email:paragraphs().join('\n\n');
  try{
    await navigator.clipboard.writeText(value);
  }catch{
    const temp=document.createElement('textarea');temp.value=value;temp.className='sr-only';
    document.body.append(temp);temp.select();const ok=document.execCommand('copy');temp.remove();
    if(!ok) {window.prompt(t('복사할 내용','Copy this text'),value);return;}
  }
  notify(type==='email'?t('이메일 주소를 복사했습니다.','Email address copied.'):t('게임 소개를 복사했습니다.','Description copied.'));
}
function menu(open) {
  $('#masthead').classList.toggle('open',open);
  $('.menuToggle').setAttribute('aria-expanded',String(open));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(!e.target.closest('#masthead')||b?.tagName==='A') menu(false);
  if(!b)return;
  if(b.hasAttribute('data-view'))openMedia(b);
  if(b.hasAttribute('data-copy'))copy(b.dataset.copy);
  if(b.id==='motion'){paused=!paused;syncAmbient();}
  if(b.hasAttribute('data-slide'))changeScene(Number(b.dataset.slide));
  if(b.hasAttribute('data-tab')){
    artType=b.dataset.tab;showArt();
    saveLibraryLink();
    $('[data-tab][aria-pressed=true]').focus({preventScroll:true});
  }
  if(b.matches('.menuToggle'))menu(b.getAttribute('aria-expanded')!=='true');
  if(b.matches('.primary[download]')) notify(t('영상과 GIF는 따로 내려받을 수 있습니다.','Videos and GIFs are available separately.'));
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if(!view.open||e.target.tagName==='VIDEO')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault(); showItem(selected+(e.key==='ArrowLeft'?-1:1));
  }
});
$('#language').addEventListener('change',e=>{
  lang=e.target.value;menu(false);coverLang=lang;
  if(!new URL(location.href).searchParams.has('edition'))edition=t('koreana','english');
  const url=new URL(location.href);
  if(lang==='en')url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  try {history.replaceState(null,'',url)}catch{}
  render();
  if(Object.hasOwn(art,location.hash.slice(1)))saveLibraryLink();
});
const head=$('#masthead');
function onScroll(){
  head.classList.toggle('scrolled',window.scrollY>32);
  let active='';
  for(const a of $$('#menu a'))if($(a.hash).getBoundingClientRect().top<=head.offsetHeight+90)active=a.hash;
  if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-3)active='#contact';
  for(const a of $$('#menu a')){
    if(a.hash===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  }
}
let queued=false;
window.addEventListener('scroll',()=>{
  if(queued)return;
  queued=true;requestAnimationFrame(()=>{queued=false;onScroll()});
},{passive:true});
render();
// Section links open directly on the requested asset group, including on a static host.
function goToFragment(){
  const key=location.hash.slice(1);
  if(Object.hasOwn(art,key)){
    const args = new URLSearchParams(location.search);
    if(localized.includes(args.get('edition')))edition=args.get('edition');
    if(Object.hasOwn(motionNames(),args.get('group')))motion=args.get('group');
    if(['ko','en'].includes(args.get('covers')))coverLang=args.get('covers');
    if(['wide','tall'].includes(args.get('shape')))aspect=args.get('shape');
    artType=key; showArt();
    $('#art').scrollIntoView({behavior:'instant'});
  }else if([...shorts,'trailer',...Object.keys(navigation())].includes(key)) {
    document.getElementById(key).scrollIntoView({behavior:'instant',inline:'center'});
  }
}
requestAnimationFrame(goToFragment);
window.addEventListener('hashchange',()=>{
  if(Object.hasOwn(art,location.hash.slice(1))||shorts.includes(location.hash.slice(1)))goToFragment();
});
