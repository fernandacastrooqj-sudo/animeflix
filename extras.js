/* AnimeFlix - pesquisa avancada, player e conquistas.
   Usa somente dados reais existentes; nao altera episodios nem links. */
(function(){
'use strict';
function catalogo(){var l=[];function add(s){if(!s)return;if(Array.isArray(s))l=l.concat(s);else Object.keys(s).forEach(function(k){var a=s[k];if(a)l.push(Object.assign({id:a.id||k},a));});}try{add(ANIME);}catch(e){}try{add(DESENHOS);}catch(e){}try{add(window.DESENHOS);}catch(e){}var v={},o=[];l.forEach(function(a){if(a&&a.id&&!v[a.id]){v[a.id]=1;o.push(a);}});return o;}
function anoDe(a){var anos={'Magic Mess Academy':'2025','Uma Armadilha Chamada Desejo':'2017','\u9ed2\u9244\uff1a\u6700\u5f8c\u306e\u5951\u7d04':'2024'};if(anos[a.titulo])return anos[a.titulo];if(a.ano)return String(a.ano);try{var n=(NOVIDADES||[]).filter(function(x){return x.id===a.id||x.animeId===a.id;})[0];if(n&&n.data)return String(n.data).slice(-4);}catch(e){}return null;}
function generoDe(a){return a.genero||a.genre||'A\u00e7\u00e3o';}
function statusDe(a){return (a.episodios&&a.episodios.length)?'Dispon\u00edvel':'Em breve';}
var curtidas={};
function carregarCurtidas(){var c=null;try{c=sb;}catch(e){}if(!c)return Promise.resolve();return c.from('likes').select('anime_id').then(function(r){if(!r.error&&r.data){curtidas={};r.data.forEach(function(x){curtidas[x.anime_id]=(curtidas[x.anime_id]||0)+1;});}}).catch(function(){});}
function el(tag,cls,texto){var e=document.createElement(tag);if(cls)e.className=cls;if(texto!=null)e.textContent=texto;return e;}
/* ---------- Pesquisa avancada ---------- */
function montarFiltros(){
  var tela=document.querySelector('.procura-wrap');var grade=document.getElementById('afResultados');if(tela&&!grade){grade=el('div','af-medalhas');grade.id='afResultados';grade.style.margin='18px 5%';tela.parentNode.insertBefore(grade,tela.nextSibling);}
  if(!tela||!grade||document.getElementById('afFiltros'))return;
  var cat=catalogo();
  var generos=['Todos'];cat.forEach(function(a){var g=generoDe(a);if(generos.indexOf(g)<0)generos.push(g);});
  var anos=['Todos'];cat.forEach(function(a){var y=anoDe(a);if(y&&anos.indexOf(y)<0)anos.push(y);});anos.push('Sem ano informado');
  var caixa=el('div','af-filtros');caixa.id='afFiltros';
  function seletor(id,rotulo,opcoes){var lab=el('label',null,rotulo);var s=document.createElement('select');s.id=id;opcoes.forEach(function(o){var op=document.createElement('option');op.value=o;op.textContent=o;s.appendChild(op);});lab.appendChild(s);caixa.appendChild(lab);return s;}
  var sGenero=seletor('afGenero','G\u00eanero',generos);
  var sAno=seletor('afAno','Ano',anos);
  var sPop=seletor('afPopularidade','Popularidade',['Padr\u00e3o','Mais curtidos','Menos curtidos']);
  var sStatus=seletor('afStatus','Status',['Todos','Dispon\u00edvel','Em breve']);
  var contagem=el('span','af-contagem','');caixa.appendChild(contagem);
  grade.parentNode.insertBefore(caixa,grade);
  function aplicar(){
    var input=document.getElementById('buscaInput')||tela.querySelector('input');
    var termo=input?input.value.trim().toLowerCase():'';var ativo=!!termo||sGenero.value!=='Todos'||sAno.value!=='Todos'||sPop.value!=='Padr\u00e3o'||sStatus.value!=='Todos';grade.style.display=ativo?'':'none';if(!ativo){contagem.textContent='';grade.textContent='';return;}
    var lista=catalogo().filter(function(a){
      if(termo&&((a.titulo+' '+(a.desc||'')).toLowerCase().indexOf(termo)<0))return false;
      if(sGenero.value!=='Todos'&&generoDe(a)!==sGenero.value)return false;
      if(sAno.value==='Sem ano informado'&&anoDe(a))return false;
      if(sAno.value!=='Todos'&&sAno.value!=='Sem ano informado'&&anoDe(a)!==sAno.value)return false;
      if(sStatus.value!=='Todos'&&statusDe(a)!==sStatus.value)return false;
      return true;
    });
    if(sPop.value==='Mais curtidos')lista.sort(function(x,y){return (curtidas[y.id]||0)-(curtidas[x.id]||0);});
    if(sPop.value==='Menos curtidos')lista.sort(function(x,y){return (curtidas[x.id]||0)-(curtidas[y.id]||0);});
    contagem.textContent=lista.length+(lista.length===1?' resultado':' resultados');
    grade.textContent='';
    if(!lista.length){grade.appendChild(el('p',null,'Nenhum t\u00edtulo com esses filtros.'));return;}
    lista.forEach(function(a){
      var card=document.createElement('button');card.type='button';card.className='anime-card';
      var img=document.createElement('img');img.src=a.thumb;img.alt='Capa de '+a.titulo;img.loading='lazy';
      card.appendChild(img);card.appendChild(el('h3',null,a.titulo));
      var meta=[generoDe(a),anoDe(a)||'Sem ano informado',statusDe(a),'\u2665 '+(curtidas[a.id]||0),(a.episodios?a.episodios.length:0)+' epis\u00f3dios'].join(' \u00b7 ');
      card.appendChild(el('span','af-busca-meta',meta));
      card.addEventListener('click',function(){try{abrirDetalhes(a.id);}catch(e){}});
      grade.appendChild(card);
    });
  }
  [sGenero,sAno,sPop,sStatus].forEach(function(s){s.addEventListener('change',aplicar);});
  var input=document.getElementById('buscaInput')||tela.querySelector('input');
  if(input)input.addEventListener('input',function(){setTimeout(aplicar,60);});
  carregarCurtidas().then(aplicar);
  aplicar();
}
/* ---------- Player: qualidade real, continuar e proximo ---------- */
function atualDoPlayer(){
  var t=document.querySelector('.player-header h1');if(!t)return null;
  var m=t.textContent.match(/^(.*) - Epis\u00f3dio (\d+)\s*$/);if(!m)return null;
  var a=catalogo().filter(function(x){return x.titulo===m[1];})[0];
  return a?{anime:a,ep:parseInt(m[2],10)}:null;
}
function progressoLocal(){var p={};try{p=lerJSON(chaveProgresso(),{})||{};}catch(e){}try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('progresso')>=0){var v=JSON.parse(localStorage.getItem(k)||'{}');Object.keys(v).forEach(function(ch){p[ch]=v[ch];});}});}catch(e){}return p;}
var timerProximo=null;
function fecharProximo(){if(timerProximo){clearInterval(timerProximo);timerProximo=null;}var b=document.getElementById('afProximo');if(b)b.remove();}
function irProximo(){var atual=atualDoPlayer();fecharProximo();if(atual&&atual.anime.episodios&&atual.ep<atual.anime.episodios.length){try{tocarEpisodio(atual.anime.id,atual.ep+1);}catch(e){}}}
function montarPlayer(){
  var video=document.getElementById('playerVideo');if(!video||document.getElementById('afPlayerExtra'))return;
  var caixa=el('div','af-player-extra');caixa.id='afPlayerExtra';
  var labQ=el('label',null,'Qualidade');var selQ=document.createElement('select');selQ.id='afQualidade';labQ.appendChild(selQ);caixa.appendChild(labQ);
  var btnContinuar=el('button',null,'Continuar de onde parou');btnContinuar.type='button';caixa.appendChild(btnContinuar);
  var btnProximo=el('button',null,'Pr\u00f3ximo epis\u00f3dio');btnProximo.type='button';caixa.appendChild(btnProximo);
  var labAuto=el('label',null,'Pr\u00f3ximo autom\u00e1tico');var chk=document.createElement('input');chk.type='checkbox';chk.id='afAutoProximo';chk.checked=localStorage.getItem('af_auto_proximo')!=='0';labAuto.appendChild(chk);caixa.appendChild(labAuto);
  chk.addEventListener('change',function(){localStorage.setItem('af_auto_proximo',chk.checked?'1':'0');if(!chk.checked)fecharProximo();});
  video.parentNode.insertBefore(caixa,video.nextSibling);
  function atualizar(){
    var atual=atualDoPlayer();
    selQ.textContent='';
    var opcoes=[];
    if(atual&&atual.anime.episodios){var ep=atual.anime.episodios[atual.ep-1];if(ep){opcoes=ep.qualidades||ep.fontes||ep.qualities||[];}}
    if(opcoes.length){
      selQ.disabled=false;
      opcoes.forEach(function(o,i){var op=document.createElement('option');op.value=o.url||o.src||'';op.textContent=o.rotulo||o.label||o.qualidade||('Op\u00e7\u00e3o '+(i+1));selQ.appendChild(op);});
    }else{
      selQ.disabled=true;var op=document.createElement('option');
      op.textContent=video.videoWidth?('Qualidade \u00fanica \u00b7 '+video.videoWidth+'\u00d7'+video.videoHeight):'Qualidade \u00fanica (arquivo original)';
      selQ.appendChild(op);
    }
    var temProximo=!!(atual&&atual.anime.episodios&&atual.ep<atual.anime.episodios.length);
    btnProximo.disabled=!temProximo;
    btnProximo.textContent=temProximo?('Pr\u00f3ximo epis\u00f3dio ('+(atual.ep+1)+')'):'Sem pr\u00f3ximo epis\u00f3dio';
  }
  selQ.addEventListener('change',function(){if(!selQ.value)return;var t=video.currentTime;var tocando=!video.paused;video.src=selQ.value;video.addEventListener('loadedmetadata',function h(){video.removeEventListener('loadedmetadata',h);video.currentTime=t;if(tocando)video.play();});});
  btnProximo.addEventListener('click',irProximo);
  btnContinuar.addEventListener('click',function(){
    var atual=atualDoPlayer();if(!atual)return;var p=progressoLocal();var salvo=null;
    Object.keys(p).forEach(function(k){if(p[k]&&p[k].id===atual.anime.id&&p[k].episodio===atual.ep)salvo=p[k];});
    if(salvo&&salvo.tempo>5){video.currentTime=salvo.tempo;video.play();}
  });
  video.addEventListener('loadedmetadata',function(){
    atualizar();
    var atual=atualDoPlayer();if(!atual)return;var p=progressoLocal();var salvo=null;
    Object.keys(p).forEach(function(k){if(p[k]&&p[k].id===atual.anime.id&&p[k].episodio===atual.ep)salvo=p[k];});
    if(salvo&&salvo.tempo>5&&video.currentTime<salvo.tempo-5)video.currentTime=salvo.tempo;
  });
  video.addEventListener('ended',function(){
    var atual=atualDoPlayer();
    if(!chk.checked||!atual||!atual.anime.episodios||atual.ep>=atual.anime.episodios.length)return;
    fecharProximo();var segundos=5;
    var box=el('div','af-proximo');box.id='afProximo';
    box.appendChild(el('strong',null,'Pr\u00f3ximo epis\u00f3dio em '+segundos+'s'));
    box.appendChild(el('p',null,atual.anime.titulo+' \u00b7 Epis\u00f3dio '+(atual.ep+1)));
    var agora=el('button',null,'Assistir agora');agora.type='button';agora.addEventListener('click',irProximo);
    var cancelar=el('button','secundario','Cancelar');cancelar.type='button';cancelar.addEventListener('click',fecharProximo);
    box.appendChild(agora);box.appendChild(cancelar);document.body.appendChild(box);
    timerProximo=setInterval(function(){segundos--;var s=box.querySelector('strong');if(s)s.textContent='Pr\u00f3ximo epis\u00f3dio em '+segundos+'s';if(segundos<=0)irProximo();},1000);
  });
  setInterval(atualizar,1200);atualizar();
}
/* ---------- Conquistas, nivel, XP e estatisticas ---------- */
function montarConquistas(){
  var tela=document.getElementById('profileScreen');if(!tela||tela.style.display==='none')return;
  var exibido=null,meu=null;try{exibido=perfilExibido;}catch(e){}try{meu=usuarioNuvem;}catch(e){}
  var proprio=!exibido||!!(meu&&exibido.id===meu.id);
  var caixa=document.getElementById('afConquistas');
  if(!proprio){if(caixa)caixa.remove();return;}
  var prog=progressoLocal();var entradas=Object.keys(prog).map(function(k){return prog[k];}).filter(function(p){return p&&p.id;});
  var segundos=entradas.reduce(function(s,p){return s+(p.tempo||0);},0);
  var minutos=Math.floor(segundos/60);
  var titulos={};entradas.forEach(function(p){titulos[p.id]=1;});
  var concluidos=entradas.filter(function(p){return p.duracao>0&&(p.tempo/p.duracao)>=0.9;}).length;
  var favs=[];try{favs=favoritos()||[];}catch(e){}
  var likes=0;try{likes=Object.keys(meusLikes||{}).length;}catch(e){}
  var xp=minutos*10+concluidos*100+favs.length*50+likes*30;
  var nivel=Math.floor(Math.sqrt(xp/100))+1;
  var xpNivel=Math.pow(nivel-1,2)*100;var xpProximo=Math.pow(nivel,2)*100;
  var pct=xpProximo>xpNivel?Math.min(100,Math.round((xp-xpNivel)/(xpProximo-xpNivel)*100)):100;
  var medalhas=[
    ['\u{1F3AC}','Primeiro play','Comece um epis\u00f3dio',entradas.length>=1],
    ['\u{1F37F}','Maratonista','Assista 60 minutos',minutos>=60],
    ['\u{1F525}','Sem parar','Assista 5 horas',minutos>=300],
    ['\u{1F3C6}','Finalizador','Conclua um epis\u00f3dio',concluidos>=1],
    ['\u2B50','Colecionador','Favorite 1 t\u00edtulo',favs.length>=1],
    ['\u{1F48E}','F\u00e3 de verdade','Favorite 3 t\u00edtulos',favs.length>=3],
    ['\u2764\uFE0F','Curtidor','Curta 1 t\u00edtulo',likes>=1],
    ['\u{1F9ED}','Explorador','Assista 2 t\u00edtulos diferentes',Object.keys(titulos).length>=2]
  ];
  var sig=[xp,nivel,minutos,entradas.length,concluidos,favs.length,likes].join('|');
  if(caixa&&caixa.dataset.sig===sig)return;
  if(!caixa){caixa=el('section','af-conquistas');caixa.id='afConquistas';var abas=document.getElementById('afPerfilAbas');if(abas&&abas.parentNode)abas.parentNode.insertBefore(caixa,abas.nextSibling);else tela.appendChild(caixa);}
  caixa.dataset.sig=sig;caixa.textContent='';
  caixa.appendChild(el('h2',null,'Conquistas'));
  caixa.appendChild(el('p',null,'Baseadas no seu uso real neste aparelho/conta.'));
  var nivelBox=el('div','af-nivel');
  nivelBox.appendChild(el('div','af-nivel-badge','N\u00edvel '+nivel));
  var xpBox=el('div','af-xp');xpBox.appendChild(el('strong',null,xp+' XP \u00b7 faltam '+(xpProximo-xp)+' XP para o n\u00edvel '+(nivel+1)));
  var barra=el('div','af-xp-barra');var fill=document.createElement('i');fill.style.width=pct+'%';barra.appendChild(fill);xpBox.appendChild(barra);nivelBox.appendChild(xpBox);caixa.appendChild(nivelBox);
  var stats=el('div','af-stats');
  [[minutos,'minutos assistidos'],[entradas.length,'epis\u00f3dios em andamento'],[concluidos,'epis\u00f3dios conclu\u00eddos'],[Object.keys(titulos).length,'t\u00edtulos assistidos'],[favs.length,'favoritos'],[likes,'curtidas']].forEach(function(s){var d=el('div','af-stat');d.appendChild(el('b',null,String(s[0])));d.appendChild(el('span',null,s[1]));stats.appendChild(d);});
  caixa.appendChild(stats);
  var grade=el('div','af-medalhas');
  medalhas.forEach(function(m){var d=el('div','af-medalha'+(m[3]?' desbloqueada':''));d.tabIndex=0;d.appendChild(el('span','icone',m[0]));d.appendChild(el('strong',null,m[1]));d.appendChild(el('span',null,m[2]+(m[3]?' \u00b7 desbloqueada':' \u00b7 bloqueada')));grade.appendChild(d);});
  caixa.appendChild(grade);
}
function iniciar(){montarFiltros();montarPlayer();montarConquistas();}
setInterval(function(){montarFiltros();montarPlayer();montarConquistas();},900);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
