(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('is-open');
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        nav.classList.remove('is-open');
      }
    });
  }

  const progress = document.getElementById('reading-progress');
  const updateProgress = () => {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, percent)) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const revealTargets = document.querySelectorAll('.discipline-card, .project-card, .process-grid article, .journal-card, .principle-card');
  revealTargets.forEach((item, index) => {
    item.classList.add('reveal');
    item.style.transitionDelay = (index % 4) * 70 + 'ms';
  });
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(item => observer.observe(item));
  } else {
    revealTargets.forEach(item => item.classList.add('is-visible'));
  }

  // Touch and pointer responsive constellation: interaction reshapes nearby connections.
  const canvas=document.getElementById('idea-field');
  if(canvas){
    const ctx=canvas.getContext('2d'),host=canvas.parentElement,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w=0,h=0,dpr=1,points=[],pointer={x:-999,y:-999},phase=0;
    const build=()=>{points=[];const n=Math.max(38,Math.min(78,Math.round(w*h/6200)));for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=.18+Math.random()*.32,x=w*(.5+Math.cos(a)*r),y=h*(.5+Math.sin(a)*r);points.push({x,y,r:1.1+Math.random()*2,seed:Math.random()*6.28});}};
    const resize=()=>{const r=host.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);build();paint();};
    const paint=()=>{ctx.clearRect(0,0,w,h);const cx=w/2,cy=h/2;
      const nodes=points.map((p,i)=>{const drift=reduce?0:Math.sin(phase*.65+p.seed)*5;let x=p.x+Math.cos(phase*.28+p.seed)*drift,y=p.y+Math.sin(phase*.31+p.seed)*drift;const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy);if(d<125){const f=(1-d/125)*.32;x+=dx*f;y+=dy*f;}return{x,y,r:p.r,i};});
      nodes.forEach((a,i)=>nodes.map((b,j)=>({b,j,d:Math.hypot(a.x-b.x,a.y-b.y)})).filter(v=>v.j>i&&v.d<112).sort((u,v)=>u.d-v.d).slice(0,3).forEach(({b,d})=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2+(cy-a.y)*.055,(a.y+b.y)/2+(a.x-cx)*.055,b.x,b.y);ctx.strokeStyle='rgba(53,83,69,'+(0.2*(1-d/125))+')';ctx.lineWidth=.8;ctx.stroke();}));
      nodes.forEach(p=>{const d=Math.hypot(p.x-pointer.x,p.y-pointer.y),active=d<115;ctx.beginPath();ctx.arc(p.x,p.y,p.r+(active?1.7:0),0,Math.PI*2);ctx.fillStyle=active?'#b85d40':(p.i%7===0?'#8a684c':'#536f5d');ctx.fill();});
      const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,Math.min(w,h)*.28);glow.addColorStop(0,'rgba(255,250,232,.64)');glow.addColorStop(1,'rgba(255,250,232,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      if(!reduce){phase+=.008;requestAnimationFrame(paint);}
    };
    const locate=e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top;};
    canvas.addEventListener('pointermove',e=>{locate(e);if(reduce)paint();});
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture?.(e.pointerId);locate(e);if(reduce)paint();});
    const reset=()=>{pointer.x=-999;pointer.y=-999;if(reduce)paint();};
    canvas.addEventListener('pointerup',reset);canvas.addEventListener('pointercancel',reset);canvas.addEventListener('pointerleave',reset);
    if('ResizeObserver'in window)new ResizeObserver(resize).observe(host);else window.addEventListener('resize',resize);resize();
  }

})();