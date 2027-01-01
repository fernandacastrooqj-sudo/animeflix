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
})();
