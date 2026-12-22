/**
 * Moves the cone and its surround in the subwoofer photo. Each pixel is shifted along the
 * speaker's axis: fully inside the cone, less across the rubber surround, not at all from the
 * frame outwards. Without WebGL the photo stays as it is.
 */
const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}';
const FRAGMENT = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 crop;uniform float push;
float hold(vec2 q){vec2 d=(q-vec2(.5695,.6285))*1440.;float c=cos(.3316),s=sin(.3316);
vec2 e=vec2(d.x*c-d.y*s,d.x*s+d.y*c)/vec2(612.,428.);return 1.-smoothstep(.66,.985,length(e));}
void main(){vec2 q=crop.xy+v*crop.zw;vec2 mid=vec2(.566,.607);
vec2 o=q;for(int i=0;i<3;i++){float k=hold(o)*push;o=q+vec2(-.003,.017)*k-(q-mid)*k*.03;}
float k=hold(o);vec4 c=texture2D(t,o);c.rgb*=1.+push*.10*k;gl_FragColor=c;}`;

const section = document.querySelector<HTMLElement>('[data-sub]');
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** A bass hit: a fast push out, then a damped swing back to rest. */
const HITS = [0, 420, 840, 1050];
const LENGTH = 1900;
const swing = (ms: number) => HITS.reduce((sum, at) => {
  const t = (ms - at) / 1000;
  return t <= 0 ? sum : sum + Math.sin(t * 2 * Math.PI * 5.2) * Math.exp(-t * 9) * 1.55;
}, 0);

function prepare(box: HTMLElement) {
  const canvas = box.querySelector('canvas')!;
  const photo = box.querySelector('img')!;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo);

  let frame = 0;
  const play = () => {
    cancelAnimationFrame(frame);
    const { width, height } = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The same crop as object-fit: cover with object-position 50% 70%, on a square photo.
    const w = Math.min(1, width / height);
    const h = Math.min(1, height / width);
    gl.uniform4f(gl.getUniformLocation(program, 'crop'), (1 - w) * 0.5, (1 - h) * 0.7, w, h);
    const push = gl.getUniformLocation(program, 'push');
    const start = performance.now();
    const draw = (now: number) => {
      const ms = now - start;
      gl.uniform1f(push, ms < LENGTH ? swing(ms) : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.style.visibility = ms < LENGTH ? 'visible' : 'hidden';
      if (ms < LENGTH) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
  };
  const button = section!.querySelector<HTMLButtonElement>('[data-pulse]')!;
  button.hidden = false;
  button.addEventListener('click', play);
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    setTimeout(play, 250);
  }, { threshold: 0.6 });
  seen.observe(box);
}

if (section && !still.matches) {
  const box = section.querySelector<HTMLElement>('.cone')!;
  const photo = box.querySelector('img')!;
  const near = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    photo.loading = 'eager';
    try {
      await photo.decode();
      prepare(box);
    } catch {
      // The photo did not load; nothing to move.
    }
  }, { rootMargin: '400px' });
  near.observe(box);
}
