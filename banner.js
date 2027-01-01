(function(){
function aviso(){
var old=document.getElementById('af-banner-aviso');if(old)old.remove();
var d=document.createElement('div');d.id='af-banner-aviso';d.setAttribute('role','status');
d.textContent='🖼️ Banner do perfil — Chega na próxima atualização';
d.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;background:#1c1c22;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:14px 22px;font:600 16px system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.55);max-width:92vw;text-align:center';
document.body.appendChild(d);setTimeout(function(){d.remove();},4000);
}
function montar(){
if(document.getElementById('af-banner-opcao'))return;
var botoes=[].slice.call(document.querySelectorAll('button'));
var editar=botoes.filter(function(b){return b.textContent.trim()==='Editar';})[0];
if(!editar||!editar.parentNode)return;
var b=document.createElement('button');b.id='af-banner-opcao';b.type='button';
b.textContent='🖼️ Banner do perfil';
b.setAttribute('aria-label','Banner do perfil — Chega na próxima atualização');
b.title='Chega na próxima atualização';
b.style.cssText='margin-right:10px;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:12px 20px;font:600 15px system-ui,sans-serif;cursor:pointer;min-height:48px';
b.addEventListener('click',aviso);
editar.parentNode.insertBefore(b,editar);
}
setInterval(montar,800);montar();
})();
