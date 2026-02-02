/* ============================================
   CHAGAFX — JAVASCRIPT — 7 SECOND ROTATION
   ============================================ */

// ===== PARTICLE SYSTEM (green-tinted) =====
(function(){
  const canvas = document.getElementById('particleCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];

  function resize(){ canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor(){ this.reset(); }
    reset(){
      this.x = Math.random()*canvas.width;
      this.y = Math.random()*canvas.height;
      this.size = Math.random()*1.4+0.3;
      this.speedX = (Math.random()-0.5)*0.35;
      this.speedY = (Math.random()-0.5)*0.35;
      this.opacity = Math.random()*0.35+0.06;
      this.hue = Math.random()*30+140;
    }
    update(){
      this.x += this.speedX;
      this.y += this.speedY;
      if(this.x<0||this.x>canvas.width) this.speedX*=-1;
      if(this.y<0||this.y>canvas.height) this.speedY*=-1;
    }
    draw(){
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI*2);
      ctx.fillStyle = `hsla(${this.hue},90%,50%,${this.opacity})`;
      ctx.fill();
    }
  }

  const count = Math.min(130, Math.floor((canvas.width*canvas.height)/13000));
  for(let i=0;i<count;i++) particles.push(new Particle());

  function connectLines(){
    const dist=140;
    for(let i=0;i<particles.length;i++){
      for(let j=i+1;j<particles.length;j++){
        const dx=particles[i].x-particles[j].x;
        const dy=particles[i].y-particles[j].y;
        const d=Math.sqrt(dx*dx+dy*dy);
        if(d<dist){
          ctx.beginPath();
          ctx.strokeStyle=`hsla(145,90%,50%,${0.07*(1-d/dist)})`;
          ctx.lineWidth=0.6;
          ctx.moveTo(particles[i].x,particles[i].y);
          ctx.lineTo(particles[j].x,particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{p.update();p.draw();});
    connectLines();
    requestAnimationFrame(animate);
  }
  animate();
})();

// ===== NAVBAR SCROLL =====
window.addEventListener('scroll',()=>{
  const nav = document.getElementById('mainNav');
  if(nav) nav.classList.toggle('scrolled', window.scrollY>50);
});

// ===== ACTIVE NAV LINK =====
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');
window.addEventListener('scroll',()=>{
  let cur='';
  sections.forEach(s=>{ if(window.scrollY >= s.offsetTop-100) cur=s.id; });
  navLinks.forEach(l=>{ l.classList.toggle('active', l.getAttribute('href')==='#'+cur); });
});

// ============================================
// TRADE CAROUSEL — 20 images, 7-SECOND ROTATION
// auto-rotate every 7s, progress bar + dots
// ============================================

(function(){
  const track = document.getElementById('carouselTrack');
  if(!track) return;
  
  const TOTAL = 20;
  const PER_PAGE = 4;
  const PAGES = Math.ceil(TOTAL / PER_PAGE);

  // Build 20 simple image cards: image1.jpg to image20.jpg
  for(let i=1; i<=TOTAL; i++){
    const imgName = `image${i}.jpg`;
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.innerHTML = `
      <div class="trade-card">
        <div class="trade-img-wrap">
          <img src="${imgName}" alt="Trade Setup ${i}" class="trade-img">
        </div>
      </div>`;
    track.appendChild(slide);
  }

  // ---- Dots ----
  const dotsEl = document.getElementById('carouselDots');
  if(!dotsEl) return;
  
  for(let p=0; p<PAGES; p++){
    const dot = document.createElement('div');
    dot.className = 'carousel-dot' + (p===0?' active':'');
    dot.onclick = ()=> goToPage(p);
    dotsEl.appendChild(dot);
  }

  // ---- State ----
  let currentPage = 0;
  let autoTimer   = null;
  let progressTimer = null;
  let progressPercent = 0;
  const INTERVAL = 7000; // 7 SECONDS
  const PROGRESS_TICK = 100;

  // ---- Render ----
  function renderPage(){
    let perPage = PER_PAGE;
    if(window.innerWidth <= 600)  perPage = 1;
    else if(window.innerWidth <= 992) perPage = 2;

    const slideWidth = 100 / perPage;
    track.querySelectorAll('.carousel-slide').forEach(s=>{
      s.style.flex = `0 0 ${slideWidth}%`;
      s.style.maxWidth = `${slideWidth}%`;
    });

    const offset = currentPage * perPage;
    const maxOffset = TOTAL - perPage;
    const safeOffset = Math.min(offset, maxOffset);
    track.style.transform = `translateX(-${safeOffset * slideWidth}%)`;

    const totalPages = Math.ceil(TOTAL / perPage);
    rebuildDots(totalPages);
    dotsEl.querySelectorAll('.carousel-dot').forEach((d,i)=> d.classList.toggle('active', i===currentPage));
  }

  function rebuildDots(totalPages){
    const existing = dotsEl.children.length;
    if(existing === totalPages) return;
    dotsEl.innerHTML = '';
    for(let i=0;i<totalPages;i++){
      const dot = document.createElement('div');
      dot.className = 'carousel-dot'+(i===currentPage?' active':'');
      dot.onclick = ()=>{ goToPage(i); };
      dotsEl.appendChild(dot);
    }
  }

  function getPerPage(){
    if(window.innerWidth<=600)  return 1;
    if(window.innerWidth<=992)  return 2;
    return 4;
  }
  function getTotalPages(){ return Math.ceil(TOTAL/getPerPage()); }

  function goToPage(p){
    const tp = getTotalPages();
    currentPage = ((p % tp) + tp) % tp;
    renderPage();
    resetAutoTimer();
  }

  window.changeSlide = function(dir){ goToPage(currentPage + dir); };

  function resetAutoTimer(){
    clearInterval(autoTimer);
    clearInterval(progressTimer);
    progressPercent = 0;
    const progressEl = document.getElementById('carouselProgress');
    if(progressEl) progressEl.style.width = '0%';

    autoTimer = setInterval(()=>{
      goToPage(currentPage+1);
    }, INTERVAL);

    progressTimer = setInterval(()=>{
      progressPercent += (100 / (INTERVAL/PROGRESS_TICK));
      if(progressPercent > 100) progressPercent = 100;
      if(progressEl) progressEl.style.width = progressPercent+'%';
    }, PROGRESS_TICK);
  }

  renderPage();
  resetAutoTimer();
  window.addEventListener('resize', renderPage);
})();

// ===== FAQ ACCORDION =====
function toggleFaq(btn){
  const item = btn.parentElement;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i=>i.classList.remove('open'));
  if(!isOpen) item.classList.add('open');
}

// ===== NEWSLETTER =====
function subscribeNewsletter(){
  const input = document.getElementById('newsletterEmail');
  const msg   = document.getElementById('newsletterMsg');
  if(!input || !msg) return;
  
  const email = input.value.trim();
  msg.className = '';
  if(!email){ msg.textContent='Please enter your email address.'; msg.classList.add('error'); return; }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ msg.textContent='Please enter a valid email.'; msg.classList.add('error'); return; }
  msg.textContent='🎉 You\'re subscribed! Welcome to the Chagafx newsletter.';
  input.value='';
}

// ===== CONTACT FORM =====
function submitContact(e){
  e.preventDefault();
  const msg = document.getElementById('contactMsg');
  if(!msg) return;
  
  msg.className='';
  const name    = document.getElementById('contactName')?.value.trim();
  const email   = document.getElementById('contactEmail')?.value.trim();
  const subject = document.getElementById('contactSubject')?.value;
  const message = document.getElementById('contactMessage')?.value.trim();
  
  if(!name||!email||!subject||!message){ 
    msg.textContent='Please fill in all required fields.'; 
    msg.classList.add('error'); 
    return; 
  }
  
  msg.textContent='✅ Message sent! Chagafx will get back to you soon.';
  const form = document.getElementById('contactForm');
  if(form) form.reset();
}

// ===== SCROLL REVEAL =====
function checkReveal(){
  const trigger = window.innerHeight*0.88;
  document.querySelectorAll('.reveal').forEach(el=>{
    if(el.getBoundingClientRect().top < trigger) el.classList.add('visible');
  });
}
window.addEventListener('scroll', checkReveal);
window.addEventListener('load', checkReveal);

document.addEventListener('DOMContentLoaded',()=>{
  ['.pattern-card','.broker-card','.faq-item','.contact-info-card','.insta-tile'].forEach(sel=>{
    document.querySelectorAll(sel).forEach((el,i)=>{
      el.classList.add('reveal');
      el.style.transitionDelay = (i%3)*0.1+'s';
    });
  });
  setTimeout(checkReveal,120);
});

// ===== MOBILE NAV CLOSE =====
document.querySelectorAll('.nav-link').forEach(link=>{
  link.addEventListener('click',()=>{
    const col = document.getElementById('navbarNav');
    if(col && typeof bootstrap !== 'undefined'){
      const bs = bootstrap.Collapse.getInstance(col);
      if(bs) bs.hide();
    }
  });
});
