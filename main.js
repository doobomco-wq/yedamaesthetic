(function(){
  var lastFocus = null;
  function open(id){
    var el = document.getElementById(id); if(!el) return;
    lastFocus = document.activeElement;
    el.classList.add('open'); el.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    var f = el.querySelector('a,button'); if(f) f.focus();
  }
  function closeAll(){
    document.querySelectorAll('.modal.open,.drawer.open').forEach(function(m){ m.classList.remove('open'); m.setAttribute('aria-hidden','true'); });
    document.body.style.overflow = '';
    if(lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function(e){
    var o = e.target.closest('[data-open]');
    if(o){ e.preventDefault(); closeAll(); open(o.getAttribute('data-open')); return; }
    if(e.target.closest('[data-close]') || e.target.classList.contains('modal')){ closeAll(); return; }
    var c = e.target.closest('[data-copy]');
    if(c){
      var t = c.getAttribute('data-copy');
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function(){
        c.querySelector('small').textContent = '복사했어요';
      }).catch(function(){ c.querySelector('small').textContent = '아이디: ' + t; });
    }
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeAll(); });

  // 탭 (메인 목적별 · 기기)
  document.querySelectorAll('[role=tablist]').forEach(function(list){
    var tabs = list.querySelectorAll('[role=tab]');
    function select(t){
      tabs.forEach(function(x){
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if(p) p.hidden = !on;
      });
    }
    tabs.forEach(function(t, i){
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', function(){ select(t); });
      t.addEventListener('keydown', function(e){
        var n = null;
        if(e.key === 'ArrowRight') n = tabs[(i+1) % tabs.length];
        if(e.key === 'ArrowLeft') n = tabs[(i-1+tabs.length) % tabs.length];
        if(n){ e.preventDefault(); n.focus(); select(n); }
      });
    });
  });

  // 리뷰 필터 버튼 (표시 상태만)
  document.querySelectorAll('.rtabs').forEach(function(g){
    g.addEventListener('click', function(e){
      var b = e.target.closest('button'); if(!b) return;
      g.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.style.background = x === b ? 'var(--blue)' : ''; x.style.color = x === b ? '#fff' : ''; });
    });
    var first = g.querySelector('button'); if(first){ first.style.background='var(--blue)'; first.style.color='#fff'; }
  });

  // 메인 첫 화면 이미지 순환
  var slides = document.querySelectorAll('.hero-media .slide');
  if(slides.length > 1){
    var k = 0;
    setInterval(function(){
      slides[k].classList.remove('on');
      k = (k + 1) % slides.length;
      void slides[k].offsetWidth;
      slides[k].classList.add('on');
    }, 4000);
  }

  // 기기 섹션 좌우 슬라이드
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-car]').forEach(function(car, ci){
    var slides = car.querySelectorAll('.car-slide'), dots = car.querySelector('.car-dots'), cap = car.querySelector('.car-cap'), k = 0, t = null;
    if(!slides.length) return;
    slides.forEach(function(s, i){ var d = document.createElement('i'); d.setAttribute('aria-hidden','true'); dots.appendChild(d); });
    var ds = dots.querySelectorAll('i');
    function go(n){
      slides[k].classList.remove('on'); ds[k].classList.remove('on');
      k = (n + slides.length) % slides.length;
      slides[k].classList.add('on'); ds[k].classList.add('on');
      slides.forEach(function(s, i){ var v = s.querySelector('video'); if(!v) return; if(i === k){ try{ v.currentTime = 0; var p = v.play(); if(p && p.catch) p.catch(function(){}); }catch(e){} } else { v.pause(); } });
      var fc = slides[k].querySelector('figcaption'); if(cap && fc) cap.innerHTML = fc.innerHTML.replace(/<\/b>/, '</b><small>').replace(/$/, '</small>');
    }
    function start(){ if(reduce) return; stop(); t = setInterval(function(){ go(k + 1); }, 5000 + ci * 400); }
    function stop(){ if(t) clearInterval(t); t = null; }
    car.querySelector('[data-prev]').addEventListener('click', function(){ go(k - 1); start(); });
    car.querySelector('[data-next]').addEventListener('click', function(){ go(k + 1); start(); });
    car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', start);
    slides[0].classList.add('on'); k = 0; ds[0].classList.add('on');
    var v0 = slides[0].querySelector('video'); if(v0 && !reduce){ var p0 = v0.play(); if(p0 && p0.catch) p0.catch(function(){}); }
    var fc0 = slides[0].querySelector('figcaption'); if(cap && fc0) cap.innerHTML = fc0.innerHTML.replace(/<\/b>/, '</b><small>').replace(/$/, '</small>');
    start();
  });

  // 서브탭 현재 항목을 화면 안으로
  var on = document.querySelector('.subnav a.on');
  if(on && on.scrollIntoView) on.scrollIntoView({block:'nearest', inline:'center'});

  // 우리몸근육 메뉴: 누르면 열고 닫기
  document.addEventListener('click', function(e){
    var m = null; // 01-02: 펼침 메뉴 끔, 누르면 우리몸근육 화면으로 바로 이동
    var dds = document.querySelectorAll('.gnb-mega');
    if(m){
      if(window.matchMedia('(hover: none)').matches || !m.parentNode.classList.contains('open')){
        e.preventDefault();
        var dd = m.parentNode, was = dd.classList.contains('open');
        dds.forEach(function(x){ x.classList.remove('open'); });
        if(!was){ dd.classList.add('open'); m.setAttribute('aria-expanded','true'); } else { m.setAttribute('aria-expanded','false'); }
      }
      return;
    }
    if(!e.target.closest('.gnb-mega .gnb-panel')) dds.forEach(function(x){ x.classList.remove('open'); });
  });
})();
