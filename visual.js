/* AnimeFlix - interacoes visuais: carrosseis, celular e Smart TV. Nao altera episodios, links nem dados existentes. */
(function(){
  'use strict';
  var ua = navigator.userAgent || '';
  var isTV = /SmartTV|SMART-TV|Tizen|WebOS|NetCast|HbbTV|Android TV|GoogleTV|AppleTV|CrKey/i.test(ua) || (window.innerWidth >= 1280 && window.matchMedia('(pointer: coarse)').matches);
  var isMobile = window.innerWidth <= 700 || /Android|iPhone|iPad|Mobile/i.test(ua);
  document.body.classList.toggle('af-tv', !!isTV);
  document.body.classList.toggle('af-mobile', !!isMobile && !isTV);
  function setup(){
    document.querySelectorAll('.row').forEach(function(row){
      var track = row.querySelector('.row-container');
      if(!track || row.querySelector('.af-arrow')) return;
      [['af-prev','\u2039','Anterior'],['af-next','\u203A','Proximo']].forEach(function(cfg){
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'af-arrow ' + cfg[0];
        btn.textContent = cfg[1];
        btn.setAttribute('aria-label', cfg[2]);
        btn.addEventListener('click', function(){
          var amount = Math.max(320, track.clientWidth * 0.82);
          track.scrollBy({left: cfg[0] === 'af-next' ? amount : -amount, behavior:'smooth'});
        });
        row.appendChild(btn);
      });
    });
    document.querySelectorAll('.anime-card,.novidade-card').forEach(function(card){
      if(!card.hasAttribute('tabindex')) card.setAttribute('tabindex','0');
      card.addEventListener('keydown', function(ev){
        if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); card.click(); }
      });
    });
  }
  document.addEventListener('focusin', function(ev){
    var el = ev.target;
    if(el && el.scrollIntoView && el.classList && (el.classList.contains('anime-card') || el.classList.contains('novidade-card') || el.classList.contains('episode-btn'))){
      el.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'});
    }
  });
  document.addEventListener('keydown', function(ev){
    if(!/ArrowLeft|ArrowRight|ArrowUp|ArrowDown/.test(ev.key)) return;
    var active = document.activeElement;
    if(!active || /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return;
    var items = Array.prototype.slice.call(document.querySelectorAll('.anime-card,.novidade-card,.episode-btn,button,a[href]')).filter(function(el){ return el.offsetParent !== null; });
    var index = items.indexOf(active);
    if(index < 0) return;
    var next = (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') ? items[index + 1] : items[index - 1];
    if(next){ ev.preventDefault(); next.focus(); }
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
  window.addEventListener('resize', setup);
})();
