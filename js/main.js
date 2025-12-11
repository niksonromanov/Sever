document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('.site-nav .nav-link');
  links.forEach(a => {
    const href = a.getAttribute('href');
    const page = location.pathname.split('/').pop() || 'index.html';
    if (href === page) a.classList.add('active');
  });
  // Плавное появление hero-изображения при загрузке
  try {
    const hero = document.querySelector('.hero');
    if (hero) {
      // Небольшая задержка, чтобы дать браузеру отрисовать начальное состояние
      setTimeout(() => hero.classList.add('visible'), 60);
    }
  } catch (e) {
    // безопасно игнорируем ошибки
    console.error(e);
  }
  // === Добавляем canvas для снега и обработку переходов между страницами ===
  (function initSnowAndTransitions(){
    try {
      // canvas для фонового снега
      const canvasId = 'snow-canvas';
      if (!document.getElementById(canvasId)){
        const c = document.createElement('canvas');
        c.id = canvasId;
        document.body.appendChild(c);
      }
      const canvas = document.getElementById(canvasId);
      const ctx = canvas.getContext && canvas.getContext('2d');
      let W = canvas.width = window.innerWidth;
      let H = canvas.height = window.innerHeight;

      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!ctx || isReduced) return; // не инициализируем анимацию если в системе указано уменьшение движения

      const particles = [];
      const particleCount = Math.min(160, Math.floor((W*H)/60000)); // количество зависит от площади

      function rand(min,max){return Math.random()*(max-min)+min}

      for (let i=0;i<particleCount;i++){
        particles.push({
          x: Math.random()*W,
          y: Math.random()*H,
          r: rand(0.6,2.4),
          vx: rand(-0.2,0.8),
          vy: rand(0.3,1.2),
          a: rand(0.2,0.9)
        });
      }

      function resize(){
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
      }
      window.addEventListener('resize', resize);

      function draw(){
        ctx.clearRect(0,0,W,H);
        for(let p of particles){
          p.x += p.vx;
          p.y += p.vy;
          // небольшая ветровая боковая синусоида
          p.x += Math.sin((p.y + performance.now()/800)/60) * 0.4;
          if (p.y > H + 10){ p.y = -10; p.x = Math.random()*W; }
          if (p.x > W + 10) p.x = -10;
          if (p.x < -10) p.x = W + 10;
          ctx.beginPath();
          ctx.fillStyle = 'rgba(255,255,255,'+p.a+')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
          ctx.fill();
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);

      // Overlay для интенсивной метели при переходах
      let overlay = document.querySelector('.snow-overlay');
      if (!overlay){
        overlay = document.createElement('div');
        overlay.className = 'snow-overlay';
        document.body.appendChild(overlay);
      }

      // Перехватываем клики по внутренним ссылкам и показываем метель перед переходом
      document.addEventListener('click', (ev)=>{
        const a = ev.target.closest && ev.target.closest('a');
        if (!a) return;
        const href = a.getAttribute('href');
        if (!href) return;
        // игнорируем ссылки с протоколами (mailto:, tel:, http с внешними доменами) и якоря
        if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) return;
        const isExternal = /^(https?:)?\/\//i.test(href) && (new URL(href, location.href)).origin !== location.origin;
        if (isExternal) return; // не перехватываем внешние ссылки

        // перехватываем внутренние переходы
        ev.preventDefault();
        overlay.classList.add('visible');
        // усиливаем эффект снега временно: добавим больше частиц (временная вспышка)
        const extra = [];
        for(let i=0;i<80;i++) extra.push({x: Math.random()*W, y: Math.random()*H, r: rand(0.8,3.2), vx: rand(-1.2,1.6), vy: rand(1.2,3.4), a: rand(0.3,1)});
        particles.push(...extra);
        setTimeout(()=>{
          // возвращаемся к норме и переходим
          overlay.classList.remove('visible');
          // удаляем добавленные частицы
          particles.splice(-extra.length);
          window.location.href = (new URL(href, location.href)).pathname + (new URL(href, location.href)).search + (new URL(href, location.href)).hash;
        }, 700);
      }, {capture:true});

    } catch (err){ console.error('Snow init error', err) }
  })();

  // === Модальное окно для просмотра полноразмерных фото ===
  (function initImageModal(){
    try {
      // Создаём модальное окно, если его нет
      let modal = document.getElementById('image-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'image-modal';
        modal.className = 'modal';
        modal.innerHTML = '<div class="modal-content"><button class="modal-close">&times;</button><img id="modal-image" src="" alt=""></div>';
        document.body.appendChild(modal);
      }

      const modalImg = document.getElementById('modal-image');
      const closeBtn = document.querySelector('.modal-close');

      // Закрытие по клику на крестик
      closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
      });

      // Закрытие по клику вне изображения
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('active');
        }
      });

      // Закрытие по Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
          modal.classList.remove('active');
        }
      });

      // Добавляем обработчики для всех карточек с фото
      const photoCards = document.querySelectorAll('.video-card[data-image]');
      photoCards.forEach(card => {
        card.addEventListener('click', () => {
          const imgSrc = card.getAttribute('data-image');
          modalImg.src = imgSrc;
          modal.classList.add('active');
        });
      });

    } catch (err){ console.error('Modal init error', err) }
  })();
});
