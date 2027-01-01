(function(){
var css=document.createElement('style');
css.textContent=
'#playerVideo::-webkit-media-controls{display:none!important}'+'#af-player{position:fixed;left:0;right:0;bottom:0;z-index:60;padding:34px 18px 14px;background:linear-gradient(transparent,rgba(0,0,0,.92) 45%);color:#fff;font-family:system-ui,sans-serif;transition:opacity .35s}'+'#af-player.oculto{opacity:0;pointer-events:none}'+'#af-player .linha{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'+'#af-player button{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;min-width:52px;min-height:52px;padding:10px 14px;font-size:19px;font-weight:700;cursor:pointer}'+'#af-player button:hover{background:#e50914;border-color:#e50914}'+'#af-player button:focus-visible,#af-player input:focus-visible,#af-player select:focus-visible{outline:4px solid #fff;outline-offset:2px}'+'#af-player button:disabled{opacity:.4;cursor:default}'+'#af-tempo{font-weight:700;font-size:16px;white-space:nowrap}'+'#af-busca{flex:1 1 220px;accent-color:#e50914;height:34px;cursor:pointer}'+'#af-volume{width:96px;accent-color:#e50914;height:34px;cursor:pointer}'+'#af-player select{background:#17171c;color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:999px;min-height:52px;padding:8px 12px;font-weight:600;max-width:230px}'+'@media(max-width:700px){#af-player{padding:26px 10px 10px}#af-player button{min-width:48px;min-height:48px;padding:8px 10px;font-size:17px}#af-volume{display:none}#af-player select{max-width:150px}#af-busca{flex-basis:100%;order:-1}}'+'@media(min-width:1600px){#af-player button{min-width:72px;min-height:72px;font-size:26px}#af-tempo{font-size:22px}#af-player select{min-height:72px;font-size:20px}}';
document.head.appendChild(css);
var bar,play,seek,tempo,vol,mute,next,full,qualSlot,hideTimer;
function fmt(s){if(!isFinite(s)||s<0)s=0;s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');}
function video(){return document.getElementById('playerVideo');}
function visivel(){var p=document.getElementById('playerScreen');return p&&p.style.display!=='none'&&p.offsetParent!==null;}
function mostrar(){if(!bar)return;bar.classList.remove('oculto');clearTimeout(hideTimer);var v=video();if(v&&!v.paused)hideTimer=setTimeout(function(){if(!bar.contains(document.activeElement))bar.classList.add('oculto');},3500);}
function proximoBotao(){
var h=document.querySelector('#playerScreen h1');var m=h&&h.textContent.match(/Episódio\s*(\d+)/i);if(!m)return null;
var alvo='Episódio '+(parseInt(m[1],10)+1);
var bs=[].slice.call(document.querySelectorAll('button'));
return bs.filter(function(b){return b.textContent.trim()===alvo;})[0]||null;
}
function atualizar(){
var v=video();if(!v||!bar)return;
v.controls=false;v.removeAttribute('controls');
bar.style.display=visivel()?'block':'none';
play.textContent=v.paused?'▶':'⏸';play.setAttribute('aria-label',v.paused?'Reproduzir':'Pausar');
if(document.activeElement!==seek&&isFinite(v.duration)&&v.duration>0)seek.value=Math.round(v.currentTime/v.duration*1000);
tempo.textContent=fmt(v.currentTime)+' / '+fmt(v.duration);
mute.textContent=(v.muted||v.volume===0)?'🔇':'🔊';
if(document.activeElement!==vol)vol.value=v.muted?0:v.volume;
next.disabled=!proximoBotao();
var q=document.querySelector('select[aria-label="Qualidade"],select#af-qualidade');
if(q&&q.parentNode!==qualSlot){qualSlot.innerHTML='';qualSlot.appendChild(q);}
}
function montar(){
var v=video();if(!v)return;
v.controls=false;v.removeAttribute('controls');
if(bar){atualizar();return;}
bar=document.createElement('div');bar.id='af-player';bar.setAttribute('aria-label','Controles do player');
bar.innerHTML='<div class="linha">'
+'<button type="button" id="af-play" aria-label="Reproduzir">▶</button>'
+'<button type="button" id="af-voltar10" aria-label="Voltar 10 segundos">⏪ 10</button>'
+'<button type="button" id="af-avancar10" aria-label="Avançar 10 segundos">10 ⏩</button>'
+'<input id="af-busca" type="range" min="0" max="1000" value="0" aria-label="Barra de tempo">'
+'<span id="af-tempo">0:00 / 0:00</span>'
+'<button type="button" id="af-mudo" aria-label="Volume">🔊</button>'
+'<input id="af-volume" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">'
+'<span id="af-qualidade-slot"></span>'
+'<button type="button" id="af-proximo" aria-label="Próximo episódio">⏭ Próximo</button>'
+'<button type="button" id="af-tela" aria-label="Tela cheia">⛶</button></div>';
document.body.appendChild(bar);
play=bar.querySelector('#af-play');seek=bar.querySelector('#af-busca');tempo=bar.querySelector('#af-tempo');
vol=bar.querySelector('#af-volume');mute=bar.querySelector('#af-mudo');next=bar.querySelector('#af-proximo');
full=bar.querySelector('#af-tela');qualSlot=bar.querySelector('#af-qualidade-slot');
play.onclick=function(){var x=video();x.paused?x.play():x.pause();mostrar();};
bar.querySelector('#af-voltar10').onclick=function(){var x=video();x.currentTime=Math.max(0,x.currentTime-10);mostrar();};
bar.querySelector('#af-avancar10').onclick=function(){var x=video();x.currentTime=Math.min(x.duration||x.currentTime+10,x.currentTime+10);mostrar();};
seek.addEventListener('input',function(){var x=video();if(isFinite(x.duration)&&x.duration>0)x.currentTime=seek.value/1000*x.duration;mostrar();});
mute.onclick=function(){var x=video();x.muted=!x.muted;atualizar();mostrar();};
vol.addEventListener('input',function(){var x=video();x.volume=parseFloat(vol.value);x.muted=x.volume===0;mostrar();});
next.onclick=function(){var b=proximoBotao();if(b)b.click();};
full.onclick=function(){var p=document.getElementById('playerScreen')||video();if(document.fullscreenElement)document.exitFullscreen();else if(p.requestFullscreen)p.requestFullscreen();};
v.addEventListener('click',function(){v.paused?v.play():v.pause();mostrar();});
['play','pause','timeupdate','loadedmetadata','durationchange','volumechange','ended'].forEach(function(ev){v.addEventListener(ev,function(){atualizar();mostrar();});});
document.addEventListener('mousemove',function(){if(visivel())mostrar();});
document.addEventListener('touchstart',function(){if(visivel())mostrar();},{passive:true});
bar.addEventListener('focusin',mostrar);
document.addEventListener('keydown',function(e){
if(!visivel()||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
var x=video();
if(e.key===' '||e.key.toLowerCase()==='k'){e.preventDefault();x.paused?x.play():x.pause();mostrar();}
else if(e.key==='ArrowLeft'){x.currentTime=Math.max(0,x.currentTime-10);mostrar();}
else if(e.key==='ArrowRight'){x.currentTime=Math.min(x.duration||x.currentTime+10,x.currentTime+10);mostrar();}
else if(e.key==='ArrowUp'){e.preventDefault();x.volume=Math.min(1,x.volume+0.1);x.muted=false;mostrar();}
else if(e.key==='ArrowDown'){e.preventDefault();x.volume=Math.max(0,x.volume-0.1);mostrar();}
else if(e.key.toLowerCase()==='f'){full.click();}
else if(e.key.toLowerCase()==='m'){mute.click();}
});
atualizar();mostrar();
}
setInterval(montar,700);montar();
})();
