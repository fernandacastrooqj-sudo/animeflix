/* AnimeFlix - somente visual do perfil: abas e grade.
   Le dados reais ja existentes; nao altera dados, botoes nem funcionamento. */
(function(){
  'use strict';
  var abaAtiva = 'assistindo';
  var assinatura = '';
  var cacheOutro = {};
  var ABAS = [
    ['assistindo','Assistindo'],
    ['para','Para assistir'],
    ['assistidos','Assistidos'],
    ['colecoes','Cole\u00e7\u00f5es']
  ];
  function catalogo(){
    var lista = [];
    function add(src){ if(!src) return; if(Array.isArray(src)){ lista = lista.concat(src); } else { Object.keys(src).forEach(function(k){ var a = src[k]; if(a) lista.push({id:a.id||k, titulo:a.titulo, thumb:a.thumb}); }); } } try{ add(ANIME); }catch(e){}
    try{ add(ANIME); }catch(e){} try{ add(DESENHOS); }catch(e){} try{ add(window.DESENHOS); }catch(e){}
    var vistos = {}, saida = [];
    lista.forEach(function(a){ if(a && a.id && !vistos[a.id]){ vistos[a.id]=1; saida.push(a); } });
    return saida;
  }
  function porId(id){ return catalogo().filter(function(a){ return a.id === id; })[0] || null; }
  function item(id, sub){ var a = porId(id); return a ? {id:id, titulo:a.titulo, thumb:a.thumb, sub:sub || ''} : null; }
  function limpar(lista){ return lista.filter(Boolean); }
  function dadosProprios(){
    var prog = {}, favs = [], likes = [];
    try{ prog = lerJSON(chaveProgresso(), {}) || {}; }catch(e){} try{ Object.keys(localStorage).forEach(function(k){ if(k.indexOf('progresso') >= 0){ var v = JSON.parse(localStorage.getItem(k) || '{}'); Object.keys(v).forEach(function(ch){ prog[ch] = v[ch]; }); } }); }catch(e){}
    try{ favs = favoritos() || []; }catch(e){}
    try{ likes = Object.keys(meusLikes || {}); }catch(e){}
    var porAnime = {};
    Object.keys(prog).forEach(function(chave){
      var partes = chave.split(':');
      var p0 = prog[chave] || {}; var id = p0.id || partes.slice(0,-1).join(':');
      var ep = p0.episodio || parseInt(partes[partes.length-1],10) || 1;
      var p = prog[chave] || {};
      if(!porAnime[id] || ep > porAnime[id].ep) porAnime[id] = {ep:ep, tempo:p.tempo||p.t||p.currentTime||0, duracao:p.duracao||p.d||p.duration||0};
    });
    var assistindo = [], assistidos = [];
    Object.keys(porAnime).forEach(function(id){
      var p = porAnime[id];
      var pct = p.duracao > 0 ? p.tempo / p.duracao : 0;
      var rotulo = 'Epis\u00f3dio ' + p.ep + (p.duracao > 0 ? ' \u00b7 ' + Math.round(pct*100) + '%' : '');
      if(p.duracao > 0 && pct >= 0.9) assistidos.push(item(id, rotulo));
      else if(p.tempo > 5) assistindo.push(item(id, rotulo));
    });
    var colecao = {}, colecoes = [];
    favs.forEach(function(id){ if(!colecao[id]){ colecao[id]=1; colecoes.push(item(id,'Favorito')); } });
    likes.forEach(function(id){ if(!colecao[id]){ colecao[id]=1; colecoes.push(item(id,'Curtido')); } });
    return {
      assistindo: limpar(assistindo),
      para: limpar(favs.map(function(id){ return item(id,'Favorito'); })),
      assistidos: limpar(assistidos),
      colecoes: limpar(colecoes)
    };
  }
  function perfilAtual(){
    var exibido = null, meu = null;
    try{ exibido = perfilExibido; }catch(e){}
    try{ meu = usuarioNuvem; }catch(e){}
    return {exibido:exibido, proprio: !exibido || !!(meu && exibido.id === meu.id)};
  }
  function buscarOutro(id){
    if(cacheOutro[id]) return Promise.resolve(cacheOutro[id]);
    var vazio = {assistindo:null, para:null, assistidos:null, colecoes:null};
    var cliente = null;
    try{ cliente = sb; }catch(e){}
    if(!cliente){ cacheOutro[id]=vazio; return Promise.resolve(vazio); }
    function consulta(tabela, coluna){
      return cliente.from(tabela).select(coluna).eq('user_id', id).then(function(r){
        return (!r.error && r.data && r.data.length) ? r.data : null;
      }).catch(function(){ return null; });
    }
    return Promise.all([
      consulta('progresso','anime_id,episodio,tempo,duracao'),
      consulta('favoritos','anime_id'),
      consulta('likes','anime_id')
    ]).then(function(res){
      var prog = res[0], favs = res[1], likes = res[2];
      var dados = {assistindo:null, para:null, assistidos:null, colecoes:null};
      if(prog){
        dados.assistindo = []; dados.assistidos = [];
        prog.forEach(function(p){
          var pct = p.duracao > 0 ? p.tempo / p.duracao : 0;
          var rotulo = 'Epis\u00f3dio ' + (p.episodio||1) + (p.duracao > 0 ? ' \u00b7 ' + Math.round(pct*100) + '%' : '');
          if(p.duracao > 0 && pct >= 0.9) dados.assistidos.push(item(p.anime_id, rotulo));
          else if(p.tempo > 5) dados.assistindo.push(item(p.anime_id, rotulo));
        });
        dados.assistindo = limpar(dados.assistindo);
        dados.assistidos = limpar(dados.assistidos);
      }
      if(favs) dados.para = limpar(favs.map(function(f){ return item(f.anime_id,'Favorito'); }));
      if(favs || likes){
        var vistos = {}; dados.colecoes = [];
        (favs||[]).forEach(function(f){ if(!vistos[f.anime_id]){ vistos[f.anime_id]=1; dados.colecoes.push(item(f.anime_id,'Favorito')); } });
        (likes||[]).forEach(function(l){ if(!vistos[l.anime_id]){ vistos[l.anime_id]=1; dados.colecoes.push(item(l.anime_id,'Curtido')); } });
        dados.colecoes = limpar(dados.colecoes);
      }
      cacheOutro[id] = dados;
      return dados;
    });
  }
  function desenhar(dados, proprio){
    var tela = document.getElementById('profileScreen');
    if(!tela) return;
    var caixa = document.getElementById('afPerfilAbas');
    if(!caixa){
      caixa = document.createElement('section');
      caixa.id = 'afPerfilAbas';
      caixa.className = 'af-perfil';
      var numeros = tela.querySelector('.perfil-numeros');
      if(numeros && numeros.parentNode) numeros.parentNode.insertBefore(caixa, numeros.nextSibling);
      else tela.appendChild(caixa);
    }
    caixa.textContent = '';
    var abas = document.createElement('div');
    abas.className = 'af-perfil-abas';
    abas.setAttribute('role','tablist');
    ABAS.forEach(function(cfg){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'af-perfil-aba' + (abaAtiva === cfg[0] ? ' ativa' : '');
      btn.setAttribute('role','tab');
      btn.setAttribute('aria-selected', abaAtiva === cfg[0] ? 'true' : 'false');
      btn.appendChild(document.createTextNode(cfg[1]));
      var num = document.createElement('b');
      num.textContent = dados[cfg[0]] === null ? '\u2014' : String(dados[cfg[0]].length);
      btn.appendChild(num);
      btn.addEventListener('click', function(){ abaAtiva = cfg[0]; desenhar(dados, proprio); });
      abas.appendChild(btn);
    });
    caixa.appendChild(abas);
    var grade = document.createElement('div');
    grade.className = 'af-perfil-grade';
    var lista = dados[abaAtiva];
    if(lista === null){
      var aviso = document.createElement('div');
      aviso.className = 'af-perfil-vazio';
      aviso.textContent = 'Sem dados p\u00fablicos nesta aba para este perfil.';
      grade.appendChild(aviso);
    } else if(!lista.length){
      var vazio = document.createElement('div');
      vazio.className = 'af-perfil-vazio';
      vazio.textContent = proprio ? 'Nada por aqui ainda.' : 'Nada p\u00fablico por aqui ainda.';
      grade.appendChild(vazio);
    } else {
      lista.forEach(function(it){
        var card = document.createElement('button');
        card.type = 'button';
        card.className = 'af-perfil-card';
        var img = document.createElement('img');
        img.src = it.thumb; img.alt = 'Capa de ' + it.titulo; img.loading = 'lazy';
        var titulo = document.createElement('strong'); titulo.textContent = it.titulo;
        var sub = document.createElement('span'); sub.textContent = it.sub;
        card.appendChild(img); card.appendChild(titulo); card.appendChild(sub);
        card.addEventListener('click', function(){ try{ abrirDetalhes(it.id); }catch(e){} });
        grade.appendChild(card);
      });
    }
    caixa.appendChild(grade);
  }
  function atualizar(){
    var tela = document.getElementById('profileScreen');
    if(!tela || tela.style.display === 'none') return;
    var nomeEl = document.getElementById('perfilNome');
    var nome = nomeEl ? nomeEl.textContent : '';
    var atual = perfilAtual();
    var chave = nome + '|' + (atual.exibido ? atual.exibido.id : 'proprio') + '|' + atual.proprio;
    if(atual.proprio){
      var dados = dadosProprios();
      var sig = chave + '|' + ABAS.map(function(c){ return dados[c[0]].length; }).join(',');
      if(sig !== assinatura){ assinatura = sig; desenhar(dados, true); }
    } else if(chave !== assinatura){
      assinatura = chave;
      buscarOutro(atual.exibido.id).then(function(dados){
        if(assinatura === chave) desenhar(dados, false);
      });
    }
  }
  setInterval(atualizar, 700);
  document.addEventListener('DOMContentLoaded', atualizar);
  atualizar();
})();
