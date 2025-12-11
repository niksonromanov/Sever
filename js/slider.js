class Slider {
  constructor(containerSelector, {autoPlay = true, interval = 5000} = {}) {
    const el = document.querySelector(containerSelector);
    if (!el) return;
    this.container = el;
    this.slidesWrap = this.container.querySelector('.slides');
    this.slides = Array.from(this.slidesWrap.children);
    this.total = this.slides.length;
    this.index = 0;
    this.interval = interval;
    this.timer = null;

    this.prevBtn = this.container.querySelector('.slider-btn.prev');
    this.nextBtn = this.container.querySelector('.slider-btn.next');
    this.prevBtn?.addEventListener('click', ()=> this.prev());
    this.nextBtn?.addEventListener('click', ()=> this.next());

    window.addEventListener('resize', ()=> this.updateWidth());
    this.updateWidth();

    if (autoPlay) this.play();
    this.container.addEventListener('mouseenter', ()=> this.pause());
    this.container.addEventListener('mouseleave', ()=> this.play());
  }

  updateWidth(){
    this.width = this.container.clientWidth;
    this.slides.forEach(s => s.style.minWidth = this.width + 'px');
    this.goto(this.index, false);
  }

  goto(idx, animate = true){
    if (idx < 0) idx = this.total - 1;
    if (idx >= this.total) idx = 0;
    this.index = idx;
    if (!animate) this.slidesWrap.style.transition = 'none';
    else this.slidesWrap.style.transition = '';
    const x = - this.index * this.width;
    this.slidesWrap.style.transform = `translateX(${x}px)`;
    if (!animate) {
      void this.slidesWrap.offsetWidth;
      this.slidesWrap.style.transition = '';
    }
  }

  next(){ this.goto(this.index + 1) }
  prev(){ this.goto(this.index - 1) }

  play(){
    if (this.timer) return;
    this.timer = setInterval(()=> this.next(), this.interval);
  }

  pause(){
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
  }
}

document.addEventListener('DOMContentLoaded', function(){
  try {
    window.siteSlider = new Slider('#sever-slider', {autoPlay:true, interval:4000});
  } catch(e) {
    console.warn('Slider init error', e);
  }
});
