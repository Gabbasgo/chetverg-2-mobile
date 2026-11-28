(function(){
  /* reveal on scroll */
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  } else els.forEach(function(el){el.classList.add('in')});

  /* jump to contacts */
  var ct=document.getElementById('contacts'),dn=document.getElementById('dn');
  if(ct && dn) {
    function go(e){e&&e.preventDefault();window.scrollTo({top:ct.offsetTop,behavior:'auto'})}
    dn.addEventListener('click',go);
    document.querySelectorAll('[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();ct.scrollIntoView({behavior:'smooth'})})});
    var about=document.getElementById('about');
    function chk(){
      var y=window.scrollY||document.documentElement.scrollTop,vh=window.innerHeight;
      var show=y+vh*.5>about.offsetTop && y+vh<ct.offsetTop+vh*.55 && y<ct.offsetTop-vh*.2;
      dn.classList.toggle('on',show);
    }
    window.addEventListener('scroll',chk,{passive:true});window.addEventListener('resize',chk);chk();
  }

  /* slider */
  var N=12,i=0,tr=document.getElementById('tr'),sl=document.getElementById('slider');
  if(tr && sl){
    for(var k=1;k<=N;k++){var im=new Image();im.src='assets/slides/slide-'+(k<10?'0':'')+k+'.jpg';im.alt='Слайд '+k;im.draggable=false;if(k>2)im.loading='lazy';tr.appendChild(im)}
    function set(n){i=(n+N)%N;tr.style.transform='translateX('+(-i*100)+'%)'}
    var btnP = sl.querySelector('.p'), btnN = sl.querySelector('.n');
    if(btnP) btnP.addEventListener('click',function(){set(i-1)});
    if(btnN) btnN.addEventListener('click',function(){set(i+1)});
    var sx=null;
    tr.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    tr.addEventListener('touchend',function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>35)set(i+(d<0?1:-1));sx=null});
  }

  /* form -> Formspree */
  var f = document.getElementById('form');
  if(!f) return; /* Если формы нет, дальше не выполняем код */
  
  var f1 = document.getElementById('f1');
  var f2 = document.getElementById('f2');
  var f3 = document.getElementById('f3');
  var agree = document.getElementById('agree');

  // === МАСКА ТЕЛЕФОНА ===
  if(f2) {
    f2.addEventListener('input', function(e) {
      var val = this.value;
      if (/[a-zA-Z@]/.test(val)) { this.classList.remove('er'); return; }
      
      var digits = val.replace(/\D/g, '');
      if (digits.length === 0) { this.value = ''; return; }
      
      if (digits[0] === '8') { digits = '7' + digits.slice(1); } 
      else if (digits[0] === '9') { digits = '7' + digits; }
      
      if (digits.length > 11) { digits = digits.slice(0, 11); }
      
      var formatted = '+7';
      if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
      if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
      if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
      if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);
      
      this.value = formatted;
    });
  }

  // === ОЧИСТКА ОШИБОК ПРИ ВВОДЕ ===
  [f1, f2, f3].forEach(function(x) {
    if(x) x.addEventListener('input', function() { x.classList.remove('er'); });
  });
  if(agree) {
    agree.addEventListener('change', function() {
      this.parentElement.classList.remove('er');
    });
  }

  // === ОТПРАВКА ===
  f.addEventListener('submit', function(e) {
    e.preventDefault();
    var submitBtn = this.querySelector('button[type="submit"]');
    var hasError = false;

    // Сброс старых ошибок
    if(f1) f1.classList.remove('er');
    if(f2) f2.classList.remove('er');
    if(f3) f3.classList.remove('er');
    if(agree) agree.parentElement.classList.remove('er');

    // Проверки
    if (f1 && !f1.value.trim()) { f1.classList.add('er'); hasError = true; }

    if(f2) {
      var contactVal = f2.value.trim();
      if (!contactVal) { f2.classList.add('er'); hasError = true; }
      else if (!/[a-zA-Z@]/.test(contactVal)) {
        var digits = contactVal.replace(/\D/g, '');
        if (digits.length !== 11) { f2.classList.add('er'); hasError = true; }
      }
    }

    if(f3) {
      var emailVal = f3.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) { f3.classList.add('er'); hasError = true; }
    }

    if (agree && !agree.checked) { agree.parentElement.classList.add('er'); hasError = true; }

    if (hasError) return;

    // Отправка на Formspree
    if(submitBtn) {
      submitBtn.innerText = 'Отправка...';
      submitBtn.disabled = true;
    }
    
    var formData = new FormData(this);

    fetch('https://formspree.io/f/xvkknjoa', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(function(response) {
      if (response.ok) {
        if(submitBtn) {
          submitBtn.innerText = 'Спасибо, скоро вернёмся!';
          submitBtn.style.fontSize = '0.95rem';
          submitBtn.style.backgroundColor = 'var(--sage)';
          submitBtn.style.color = 'var(--dark)';
        }
        
        f.reset(); // Очищаем форму

        setTimeout(function() {
          if(submitBtn) {
            submitBtn.innerText = 'Отправить';
            submitBtn.style.fontSize = '';
            submitBtn.style.backgroundColor = '';
            submitBtn.style.color = '';
            submitBtn.disabled = false;
          }
        }, 1500);
      } else {
        if(submitBtn) {
          submitBtn.innerText = 'Ошибка. Попробуйте ещё раз';
          submitBtn.disabled = false;
        }
      }
    })
    .catch(function(error) {
      console.error(error);
      if(submitBtn) {
        submitBtn.innerText = 'Ошибка сети. Попробуйте ещё раз';
        submitBtn.disabled = false;
      }
    });
  });
})();
