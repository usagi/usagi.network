var e=8,t=`
struct Cell {
 alive: f32,
 heat: f32,
 seed: f32,
 pad: f32,
};

struct Params {
 cols: u32,
 rows: u32,
 frame: u32,
 inject: u32,
};

@group(0) @binding(0) var<storage, read> src: array<Cell>;
@group(0) @binding(1) var<storage, read_write> dst: array<Cell>;
@group(0) @binding(2) var<uniform> params: Params;

fn idx(x: u32, y: u32) -> u32 {
 return y * params.cols + x;
}

fn wrap(v: i32, maxv: u32) -> u32 {
 let m = i32(maxv);
 return u32((v + m) % m);
}

fn hash2(x: u32, y: u32, frame: u32) -> f32 {
 var n = x * 1973u + y * 9277u + frame * 26699u + 911u;
 n = (n << 13u) ^ n;
 let h = n * (n * n * 15731u + 789221u) + 1376312589u;
 return f32(h & 65535u) / 65535.0;
}

@compute @workgroup_size(${e}, ${e})
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
 if (gid.x >= params.cols || gid.y >= params.rows) {
  return;
 }

 let x = gid.x;
 let y = gid.y;
 var neighbors = 0u;
 for (var oy = -1; oy <= 1; oy = oy + 1) {
  for (var ox = -1; ox <= 1; ox = ox + 1) {
   if (ox != 0 || oy != 0) {
    let xx = wrap(i32(x) + ox, params.cols);
    let yy = wrap(i32(y) + oy, params.rows);
    neighbors = neighbors + u32(src[idx(xx, yy)].alive > 0.5);
   }
  }
 }

 let here = src[idx(x, y)];
 let alive = here.alive > 0.5;
 var nextAlive = false;
 if (alive && (neighbors == 2u || neighbors == 3u)) {
  nextAlive = true;
 }
 if (!alive && neighbors == 3u) {
  nextAlive = true;
 }

 let colony = hash2(x / 5u, y / 4u, params.frame / 96u);
 let spark = hash2(x, y, params.frame);
 let inBand = abs(f32(y) - f32(params.rows) * (0.20 + 0.60 * hash2(x / 17u, 3u, params.frame / 180u))) < 4.0;
 if (params.inject == 1u && inBand && colony > 0.68 && spark > 0.94) {
  nextAlive = true;
 }

 var heat = max(here.heat * 0.955, 0.0);
 if (nextAlive) {
  heat = min(1.0, heat + select(0.46, 0.82, !alive));
 }
 if (alive && !nextAlive) {
  heat = max(heat, 0.42);
 }

 let i = idx(x, y);
 dst[i].alive = select(0.0, 1.0, nextAlive);
 dst[i].heat = heat;
 dst[i].seed = here.seed;
 dst[i].pad = 0.0;
}
`,n=`
struct Cell {
 alive: f32,
 heat: f32,
 seed: f32,
 pad: f32,
};

struct Params {
 cols: u32,
 rows: u32,
 frame: u32,
 inject: u32,
};

struct VertexOut {
 @builtin(position) position: vec4<f32>,
 @location(0) heat: f32,
 @location(1) alive: f32,
 @location(2) seed: f32,
 @location(3) uv: vec2<f32>,
};

@group(0) @binding(0) var<storage, read> cells: array<Cell>;
@group(0) @binding(1) var<uniform> params: Params;

fn corner(v: u32) -> vec2<f32> {
 let x = select(0.0, 1.0, v == 1u || v == 2u || v == 4u);
 let y = select(0.0, 1.0, v == 2u || v == 4u || v == 5u);
 return vec2<f32>(x, y);
}

@vertex
fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> VertexOut {
 let c = cells[instance];
 let x = f32(instance % params.cols);
 let y = f32(instance / params.cols);
 let cellSize = vec2<f32>(2.0 / f32(params.cols), 2.0 / f32(params.rows));
 let q = corner(vertex);
 let inset = 0.09 + 0.08 * (1.0 - c.heat);
 let local = mix(vec2<f32>(inset), vec2<f32>(1.0 - inset), q);
 let pos = vec2<f32>(-1.0, -1.0) + (vec2<f32>(x, y) + local) * cellSize;
 var out: VertexOut;
 out.position = vec4<f32>(pos.x, -pos.y, 0.0, 1.0);
 out.heat = c.heat;
 out.alive = c.alive;
 out.seed = c.seed;
 out.uv = q;
 return out;
}

@fragment
fn fs(in: VertexOut) -> @location(0) vec4<f32> {
 if (in.heat < 0.018) {
  discard;
 }
 let edge = min(min(in.uv.x, 1.0 - in.uv.x), min(in.uv.y, 1.0 - in.uv.y));
 let core = smoothstep(0.02, 0.32, edge);
 let cyan = vec3<f32>(0.00, 0.92, 1.18);
 let blue = vec3<f32>(0.04, 0.18, 0.86);
 let deep = vec3<f32>(0.00, 0.08, 0.24);
 let gold = vec3<f32>(1.0, 0.78, 0.16);
 let phase = fract(in.seed * 19.13);
 var color = mix(deep, blue, 0.35 + in.heat * 0.5);
 color = mix(color, cyan, (0.48 + 0.38 * phase) * smoothstep(0.16, 0.92, in.heat));
 color = mix(color, gold, in.alive * smoothstep(0.9, 1.0, in.heat) * 0.18);
 let alpha = clamp(in.heat * (0.28 + 0.76 * in.alive) * (0.46 + core * 0.62), 0.0, 0.96);
 return vec4<f32>(color * alpha, alpha);
}
`;async function r(){let r=document.getElementById(`hero-webgpu`),i=r?.closest(`.hero`);if(!r||!i||!navigator.gpu)return null;let a=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(!a)return null;let o=await a.requestDevice(),s=r.getContext(`webgpu`);if(!s)return null;let c=navigator.gpu.getPreferredCanvasFormat();s.configure({device:o,format:c,alphaMode:`premultiplied`});let l=o.createShaderModule({label:`hero-life-compute`,code:t}),u=o.createShaderModule({label:`hero-life-render`,code:n}),d=o.createComputePipeline({label:`hero-life-compute-pipeline`,layout:`auto`,compute:{module:l,entryPoint:`main`}}),f=o.createRenderPipeline({label:`hero-life-render-pipeline`,layout:`auto`,vertex:{module:u,entryPoint:`vs`},fragment:{module:u,entryPoint:`fs`,targets:[{format:c,blend:{color:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}}]},primitive:{topology:`triangle-list`}}),p=!1,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=[],S=null,C=[],w=[];function T(e){let t=e|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function E(e){let t=T(5326665),n=new Float32Array(e*4);for(let r=0;r<e;r++){r%_;let e=Math.floor(r/_),i=Math.abs(e/v-(.2+.6*t()))<.15&&t()>.68,a=t()>.975,o=i||a;n[r*4]=+!!o,n[r*4+1]=o?.85:0,n[r*4+2]=t()}let r=[[0,1],[1,2],[2,0],[2,1],[2,2]];for(let e=0;e<30;e++){let e=Math.floor(t()*Math.max(1,_-4)),i=Math.floor(t()*Math.max(1,v-4));for(let[t,a]of r){let r=(i+a)*_+e+t;n[r*4]=1,n[r*4+1]=1}}return n}function D(){let e=i.getBoundingClientRect(),t=Math.min(2,window.devicePixelRatio||1),n=Math.max(1,Math.floor(e.width*t)),a=Math.max(1,Math.floor(e.height*t));if(r.width===n&&r.height===a&&y>0)return;r.width=n,r.height=a,r.style.width=`${e.width}px`,r.style.height=`${e.height}px`;let s=matchMedia?.(`(prefers-reduced-motion: reduce)`)?.matches?10:8;_=Math.max(32,Math.floor(e.width/s)),v=Math.max(20,Math.floor(e.height/s)),y=_*v,b=0;let c=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST;x=[o.createBuffer({label:`hero-life-cells-a`,size:y*16,usage:c}),o.createBuffer({label:`hero-life-cells-b`,size:y*16,usage:c})];let l=E(y);o.queue.writeBuffer(x[0],0,l),o.queue.writeBuffer(x[1],0,l),S=o.createBuffer({label:`hero-life-params`,size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),C=[0,1].map(e=>o.createBindGroup({label:`hero-life-compute-bind-${e}`,layout:d.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:x[e]}},{binding:1,resource:{buffer:x[1-e]}},{binding:2,resource:{buffer:S}}]})),w=[0,1].map(e=>o.createBindGroup({label:`hero-life-render-bind-${e}`,layout:f.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:x[e]}},{binding:1,resource:{buffer:S}}]}))}function O(e){o.queue.writeBuffer(S,0,new Uint32Array([_,v,g,+!!e]))}function k(t){if(p)return;D();let n=o.createCommandEncoder({label:`hero-life-frame`});if(!h||t-h>95){g++,h=t,O(g%52==0);let r=n.beginComputePass();r.setPipeline(d),r.setBindGroup(0,C[b]),r.dispatchWorkgroups(Math.ceil(_/e),Math.ceil(v/e)),r.end(),b=1-b}else O(!1);let r=s.getCurrentTexture().createView(),i=n.beginRenderPass({colorAttachments:[{view:r,clearValue:{r:0,g:0,b:0,a:0},loadOp:`clear`,storeOp:`store`}]});i.setPipeline(f),i.setBindGroup(0,w[b]),i.draw(6,y),i.end(),o.queue.submit([n.finish()]),m=requestAnimationFrame(k)}D(),m=requestAnimationFrame(k);let A=()=>D();return window.addEventListener(`resize`,A),i.classList.add(`hero--webgpu`),{stop(){p=!0,cancelAnimationFrame(m),window.removeEventListener(`resize`,A),i.classList.remove(`hero--webgpu`)}}}var i=document.querySelector(`#motion`),a=matchMedia(`(prefers-reduced-motion: reduce)`),o=document.querySelector(`#stars`).getContext(`2d`),s,c=0,l;function u(e){o.clearRect(0,0,1200,820);for(let t=1;t<=185;t++){o.fillStyle=t%3?`#fff3de`:`#a38aca`;let n=t%7==0?3:1.5;o.fillRect((t*751.1+e*.006*(1+t%3))%1200,t*t*59.3%820,n,n)}}function d(e){u(e),l=requestAnimationFrame(d)}async function f(){let e=++c;if(s?.stop(),cancelAnimationFrame(l),u(0),i.disabled=a.matches,i.options[2].textContent=a.matches?`静止（動きの軽減）`:`静止`,i.value=a.matches?`off`:p,!(i.value===`off`||document.hidden)){if(i.value===`auto`){let t;try{t=await r()}catch(e){console.warn(e)}if(e!==c){t?.stop();return}if(t){s=t;return}}l=requestAnimationFrame(d)}}var p=`canvas`;try{p=localStorage.getItem(`usagi.background`)||p}catch(e){console.warn(e)}[`auto`,`off`,`canvas`].includes(p)||(p=`canvas`),i.onchange=()=>{p=i.value;try{localStorage.setItem(`usagi.background`,p)}catch(e){console.warn(e)}f()},a.addEventListener(`change`,f),document.addEventListener(`visibilitychange`,f),f();