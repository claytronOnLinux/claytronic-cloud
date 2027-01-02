// Low-resolution mist over a local map. No location services or tile requests.
(() => {
  const surface = document.querySelector('.map-surface');
  const canvas = surface.querySelector('canvas');
  const replay = document.querySelector('.replay');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  if (!ctx || !('IntersectionObserver' in window)) return;

  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => x*x*(3-2*x);
  const mix = (a,b,t) => a+(b-a)*t;
  const grid = Float32Array.from({length: 256*256}, () => Math.random() - .5);
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y);
    const dx = smooth(x-i), dy = smooth(y-j);
    const at = (u,v) => grid[(u&255) + ((v&255)<<8)];
    return mix(mix(at(i,j), at(i+1,j), dx), mix(at(i,j+1), at(i+1,j+1), dx), dy);
  }

  let frame, active = false, start, field, fog, center, maxRadius, finished;
  function prepare() {
    const w = canvas.width = Math.round(surface.clientWidth/3);
    const h = canvas.height = Math.round(surface.clientHeight/3);
    const city = surface.querySelector('.city').getBoundingClientRect();
    center = (city.left + city.width/2 - surface.getBoundingClientRect().left)/3;
    maxRadius = Math.hypot(w - center, h/2);
    fog = ctx.createImageData(w,h);
    field = new Float32Array(w*h);
    for (let i=0;i<w*h;i++) {
      const x=i%w, y=Math.floor(i/w);
      const value=noise(x/37,y/37)+.55*noise(x/16,y/16)+.3*noise(x/8,y/8)+.16*noise(x/4,y/4);
      const tint=clamp(.5+value);
      fog.data[i*4]=21+tint*23;
      fog.data[i*4+1]=34+tint*29;
      fog.data[i*4+2]=72+tint*44;
      field[i]=Math.hypot(x-center,y-h/2)/maxRadius+value*.29;
    }
  }
  function draw(now) {
    const t = finished ? 1 : clamp((now-start)/2400);
    const radius = 1.1*(1-(1-t)**2)-.25;
    for(let i=0;i<field.length;i++){
      fog.data[4*i+3]=236*smooth(clamp((field[i]-radius+.16)/.36));
    }
    ctx.putImageData(fog,0,0);
    if (t<1) frame=requestAnimationFrame(draw);
    else finished=true;
  }
  function play() {
    cancelAnimationFrame(frame);
    finished=false;
    start=performance.now();
    draw(start);
  }
  function update() {
    cancelAnimationFrame(frame);
    const paused = motion.matches || !surface.clientWidth || !surface.clientHeight;
    canvas.hidden=replay.hidden=paused;
    if (paused) return;
    prepare();
    if (finished) draw(performance.now());
    else if (active) play();
    else {ctx.fillStyle='#16254a';ctx.fillRect(0,0,canvas.width,canvas.height)}
  }
  const observer = new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    active=true;
    observer.disconnect();
    update();
  },{threshold:0.22});
  observer.observe(surface);
  replay.addEventListener('click', () => {
    if (!motion.matches) play();
  });
  motion.addEventListener('change',update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(surface);
  else {update();window.addEventListener('resize',update)}
  function clearPatch(event) {
    if (motion.matches || !finished) return;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX-bounds.left)/3, y = (event.clientY-bounds.top)/3;
    const brush=ctx.createRadialGradient(x,y,6,x,y,32);
    brush.addColorStop(0,'#000');
    brush.addColorStop(1,'transparent');
    ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle=brush;
    ctx.fillRect(x-32,y-32,64,64);
    ctx.globalCompositeOperation='source-over';
  }
  replay.addEventListener('pointermove',clearPatch);
})();
