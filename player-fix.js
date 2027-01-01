(function(){
function ajustar(){
var slot=document.getElementById('af-qualidade-slot');
if(slot){var q=[].slice.call(document.querySelectorAll('select')).filter(function(s){return s.textContent.indexOf('Qualidade')>=0;})[0];
if(q&&q.parentNode!==slot){slot.innerHTML='';slot.appendChild(q);}}
var meu=document.getElementById('af-proximo');if(!meu)return;
var real=[].slice.call(document.querySelectorAll('button')).filter(function(b){return !b.disabled&&/^Próximo episódio \(\d+\)$/.test(b.textContent.trim());})[0];
meu.disabled=!real;
meu.onclick=function(){if(real)real.click();};
}
setInterval(ajustar,500);ajustar();
var ultimo=0,ultimoN=null;
document.addEventListener('click',function(e){
if(e.isTrusted)return;
var b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b)return;
var t=b.textContent.trim();
if(!/Episódio\s*\d+/.test(t)&&!/^Próximo episódio/.test(t))return;
var n=(t.match(/(\d+)\)?$/)||[])[1]||null;
var agora=Date.now();
if(agora-ultimo<6000&&n!==ultimoN){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();return;}
ultimo=agora;ultimoN=n;
},true);
})();
