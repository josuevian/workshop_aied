(function(){
  'use strict';

  /* ── Reading progress bar ── */
  var progressBar = document.getElementById('progress-bar');
  function updateProgress(){
    var h = document.documentElement;
    var scrollTop = h.scrollTop || document.body.scrollTop;
    var scrollHeight = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
    var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if(progressBar){
      progressBar.style.width = pct + '%';
      progressBar.setAttribute('aria-valuenow', Math.round(pct));
    }
  }
  window.addEventListener('scroll', updateProgress, {passive:true});
  updateProgress();

  /* ── Nav scroll shadow ── */
  var nav=document.querySelector('.nav');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>10)},{passive:true});

  /* ── Mobile menu ── */
  var toggle=document.querySelector('.nav__toggle');
  var links=document.querySelector('.nav__links');
  if(toggle&&links){
    toggle.addEventListener('click',function(){
      var o=links.classList.toggle('open');
      toggle.setAttribute('aria-expanded',o);
      var spans=toggle.querySelectorAll('span');
      if(o){spans[0].style.transform='translateY(7px) rotate(45deg)';spans[1].style.opacity='0';spans[2].style.transform='translateY(-7px) rotate(-45deg)';}
      else{spans.forEach(function(s){s.style.transform='';s.style.opacity='';})}
    });
    links.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        links.classList.remove('open');
        toggle.querySelectorAll('span').forEach(function(s){s.style.transform='';s.style.opacity='';});
      });
    });
  }

  /* ── Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click',function(e){
      var id=a.getAttribute('href').slice(1);
      var el=document.getElementById(id);
      if(el){e.preventDefault();window.scrollTo({top:el.getBoundingClientRect().top+scrollY-72,behavior:'smooth'});}
    });
  });

  /* ── Reveal on scroll ── */
  var ro=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting)return;
      var sibs=Array.from(entry.target.parentElement.querySelectorAll('.rev:not(.in)'));
      var idx=sibs.indexOf(entry.target);
      setTimeout(function(){entry.target.classList.add('in');},idx*70);
      ro.unobserve(entry.target);
    });
  },{threshold:0.1,rootMargin:'0px 0px -26px 0px'});
  document.querySelectorAll('.rev').forEach(function(el){ro.observe(el);});

  /* ── Timeline state + interactive details ── */
  var milestones=[
    {date:new Date('2026-04-06')},
    {date:new Date('2026-05-09')},
    {date:new Date('2026-05-30')},
    {date:new Date('2026-06-08')},
    {date:new Date('2026-06-28')}
  ];
  var now=new Date();
  var pct=Math.min(100,Math.max(0,(now-milestones[0].date)/(milestones[milestones.length-1].date-milestones[0].date)*100));
  var foundNow=false;
  var tlSteps = document.querySelectorAll('.tl-step');
  tlSteps.forEach(function(el,i){
    if(milestones[i].date<now)el.classList.add('done');
    else if(!foundNow){el.classList.add('now');foundNow=true;}
  });
  var fill=document.querySelector('.tl__fill');
  var tlObs=new IntersectionObserver(function(entries){
    if(entries[0].isIntersecting){if(fill)fill.style.width=pct+'%';tlObs.disconnect();}
  },{threshold:0.3});
  var tl=document.querySelector('.tl');
  if(tl)tlObs.observe(tl);

  var tlDetail = document.getElementById('tl-detail');
  var tlDetailText = document.getElementById('tl-detail-text');
  tlSteps.forEach(function(step){
    step.addEventListener('click', function(){
      tlSteps.forEach(function(s){s.classList.remove('is-selected');});
      step.classList.add('is-selected');
      var detail = step.getAttribute('data-detail');
      if(tlDetailText) tlDetailText.textContent = detail;
      if(tlDetail) tlDetail.classList.add('is-visible');
    });
  });

  /* ── Countdown to workshop day ── */
  var workshopDate = new Date('2026-06-28T13:00:00');
  var elDays = document.getElementById('cd-days');
  var elHours = document.getElementById('cd-hours');
  var elMins = document.getElementById('cd-mins');
  var elSecs = document.getElementById('cd-secs');
  function pad(n){ return String(n).padStart(2,'0'); }
  function updateCountdown(){
    var diff = workshopDate - new Date();
    if(diff <= 0){
      if(elDays) elDays.textContent='00';
      if(elHours) elHours.textContent='00';
      if(elMins) elMins.textContent='00';
      if(elSecs) elSecs.textContent='00';
      return;
    }
    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    if(elDays) elDays.textContent = pad(d);
    if(elHours) elHours.textContent = pad(h);
    if(elMins) elMins.textContent = pad(m);
    if(elSecs) elSecs.textContent = pad(s);
  }
  if(elDays){ updateCountdown(); setInterval(updateCountdown, 1000); }

  /* ── Topic filter tags ── */
  var filterTags = document.querySelectorAll('.filter-tag');
  var topics = document.querySelectorAll('.topic');
  filterTags.forEach(function(tag){
    tag.addEventListener('click', function(){
      filterTags.forEach(function(t){t.classList.remove('is-active');});
      tag.classList.add('is-active');
      var filter = tag.getAttribute('data-filter');
      topics.forEach(function(topic){
        var cat = topic.getAttribute('data-cat');
        var show = (filter === 'all' || cat === filter);
        topic.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ── Panels accordion ── */
  document.querySelectorAll('[data-panel]').forEach(function(panel){
    var trigger = panel.querySelector('.panel-trigger');
    var content = panel.querySelector('.panel-content');
    trigger.addEventListener('click', function(){
      var isOpen = trigger.getAttribute('aria-expanded') === 'true';
      // Close all other panels (accordion behavior)
      document.querySelectorAll('[data-panel]').forEach(function(p){
        if(p !== panel){
          p.querySelector('.panel-trigger').setAttribute('aria-expanded','false');
          p.querySelector('.panel-content').style.maxHeight = null;
        }
      });
      if(isOpen){
        trigger.setAttribute('aria-expanded','false');
        content.style.maxHeight = null;
      } else {
        trigger.setAttribute('aria-expanded','true');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });

  /* ── Copy-to-clipboard for emails ── */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('is-visible'); }, 2200);
  }
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var email = btn.getAttribute('data-copy');
      var done = function(){
        btn.classList.add('is-copied');
        showToast('Email copied: ' + email);
        setTimeout(function(){ btn.classList.remove('is-copied'); }, 1800);
      };
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(email).then(done).catch(function(){
          fallbackCopy(email); done();
        });
      } else {
        fallbackCopy(email); done();
      }
    });
  });
  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); }catch(e){}
    document.body.removeChild(ta);
  }

  /* ── Back to top button ── */
  var backToTop = document.getElementById('back-to-top');
  if(backToTop){
    window.addEventListener('scroll', function(){
      backToTop.classList.toggle('is-visible', window.scrollY > 600);
    }, {passive:true});
    backToTop.addEventListener('click', function(){
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }

  /* ── Scroll-spy active nav link ── */
  var navAnchors = document.querySelectorAll('.nav__links a[data-nav]');
  var spySections = Array.from(navAnchors).map(function(a){
    return document.getElementById(a.getAttribute('data-nav'));
  }).filter(Boolean);

  var spyObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        var id = entry.target.id;
        navAnchors.forEach(function(a){
          a.classList.toggle('is-active', a.getAttribute('data-nav') === id);
        });
      }
    });
  }, {threshold:0, rootMargin:'-40% 0px -55% 0px'});
  spySections.forEach(function(s){ spyObserver.observe(s); });

})();
