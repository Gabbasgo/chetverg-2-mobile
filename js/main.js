(function(){
  /* reveal on scroll */
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el){io.observe(el)});
  } else els.forEach(function(el){el.classList.add('in')});

  /* jump to contacts */
  var ct=document.getElementById('contacts'),dn=document.getElementById('dn');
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

  /* slider */
    /* form -> Formspree */
  var f = document.getElementById('form');
  var f1 = document.getElementById('f1');
  var f2 = document.getElementById('f2');
  var f3 = document.getElementById('f3');
  var agree = document.getElementById('agree');

  // === МАСКА ТЕЛЕФОНА ===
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

  // === ОЧИСТКА ОШИБОК ПРИ ВВОДЕ ===
  [f1, f2, f3].forEach(function(x) {
    x.addEventListener('input', function() { x.classList.remove('er'); });
  });
  agree.addEventListener('change', function() {
    this.parentElement.classList.remove('er');
  });

  // === ОТПРАВКА ===
  f.addEventListener('submit', function(e) {
    e.preventDefault();
    var submitBtn = this.querySelector('button[type="submit"]');
    var hasError = false;

    // Сброс старых ошибок
    f1.classList.remove('er');
    f2.classList.remove('er');
    f3.classList.remove('er');
    agree.parentElement.classList.remove('er');

    // Проверки
    if (!f1.value.trim()) { f1.classList.add('er'); hasError = true; }

    var contactVal = f2.value.trim();
    if (!contactVal) { f2.classList.add('er'); hasError = true; }
    else if (!/[a-zA-Z@]/.test(contactVal)) {
      var digits = contactVal.replace(/\D/g, '');
      if (digits.length !== 11) { f2.classList.add('er'); hasError = true; }
    }

    var emailVal = f3.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) { f3.classList.add('er'); hasError = true; }

    if (!agree.checked) { agree.parentElement.classList.add('er'); hasError = true; }

    if (hasError) return;

    // Отправка на Formspree
    submitBtn.innerText = 'Отправка...';
    submitBtn.disabled = true;
    var formData = new FormData(this);

    fetch('https://formspree.io/f/xvkknjoa', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(function(response) {
      if (response.ok) {
        submitBtn.innerText = 'Спасибо, скоро вернёмся!';
        submitBtn.style.fontSize = '0.95rem'; // Немного уменьшаем для мобилки
        submitBtn.style.backgroundColor = 'var(--sage)'; // Зеленый
        submitBtn.style.color = 'var(--dark)';
        
        f.reset(); // Очищаем форму

        setTimeout(function() {
          submitBtn.innerText = 'Отправить';
          submitBtn.style.fontSize = '';
          submitBtn.style.backgroundColor = '';
          submitBtn.style.color = '';
          submitBtn.disabled = false;
        }, 1500);
      } else {
        submitBtn.innerText = 'Ошибка. Попробуйте ещё раз';
        submitBtn.disabled = false;
      }
    })
    .catch(function(error) {
      console.error(error);
      submitBtn.innerText = 'Ошибка сети. Попробуйте ещё раз';
      submitBtn.disabled = false;
    });
  });
  })();
