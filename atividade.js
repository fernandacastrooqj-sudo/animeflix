/* AnimeFlix - Atividade recente no perfil.
   Somente dados reais existentes; sem dado publico, vazio honesto. */
(function(){
'use strict';
var cache={}, assinatura='';
function catalogo(){var l=[];function add(s){if(!s)return;if(Array.isArray(s))l=l.concat(s);else Object.keys(s).forEach(function(k){var a=s[k];if(a)l.push(Object.assign({id:a.id||k},a));});}try{add(ANIME);}catch(e){}try{add(DESENHOS);}catch(e){}try{add(window.DESENHOS);}catch(e){}var v={},o=[];l.forEach(function(a){if(a&&a.id&&!v[a.id]){v[a.id]=1;o.push(a);}});return o;}
function porId(id){return catalogo().filter(function(a){return a.id===id;})[0]||null;}
function el(tag,cls,texto){var e=document.createElement(tag);if(cls)e.className=cls;if(texto!=null)e.textContent=texto;return e;}
function progressoLocal(){var p={};try{p=lerJSON(chaveProgresso(),{})||{};}catch(e){}try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('progresso')>=0){var v=JSON.parse(localStorage.getItem(k)||'{}');Object.keys(v).forEach(function(ch){p[ch]=v[ch];});}});}catch(e){}return Object.keys(p).map(function(k){return p[k];}).filter(function(x){return x&&x.id&&x.tempo>5;});}
function dadosProprios(){
  var likes=[];try{likes=Object.keys(meusLikes||{});}catch(e){}
  return {assistindo:progressoLocal(),curtiu:likes.map(function(id){return {anime_id:id};}),comentou:null};
}
function buscarOutro(id){
  if(cache[id])return Promise.resolve(cache[id]);
  var vazio={assistindo:null,curtiu:null,comentou:null};var cliente=null;try{cliente=sb;}catch(e){}
  if(!cliente){cache[id]=vazio;return Promise.resolve(vazio);}
  function consulta(tabela){return cliente.from(tabela).select('*').eq('user_id',id).then(function(r){return (!r.error&&r.data&&r.data.length)?r.data:null;}).catch(function(){return null;});}
  return Promise.all([consulta('progresso'),consulta('likes')]).then(function(res){
    var dados={assistindo:res[0]?res[0].map(function(p){return {id:p.anime_id,episodio:p.episodio,tempo:p.tempo,duracao:p.duracao};}):null,curtiu:res[1],comentou:null};
    cache[id]=dados;return dados;
  });
}
function item(icone,anime,titulo,sub,pct){
  var btn=document.createElement('button');btn.type='button';btn.className='af-atividade-item';
  btn.appendChild(el('span','af-atividade-icone',icone));
  if(anime&&anime.thumb){var img=document.createElement('img');img.src=anime.thumb;img.alt='Capa de '+anime.titulo;img.loading='lazy';btn.appendChild(img);}
  var texto=el('div','af-atividade-texto');texto.appendChild(el('strong',null,titulo));
  if(sub)texto.appendChild(el('span',null,sub));
  if(pct!=null){var barra=el('div','af-progresso');var fill=document.createElement('i');fill.style.width=Math.max(0,Math.min(100,pct))+'%';barra.appendChild(fill);texto.appendChild(barra);}
  btn.appendChild(texto);
  if(anime)btn.addEventListener('click',function(){try{abrirDetalhes(anime.id);}catch(e){}});
  return btn;
}
function desenhar(dados,nome){
  var tela=document.getElementById('profileScreen');if(!tela)return;
  var caixa=document.getElementById('afAtividade');
  if(!caixa){caixa=el('section','af-atividade');caixa.id='afAtividade';var abas=document.getElementById('afPerfilAbas');var conquistas=document.getElementById('afConquistas');if(conquistas&&conquistas.parentNode)conquistas.parentNode.insertBefore(caixa,conquistas);else if(abas&&abas.parentNode)abas.parentNode.insertBefore(caixa,abas.nextSibling);else tela.appendChild(caixa);}
  caixa.textContent='';
  caixa.appendChild(el('h2',null,'Atividade recente'));
  caixa.appendChild(el('p','af-sub','Comentou, curtiu e assistindo agora \u00b7 somente dados reais existentes.'));
  var lista=el('div','af-atividade-lista');var total=0;
  (dados.assistindo||[]).slice(0,6).forEach(function(p){
    var a=porId(p.id);if(!a)return;total++;
    var pct=p.duracao>0?Math.round(p.tempo/p.duracao*100):null;
    lista.appendChild(item('\u25B6',a,'Assistindo agora: '+a.titulo,'Epis\u00f3dio '+(p.episodio||1)+(pct!=null?' \u00b7 '+pct+'% assistido':''),pct));
  });
  (dados.curtiu||[]).slice(0,6).forEach(function(l){
    var a=porId(l.anime_id);if(!a)return;total++;
    lista.appendChild(item('\u2764\uFE0F',a,'Curtiu '+a.titulo,'Curtida registrada no AnimeFlix',null));
  });
  if(dados.comentou&&dados.comentou.length){
    dados.comentou.slice(0,6).forEach(function(c){var a=porId(c.anime_id);total++;lista.appendChild(item('\u{1F4AC}',a,'Comentou'+(a?' em '+a.titulo:''),c.texto||c.comentario||'',null));});
  }else{
    lista.appendChild(el('div','af-atividade-vazio','Coment\u00e1rios: sem dados p\u00fablicos por perfil aqui. Os coment\u00e1rios do site ficam no Disqus, ent\u00e3o nada \u00e9 inventado nesta parte.'));
  }
  if(!total)lista.insertBefore(el('div','af-atividade-vazio','Nenhuma atividade p\u00fablica recente para '+(nome||'este perfil')+'.'),lista.firstChild);
  caixa.appendChild(lista);
}
function atualizar(){
  var tela=document.getElementById('profileScreen');if(!tela||tela.style.display==='none')return;
  var nomeEl=document.getElementById('perfilNome');var nome=nomeEl?nomeEl.textContent:'';
  var exibido=null,meu=null;try{exibido=perfilExibido;}catch(e){}try{meu=usuarioNuvem;}catch(e){}
  var proprio=!exibido||!!(meu&&exibido.id===meu.id);
  var chave=nome+'|'+(exibido?exibido.id:'proprio')+'|'+proprio;
  if(proprio){var dados=dadosProprios();var sig=chave+'|'+(dados.assistindo.length)+','+(dados.curtiu.length);if(sig!==assinatura){assinatura=sig;desenhar(dados,nome);}}
  else if(chave!==assinatura){assinatura=chave;buscarOutro(exibido.id).then(function(dados){if(assinatura===chave)desenhar(dados,nome);});}
}
setInterval(atualizar,800);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',atualizar);else atualizar();
})();
