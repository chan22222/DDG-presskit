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
const languages={
  "ko": "koreana",
  "en": "english",
  "ja": "japanese",
  "zh-Hans": "schinese",
  "zh-Hant": "tchinese",
  "fr": "french",
  "de": "german",
  "it": "italian",
  "es": "spanish",
  "es-419": "latam",
  "pt-BR": "brazilian",
  "pl": "polish",
  "ru": "russian",
  "tr": "turkish",
  "th": "thai",
  "vi": "vietnamese",
  "id": "indonesian"
};
const localeCodes=Object.keys(languages);
const nativeInfo=code=>files['steam-'+languages[code]+'-info'];
function localeFromUrl(value){
  const requested=(value||'').replace(/_/g,'-').toLowerCase();
  const exact=localeCodes.find(code=>code.toLowerCase()===requested||languages[code]===requested);
  if(exact)return exact;
  if(/^zh-(tw|hk|mo|hant)/.test(requested))return 'zh-Hant';
  if(/^es-(?!es$)/.test(requested))return 'es-419';
  return localeCodes.find(code=>code.split('-')[0]===requested.split('-')[0])||'ko';
}
const initialParams=new URLSearchParams(location.search);
let lang=localeFromUrl(initialParams.get('lang'));
const defaultMedia=()=>lang==='ko'?'ko':'en';
let videoLang=['ko','en'].includes(initialParams.get('video'))?initialParams.get('video'):defaultMedia();
let slide=0,track=[],selected=0,toastTimeout,restoreFocus;
const t=source=>translations[lang]?.[source]??source;
const title=()=>nativeInfo(lang).title;
const size = n => n < 1e6 ? Math.round(n/1000)+' KB' : (n/1e6).toFixed(1)+' MB';
const pad = n => String(n).padStart(2,'0');
const duration = n => Math.floor(Math.round(n)/60)+':'+pad(Math.round(n)%60);
const zipHref = id => bundles[id].file;
const isVideo = id => files[id].file.endsWith('.mp4');
const view = $('#viewer');

const shorts = ['showreel-vertical','photo','friends','raft','carpool','flight'];
const screens = ['shot1','shot2','shot3','shot4','shot5','shot6','shot7'];
const all = Object.keys(files);
const localized = all.filter(id=>files[id].kind==='info').map(id=>files[id].lang);
let edition=languages[lang];
let coverLang=videoLang, aspect='wide';
const featuredGifs=['g14','m13','m14'];
const isPanorama=id=>files[id].width>2*files[id].height;
const otherGifs=all.filter(id=>files[id].group && !featuredGifs.includes(id));
const art={
  logos:['ko-white','ko-black','en-white','en-black',...all.filter(id=>files[id].kind==='logo')],
  characters:['ttat','jwi','pals','duo'],
  covers:all.filter(id=>files[id].variant),
  'key-art':['forest','sky','balloon','art-koreana','art-english','portrait','poster-koreana','poster-english'],
  gif:[...featuredGifs,...otherGifs.filter(id=>!isPanorama(id)),...otherGifs.filter(isPanorama)],
  steam:all.filter(id=>files[id].kind && files[id].kind!=='info')
};
const tabs=Object.keys(art);
let artType=tabs[0];
const navigation = () => ({
  about:t('Overview'), videos:t('Videos'),screens:t('Screenshots'),
  art:t('Media library'),contact:t('Contact')
});
const groupNames = () => ({
  logos:t('Logos'),characters:t('Cutouts'),covers:t('Video covers'),
  'key-art':t('Key art'),gif:'GIF',steam:t('Steam artwork')
});
const countFor = id=>id==='steam'?localized.length:art[id].length;
function label(id){
  const file=files[id];
  if(file?.kind==='logo')return file.native+' · '+t(file.en);
  if(file?.variant)return t(file.en)+' · '+file.variant;
  if(file?.en)return t(file.en);
  const names = {
    'showreel-vertical':t('One bite too many'),
    showreel:t('One bite too many'),
    'trailer-vertical':t('Official trailer'),
    'flight-wide':t('Last flight'),
    'raft-wide':t('Why aren’t we moving?'),
    trailer:t('Official trailer'),photo:t('Get my good side!'),
    friends:t('Your friend’s falling!'), raft:t('Why aren’t we moving?'),
    carpool:t('One car. Two drivers.'),flight:t('Last flight'),
    ttat:t('Tta'),jwi:t('Jwi'),pals:t('Face to face'),duo:t('Tta & Jwi in flight'),
    'ko-white':t('Korean · White'),'ko-black':t('Korean · Black'),
    'en-white':t('English · White'),'en-black':t('English · Black'),
    forest:t('Forest portrait'),sky:t('Above the clouds'),
    balloon:t('Up and away'),
    portrait:t('A quiet moment'),'art-koreana':t('Key visual · Korean'),'art-english':t('Key visual · English'),
    'poster-koreana':t('Poster · Korean'),'poster-english':t('Poster · English')
  };
  const screenNames=['Kites above the clouds','Cave waterfall','Wombat dance exam','Goose flight','Roadster to Mars','Crossing the cliff','Martian pendulums'].map(t);
  if (screens.includes(id)) return screenNames[screens.indexOf(id)];
  return names[id.replace(/-(ko|en)$/,'')];
}
const paragraphs = () => [
  'Two elephant shrews take one bite each of a strange fruit. Now their noses stretch like melted cheese. Tta and Jwi set off from the forest floor in search of a cure. The trail leads all the way to Mars.',
  'Hook your nose onto a branch and swing across. A little short of the ledge? Grab the friend who made it there first.'
].map(t);
const facts = () => [
  [t('Developer'),'Salt&amp;Vinegar'],
  [t('Platform'), t('Windows PC · Steam')],
  [t('Players'), t('1–2 · Online co-op, local split-screen, solo')]
];
function download(id, text='', svg=false){
  const file = files[id];
  const hint = label(id)+' · '+(isVideo(id)?ratio(id)+' · ':'')+(svg?'SVG':file.file.split('.').pop().toUpperCase()+' · '+size(file.size))+' '+t('download');
  return `<a class="download${text?' named':''}" download href="${svg?file.svg:file.file}" aria-label="${hint}">${text}${ico('download')}</a>`;
}
function groupLink(id){
  const summary=id==='steam'?t('All 17 languages'):t('Download all');
  const group=id==='screenshots'?navigation().screens:groupNames()[id];
  const info=size(bundles[id].size);
  return `<a class="textlink" download href="${zipHref(id)}" title="${summary} · ${info}" aria-label="${group} · ${summary}">${group} ZIP${ico('download')}<small>${info}</small></a>`;
}
// ZIPs stay separate to keep each download manageable. Browsing uses one gallery.
function gifDownloads(){
  const archives={
    'gif-gameplay':t('Adventure'),'gif-friends':t('Mischief'),
    'gif-banner':t('Banners'),'gif-sticker':t('Stickers'),gif:t('Steam selection · 7 GIFs')
  };
  return `<details class="gifDownloads"><summary class="textlink">GIF ZIP${ico('down')}</summary>
    <div>${Object.entries(archives).map(([id,name])=>
      `<a download href="${zipHref(id)}">${name}<small>${size(bundles[id].size)}</small>${ico('download')}</a>`
    ).join('')}</div></details>`;
}
function steamLink(){
  return `<a class="outline" href="${steam}?l=${languages[lang]}" target="_blank" rel="noopener">${t('View on Steam')}${ico('link')}</a>`;
}
function poster(id){
  if(isVideo(id)){
    const clip=id.replace(/-(ko|en)$/,'');
    return clip==='trailer'?poster('sky'):`preview/films/${clip}.webp`;
  }
  return files[id].thumb || files[id].svg || 'preview/'+id+'.webp';
}
// Ambient gameplay stops when off screen or while a clip is playing.
const ambient=$('#ambient');
const forestVideo='preview/clearing.mp4?v=2';
const forestUHD='preview/clearing-4k.mp4';
const quiet=matchMedia('(prefers-reduced-motion: reduce), (max-width: 940px)');
let paused=false, inView=true, unavailable=false;
function syncAmbient(){
  const button=$('#motion');
  const show=slide===0 && !quiet.matches && !navigator.connection?.saveData && !unavailable;
  if(button) {
    button.hidden=!show;
    button.innerHTML=ico(paused?'play':'pause');
    button.setAttribute('aria-label',paused?t('Play background'):t('Pause background'));
  }
  if(!show || paused || !inView || view.open || document.hidden){
    ambient.pause();
    if (!show) ambient.classList.remove('ready');
    return;
  }
  if(!ambient.hasAttribute('src')){
    // Account for object-fit: cover and the screen's physical pixels. Choose once per visit.
    const width=Math.max(ambient.clientWidth,ambient.clientHeight*2560/1104)*window.devicePixelRatio;
    ambient.src=width>2600 ? forestUHD : forestVideo;
  }
  const source=ambient.src;
  ambient.play().catch(err=>{
    if(err.name!=='AbortError' && !ambient.error && ambient.src===source){paused=true;syncAmbient()}
  });
}
ambient.addEventListener('playing',()=>ambient.classList.add('ready'));
ambient.addEventListener('error',()=>{
  ambient.classList.remove('ready');
  if(ambient.getAttribute('src')===forestUHD) ambient.src=forestVideo;
  else unavailable=true;
  syncAmbient();
});
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;syncAmbient();
}).observe($('#top'));
document.addEventListener('visibilitychange',syncAmbient);
quiet.addEventListener('change',syncAmbient);
function makeNav(){
  $('#menu').innerHTML=Object.entries(navigation()).map(([key,name])=>`<a href="#${key}">${name}</a>`).join('');
  const picker=$('#language');
  picker.replaceChildren(...localeCodes.map(code=>new Option(nativeInfo(code).native,code)));
  picker.value=lang;
  picker.setAttribute('aria-label',t('Language'));
  $('.brand .light').src=files[lang==='ko'?'en-white':'ko-white'].svg;
  $('.brand span').textContent=t('Press kit');
  $('.brand').setAttribute('aria-label',title()+' · '+t('Press kit'));
  $('#langLabel').textContent=nativeInfo(lang).native;
  $('#langCode').textContent=lang.toUpperCase();
  $('.menuToggle').setAttribute('aria-label',t('Menu'));
  const mark=files['steam-'+languages[lang]+'-logo'];
  const vector=lang==='ko'?'ko-white':title()==='Sengi'?'en-white':null;
  $('#wordmark').src=vector?files[vector].svg:mark.file;
  $('#wordmark').alt=title();
  $('#top').setAttribute('aria-label',title());
  $('#tagline').textContent=t('A co-op platformer about two friends with stretchy noses');
  $('.heroActions').innerHTML=`<button class="primary" data-view="trailer-${videoLang}">${t('Watch trailer')}${ico('play')}</button>`+steamLink();
  $('.pager').innerHTML=`<button id="motion" hidden></button><div class="pages" aria-live="polite"><span></span><i></i>${pad($$('.scene').length)}</div><button class="round" data-slide="-1" aria-label="${t('Previous artwork')}">${ico('left')}</button><button class="round" data-slide="1" aria-label="${t('Next artwork')}">${ico('right')}</button>`;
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
  $('#videos').innerHTML=`<div class="heading"><h2>${t('Showreel & Shorts')}</h2><label class="movieLanguage">
       <span>${t('Video language')}</span>
       <select id="videoLanguage" aria-label="${t('Video language')}">
         <option value="ko">${t('Korean')}</option><option value="en">${t('English')}</option>
       </select>${ico('down')}</label></div>
    <div class="grid vertical">${shorts.map(id=>filmCard(id)).join('')}</div>`;
  $('#videoLanguage').value=videoLang;
}
$('#videos').addEventListener('change',e=>{
  if(e.target.id!=='videoLanguage')return;
  videoLang=coverLang=e.target.value;
  const url=new URL(location.href);
  if(videoLang===defaultMedia())url.searchParams.delete('video');
  else url.searchParams.set('video',videoLang);
  if(artType==='covers')url.searchParams.set('covers',coverLang);
  try{history.replaceState(null,'',url)}catch{}
  $('.heroActions .primary').dataset.view='trailer-'+videoLang;
  $('#trailer').outerHTML=filmCard('trailer',true);
  showVideos();
  $('#videoLanguage').focus({preventScroll:true});
  if(artType==='covers')showArt();
});
function filmCard(id,main=false){
  const key=id+'-'+videoLang, f=files[key];
  return `<article id="${id}" class="film ${main?'trailer':''}">
    <button class="media" data-view="${key}" aria-label="${t('Play')} · ${label(key)}">
      <img src="${poster(key)}" alt="" ${main?'':'loading="lazy"'}>
      <span class="play">${ico('play')}</span><time>${duration(f.seconds)}</time>
    </button>
    <div class="meta">${main?'<small class="videoBadge">'+videoLang.toUpperCase()+' · 1080p60</small>':''}<div class="filmDownloads">${formats(key).map(k=>download(k,ratio(k))).join('')}</div></div>
  </article>`;
}
function ratioChoice(id){
  if(!files[id].alternate)return '';
  const options=formats(id).sort((a,b)=>files[b].width-files[a].width);
  return `<div class="choices ratio" role="group" aria-label="${t('Aspect ratio')}">${options.map(k=>
    `<button data-ratio="${k}" aria-pressed="${k===id}">${ratio(k)}</button>`).join('')}</div>`;
}
function pictureCard(id,kind){
  const f=files[id], shot=kind==='screens', gif=kind==='gif';
  const variant=(f.svg?' logo':'')+(id.endsWith('-white')?' onBlack':'')+(kind==='characters'?' cutout':'')+
    (f.kind?' '+f.kind+(f.kind==='logo'?' onBlack':''):'')+(gif&&isPanorama(id)?' panorama':'');
  const name=label(id);
  let links=download(id);
  if(f.svg)links=`<div class="meta">${download(id,'SVG',true)}${download(id,'PNG')}</div>`;
  if(kind==='localized')links=`<div class="meta">${download(id,f.native)}</div>`;
  return `<article class="picture${variant}">
    <button class="media" data-view="${id}" aria-label="${t('View')} · ${name}">
      <img loading="${kind==='characters'?'eager':'lazy'}" fetchpriority="low" src="${poster(id)}" alt="${name}">
      ${gif?'<span class="play">'+ico('play')+'</span>':''}
      ${shot?'<span class="expand">'+ico('expand')+'</span>':''}
    </button>
    ${links}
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
       <select id="edition" aria-label="${t('Steam asset language')}">${options}</select>
     </label>
     <div class="miniLinks">
       <a class="textlink" download href="${info.file}">${t('Description')} TXT ${ico('download')}</a>
       <a class="textlink" download href="${pack.file}">${info.native} ZIP ${ico('download')}</a>
     </div></div>
    ${gallery(ids,'steam-set')}
    <h3 class="subheading">${t('Shared backgrounds')}</h3>
    ${gallery(shared,'shared-art')}`;
}
function libraryContent(){
  if (artType==='steam')return steamArt();
  if (artType==='covers'){
    const ids=art.covers.filter(k=>files[k].lang===coverLang && (files[k].width>files[k].height)===(aspect==='wide'));
    return `<div class="filters">${chooseFilter('aspect',{wide:t('Landscape 16:9'),tall:t('Portrait 9:16')},aspect)}
      ${chooseFilter('language',{ko:t('Korean'),en:t('English')},coverLang)}</div>
      ${gallery(ids,'covers '+aspect)}`;
  }
  if(artType==='logos'){
    const current='steam-'+languages[lang]+'-logo';
    const standard=gallery(lang==='en'?['en-white','en-black','ko-white','ko-black']:art.logos.slice(0,4),'logos');
    const regional=[current,...art.logos.slice(4).filter(id=>id!==current)];
    const collection=`<h3 class="subheading">${t('Steam logos by language')}</h3>
      <p class="explain">${t('11 designs for 17 languages. Six editions use Sengi, and both Chinese editions use 小象鼩.')}</p>
      ${gallery(regional,'localized')}`;
    if(lang==='ko'||lang==='en')return standard+collection;
    return collection+'<h3 class="subheading">SVG · PNG</h3>'+standard;
  }
  return gallery(art[artType],artType);
}
function showArt(){
  const names=groupNames();
  const downloads=artType==='gif'?gifDownloads():groupLink(artType);
  $('#art').innerHTML=`<div class="heading"><h2>${navigation().art}</h2>${downloads}</div>
    <div class="tabs" role="group" aria-label="${navigation().art}">${tabs.map(id=>`<button data-tab="${id}" aria-pressed="${id===artType}">${names[id]}<span>${countFor(id)}</span></button>`).join('')}</div>
    ${libraryContent()}`;
}
function saveLibraryLink(){
  const url=new URL(location.href);
  for(const param of ['edition','group','covers','shape'])url.searchParams.delete(param);
  if(artType==='steam')url.searchParams.set('edition',edition);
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
  showArt();saveLibraryLink();
  $('[data-filter="'+filter+'"][aria-pressed=true]').focus({preventScroll:true});
});
function render(){
  document.documentElement.lang=lang;
  document.title=title()+' — '+t('Press kit')+' | Salt&Vinegar';
  $('meta[name="description"]').content=paragraphs()[0];
  $('meta[property="og:title"]').content=document.title;
  $('meta[property="og:description"]').content=paragraphs()[0];
  $('#skip').textContent=t('Skip to content');
  makeNav();
  const names=navigation();
  $('#about').innerHTML=`
    <div class="details">
      <div class="heading"><h2>${names.about}</h2>
        <button class="textlink copy" data-copy="summary">${ico('copy')}${t('Copy text')}</button>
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
    <div><h2>${t('Press & partnerships')}</h2>
      <div class="mail"><a href="mailto:${email}">${email}</a><button data-copy="email" aria-label="${t('Copy email address')}">${ico('copy')}</button></div>
      <p>${t('You’re free to record, stream, share and monetize gameplay footage and press kit materials.')}</p>
    </div>
    <div class="package">
      <a download href="assets/info/sengi-${lang}.txt" class="textlink">${ico('download')}${t('Game information')} <small>TXT</small></a>
    </div>`;
  $('footer .wrap').innerHTML=`<small>© Salt&amp;Vinegar</small><a href="#top">${t('Back to top')}${ico('up')}</a>`;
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
  view.setAttribute('aria-label',titleText);
  view.className=video&&!main?'portrait':'';
  view.innerHTML=`
    <div class="viewerBar"><span>${pad(selected+1)} &nbsp;/&nbsp; ${pad(track.length)}</span>
     <button class="dismiss" aria-label="${t('Close')}" autofocus>${ico('close')}</button></div>
    <div class="viewerBody">
      ${step?`<button class="round prev" data-offset="-1" aria-label="${t('Previous')}">${ico('left')}</button>`:''}
      <div class="frame ${id.endsWith('-black')?'white':''}">
       ${video?`<video playsinline controls preload="metadata" poster="${bigSrc}" src="${f.file}" aria-label="${titleText}"></video>`:`<img alt="${titleText}" src="${bigSrc}">`}
      </div>
      ${step?`<button class="round next" data-offset="1" aria-label="${t('Next')}">${ico('right')}</button>`:''}
    </div>
    <div class="viewerFoot"><div>${video?ratioChoice(id):''}
     <small>${f.width} × ${f.height} · ${video?duration(f.seconds)+' · ':gif?f.seconds.toFixed(1)+'s · ':''}${size(f.size)}</small></div>
     ${f.cover?`<a class="download named" href="${f.cover}" download title="${t('Download cover')}" aria-label="${t('Download cover')}">JPG${ico('download')}</a>`:''}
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
  track=isVideo(id) ? ['trailer',...shorts].map(x=>x+'-'+videoLang) : screens.includes(id)?screens:$$('#art [data-view]').map(el=>el.dataset.view);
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
    if(!ok) {window.prompt(t('Copy this text'),value);return;}
  }
  notify(type==='email'?t('Email address copied.'):t('Description copied.'));
}
function menu(open) {
  $('#masthead').classList.toggle('open',open);
  $('.menuToggle').setAttribute('aria-expanded',String(open));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');
  if(!e.target.closest('.gifDownloads summary'))$('.gifDownloads[open]')?.removeAttribute('open');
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
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    menu(false);
    const archives=$('.gifDownloads[open]');
    if(archives){archives.open=false;$('summary',archives).focus();}
  }
  if(!view.open||e.target.tagName==='VIDEO')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault(); showItem(selected+(e.key==='ArrowLeft'?-1:1));
  }
});
$('#language').addEventListener('change',e=>{
  const target=$('#menu [aria-current]')?.hash;
  const anchor=target?$(target):null;
  const top=anchor?.getBoundingClientRect().top;
  lang=e.target.value;
  menu(false);
  videoLang=coverLang=defaultMedia();
  edition=languages[lang];
  const url=new URL(location.href);
  url.searchParams.set('lang',lang);
  for(const key of ['edition','video','covers'])url.searchParams.delete(key);
  try {history.replaceState(null,'',url)}catch{}
  render();
  if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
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
  const fragment=location.hash.slice(1);
  const key=fragment==='art'?tabs[0]:fragment;
  if(Object.hasOwn(art,key)){
    const args = new URLSearchParams(location.search);
    if(localized.includes(args.get('edition')))edition=args.get('edition');
    if(['ko','en'].includes(args.get('covers')))coverLang=args.get('covers');
    if(['wide','tall'].includes(args.get('shape')))aspect=args.get('shape');
    artType=key;showArt();
    if(key==='gif'&&args.has('group'))saveLibraryLink();
    $('#art').scrollIntoView({behavior:'instant'});
  }else if([...shorts,'trailer',...Object.keys(navigation())].includes(key)) {
    document.getElementById(key).scrollIntoView({behavior:'instant',inline:'center'});
  }
}
requestAnimationFrame(goToFragment);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#art'||Object.hasOwn(art,location.hash.slice(1))||shorts.includes(location.hash.slice(1)))goToFragment();
});
