(function(){
var ultimo=0,ultimoN=null,manualAte=0;
document.addEventListener('click',function(e){
var b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b)return;
var t=b.textContent.trim();
if(e.isTrusted){if(/Episódio\s*\d+/.test(t)||/^Próximo episódio/.test(t)||/Assistir agora/.test(t)){manualAte=Date.now()+4000;ultimo=0;ultimoN=null;}return;}
if(!/Episódio\s*\d+/.test(t)&&!/^Próximo episódio/.test(t))return;
var n=(t.match(/(\d+)\)?$/)||[])[1]||null;
var agora=Date.now();
if(agora-ultimo<30000&&n!==ultimoN){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return;}
ultimo=agora;ultimoN=n;
},true);
var epAtual=null,tempoAnterior=0,durAnterior=0,ignorarAte=0;
setInterval(function(){
var h=document.querySelector('#playerScreen h1');
var v=document.getElementById('playerVideo');
var p=document.getElementById('playerScreen');
if(!h||!v||!p||p.style.display==='none')return;
var m=h.textContent.match(/Episódio\s*(\d+)/i);if(!m)return;
var ep=parseInt(m[1],10);
if(epAtual===null){epAtual=ep;tempoAnterior=v.currentTime;durAnterior=v.duration;return;}
if(ep!==epAtual){
var anterior=epAtual;
var pulou=ep===anterior+1&&tempoAnterior<120&&durAnterior>0&&tempoAnterior<durAnterior-10&&Date.now()>manualAte&&Date.now()>ignorarAte;
epAtual=ep;
if(pulou){
ignorarAte=Date.now()+30000;ultimo=Date.now();ultimoN=String(anterior);
var alvo=[].slice.call(document.querySelectorAll('button')).filter(function(b){return new RegExp('Episódio\\s*'+anterior+'$').test(b.textContent.trim());})[0];
if(alvo){epAtual=anterior;alvo.click();}
}
tempoAnterior=v.currentTime;durAnterior=v.duration;return;
}
tempoAnterior=v.currentTime;durAnterior=v.duration;
},400);
})();
