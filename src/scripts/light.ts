/**
 * Lights one real photo in stages. The photo is split in linear light into three parts that always add back up to
 * the photo itself: the light bars, the red underglow, and everything else. A second layer shows the same car under
 * plain overhead light and is only used while light passes over it. With every part at full, the output is the photo.
 */
export interface Levels {
  /** Light on everything that is neither a bar nor red. */
  ambient: number;
  /** Position of the overhead light on its way over the car, and how strong it is. */
  sweep: number;
  pass: number;
  /** Overhead light left on evenly, and the part left behind by the pass. */
  overhead: number;
  behind: number;
  /** Progress of the bars switching on and of the red spreading, 0 to 1. */
  bars: number;
  spill: number;
  red: number;
}
export const settled: Levels = { ambient: 1, sweep: 2, pass: 0, overhead: 0, behind: 0, bars: 1, spill: 0, red: 1 };

const vertex = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;
const fragment = `precision highp float;varying vec2 v;
uniform sampler2D photo,shop,maps;uniform vec4 fit;uniform vec2 mapSize;
uniform float ambient,sweep,pass,overhead,behind,bars,spill,red,done,seed;
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
float map(vec2 u,float n){float h=.5/mapSize.y;return texture2D(maps,vec2(u.x,(n+clamp(u.y,h,1.-h))/5.)).r;}
void main(){
  vec3 raw=texture2D(photo,v).rgb;
  if(done>.5){gl_FragColor=vec4(raw,1.);return;}
  vec2 u=fit.xy+v*fit.zw;
  vec3 P=lin(raw),S=lin(texture2D(shop,u).rgb);
  float w=map(u,0.),start=map(u,1.),turn=map(u,2.)*1.25,near=map(u,3.),far=map(u,4.);
  vec3 lamp=P*w;
  vec3 glow=vec3(max(0.,P.r-1.05*max(P.g,P.b))*(1.-w),0.,0.);
  vec3 rest=P-lamp-glow;
  float on=smoothstep(0.,1.,(bars*1.16-start*.92-(1.-w)*.08)/.16);
  float lit=smoothstep(.1,.9,bars);
  float r=smoothstep(0.,1.,(red*1.9-far)/.9);
  float x=sweep-turn;
  float band=x<0.?exp(-x*x/.0072):exp(-x*x/.05);
  float passed=smoothstep(-.12,.2,x);
  float shine=dot(S,vec3(.3,.5,.2));
  vec3 over=S*(overhead+pass*band*(1.+3.5*smoothstep(.02,.35,shine))+behind*passed+spill*near*lit);
  float level=ambient+(1.-ambient)*near*lit*.8;
  vec3 c=rest*level+lamp*on+glow*r+over;
  float grain=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453)-.5;
  gl_FragColor=vec4(srgb(min(c,1.))+grain/255.,1.);
}`;

const names = ['ambient', 'sweep', 'pass', 'overhead', 'behind', 'bars', 'spill', 'red'] as const;
const load = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
};

export interface Stage {
  /** Gives the picture back to the stylesheet, for a new window size. */
  release(): void;
  draw(levels: Levels): void;
  /** Shows the untouched picture and puts the canvas away. */
  rest(fade?: boolean): void;
  wake(): void;
  /** Fewer pixels, for a device that cannot keep up. */
  lighten(): void;
}

export async function light(scene: HTMLElement): Promise<Stage> {
  const photo = scene.querySelector('img')!;
  const canvas = scene.querySelector('canvas')!;
  const tall = !!scene.dataset.tall && matchMedia(scene.dataset.tall).matches;
  const pick = (name: string) => scene.dataset[tall ? `${name}Tall` : name]!;
  await photo.decode();
  // The page's own picture reports a rounded size on dense screens. The same file, loaded plainly, gives the true one.
  const [shop, maps, file] = await Promise.all([load(pick('shop')), load(pick('maps')), load(photo.currentSrc)]);

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  if (!gl) throw new Error('No WebGL');
  if (gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)!.precision < 20) throw new Error('No high precision');
  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Shader');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries([...names, 'done', 'seed', 'fit', 'mapSize', 'photo', 'shop', 'maps'].map((name) => [name, gl.getUniformLocation(program, name)]));

  const texture = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
  };
  texture(0, file);
  texture(1, shop);
  texture(2, maps);
  (['photo', 'shop', 'maps'] as const).forEach((name, unit) => gl.uniform1i(at[name], unit));
  gl.uniform2f(at.mapSize, maps.naturalWidth, maps.naturalHeight / 5);

  // The photo is scaled by the browser itself, at the size and crop the picture on the page has, so both look identical.
  const sheet = document.createElement('canvas');
  const pen = sheet.getContext('2d', { alpha: false })!;
  let size = '';
  let budget = 4_200_000;
  const measure = () => {
    const box = scene.parentElement!.getBoundingClientRect();
    const style = getComputedStyle(scene);
    const [width, height, left, top] = [style.width, style.height, style.left, style.top].map(parseFloat);
    const ratio = devicePixelRatio;
    const key = `${width} ${height} ${ratio} ${budget}`;
    if (key === size) return;
    size = key;
    // Picture and canvas are both placed on whole screen pixels, so one can take over from the other unseen.
    const [originX, originY] = [(box.left + left) * ratio, (box.top + scrollY + top) * ratio];
    const place = (element: HTMLElement, x: number, y: number, w: number, h: number) => {
      const [x1, y1, x2, y2] = [x, y, x + w, y + h].map(Math.round);
      Object.assign(element.style, { left: `${(x1 - originX) / ratio}px`, top: `${(y1 - originY) / ratio}px`, width: `${(x2 - x1) / ratio}px`, height: `${(y2 - y1) / ratio}px`, maxWidth: 'none' });
      return [x1, y1, x2 - x1, y2 - y1];
    };
    photo.removeAttribute('style');
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((value) => parseFloat(value) / 100);
    const cover = Math.max(width / file.naturalWidth, height / file.naturalHeight) * ratio;
    const [w0, h0] = [file.naturalWidth * cover, file.naturalHeight * cover];
    const [cx, cy, cw, ch] = place(canvas, originX, originY, width * ratio, height * ratio);
    const [ix, iy, iw, ih] = place(photo, originX + (width * ratio - w0) * px, originY + (height * ratio - h0) * py, w0, h0);
    const scale = Math.min(1, Math.sqrt(budget / (cw * ch)));
    canvas.width = sheet.width = Math.round(cw * scale);
    canvas.height = sheet.height = Math.round(ch * scale);
    const [x, y, w, h] = [(ix - cx) * scale, (iy - cy) * scale, iw * scale, ih * scale];
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(file, x, y, w, h);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, sheet);
    gl.uniform4f(at.fit, -x / w, -y / h, sheet.width / w, sheet.height / h);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  let frame = 0;
  const stage: Stage = {
    draw(levels) {
      measure();
      for (const name of names) gl.uniform1f(at[name], levels[name]);
      gl.uniform1f(at.done, levels === settled ? 1 : 0);
      gl.uniform1f(at.seed, frame++ % 64);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    rest(fade = true) {
      scene.dataset.light = fade ? 'resting' : 'off';
    },
    wake() {
      scene.dataset.light = 'on';
    },
    release() {
      photo.removeAttribute('style');
    },
    lighten() {
      budget = 1_100_000;
    },
  };
  // First upload and draw happen here, out of sight, so the sequence starts smoothly.
  stage.draw({ ...settled, ambient: 0, bars: 0, red: 0 });
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  canvas.addEventListener('webglcontextlost', () => stage.rest(false));
  return stage;
}

export const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
