// Hero background: a domain-warped noise field in WebGL, tinted with the .NET violet.
// No dependencies. Pauses when off-screen or the tab is hidden; static frame for reduced motion.
export function startHeroGL(canvas, { reduce = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return; }

  const vert = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const frag = `
    precision mediump float;
    uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){
      vec2 i = floor(p), f = fract(p);
      float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
      vec2 u = f*f*(3.-2.*f);
      return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
    }
    float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<5;i++){ v += a*noise(p); p *= 2.02; a *= .5; } return v; }
    void main(){
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y;
      float t = uTime * .045;
      vec2 m = (uMouse - .5) * vec2(uRes.x/uRes.y, 1.);
      float md = length(p - m);
      vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 3.1));
      vec2 r = vec2(fbm(p*2.2 + 2.*q + vec2(1.7, 9.2) + t*1.3), fbm(p*2.2 + 2.*q + vec2(8.3, 2.8) - t));
      r += .25 * exp(-md*3.) ;
      float f = fbm(p*1.8 + 2.4*r);
      vec3 bg = vec3(.039, .039, .043);
      vec3 violet = vec3(.427, .290, 1.0);
      vec3 deep = vec3(.17, .12, .40);
      vec3 col = mix(bg, deep, smoothstep(.35, .85, f));
      col = mix(col, violet, smoothstep(.62, 1.05, f + .15*length(r)) * .55);
      col += violet * .10 * exp(-md*4.);
      // fade toward the left/bottom so text stays readable
      float mask = smoothstep(.05, .75, uv.x) * smoothstep(.0, .45, uv.y);
      col = mix(bg, col, .35 + .65*mask);
      // vignette + grain
      col *= 1. - .55*pow(length(uv-.5)*1.25, 2.2);
      col += (hash(gl_FragCoord.xy + uTime) - .5) * .025;
      gl_FragColor = vec4(col, 1.);
    }`;

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');

  const scale = 0.5; // half resolution is enough, the field is blurry anyway
  const resize = () => {
    const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
    const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
  };

  const mouse = { x: .72, y: .55, tx: .72, ty: .55 };
  window.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = 1 - (e.clientY - r.top) / r.height;
  }, { passive: true });

  let running = !reduce, visible = true, raf = 0;
  const start = performance.now();
  const frame = now => {
    mouse.x += (mouse.tx - mouse.x) * .04;
    mouse.y += (mouse.ty - mouse.y) * .04;
    resize();
    gl.uniform1f(uTime, reduce ? 12 : (now - start) / 1000);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (running && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running) kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running) kick(); });
  window.addEventListener('resize', () => { if (!running) kick(); });
  canvas.classList.add('ready');
  kick();
}
