// The moving background: one set of points that is Manhattan, then a wall of live bars, then the Wraith, then a graph.
// city.bin.gz comes from NYC Open Data building footprints, jet.bin.gz from the Wraith model. No libraries.
const MAX = 90000, PLACE = [['One World Trade Center', -2.56, 3.78, -6], ['Empire State Building', -1.93, 3.1, -29.02], ['70 Pine Street', 1.21, 1.76, -4.13]];
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aC;layout(location=1) in vec3 aCn;layout(location=2) in float aCk;
layout(location=3) in vec3 aJ;layout(location=4) in vec3 aJn;layout(location=5) in float aJk;
layout(location=6) in vec4 aG;layout(location=7) in vec4 aR;
uniform mat4 uV[4];uniform vec2 uF,uPx,uMouse;uniform vec2 uShift[4];uniform vec4 uHit;uniform float uS,uT,uRise,uWarp,uJet,uSide;
out vec3 vCol;out float vSoft;
const vec3 W=vec3(.86,.90,.96),A=vec3(1.,.56,.16);
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float wave(vec2 p,float t){return sin(p.x*.9+t*.7)*sin(p.y*1.3-t*.4)+.6*sin(p.x*2.3-t*1.1+p.y)+.35*sin(p.x*5.1+t*1.7);}
void city(out vec3 v,out vec3 c,out float z){vec3 p=aC;float d=clamp(uRise*2.4-(4.-p.z)*.028-aR.x*.25,0.,1.);d=1.-pow(1.-d,4.);p.y*=d*1.4;float tall=smoothstep(.25,1.5,aC.y);bool wet=aR.w<.24&&aCk<1.5&&p.z>-15.&&aR.y>.12*step(1.2,aC.y);if(wet){p.y=-p.y*.92;p.x+=sin(p.y*16.+uT*1.7)*.035*(1.-p.y);}
 vec3 q=(uV[0]*vec4(p,1.)).xyz;float far=exp(-max(0.,-q.z-4.)*.045);float face=dot(normalize(mat3(uV[0])*aCn+1e-5),normalize(-q));
 float b=aCk>2.5?.16+.12*sin(p.x*3.+uT+p.z*2.):aCk>1.5?.62:aCk>.5?.8:(face>0.?.2+.42*face:.03)*(.65+.5*step(.72,fract(aR.y+floor(uT*.35+aR.z*9.)*.37)));
 c=mix(W,A,(aCk>1.5&&aCk<2.5)?1.:0.)*b*(far+.12)*d*(aCk>1.5?.8:.42+1.1*tall);v=q;if(wet){vec3 o=(uV[0]*vec4(p.x,0.,.9,1.)).xyz;c*=smoothstep(0.,.05,o.y/-o.z-q.y/-q.z)*.85*exp(p.y*.35);c*=vec3(1.05,.95,.82);}z=aCk>1.5?.018:.021;}
void bars(out vec3 v,out vec3 c,out float z){float id=floor(aR.x*255.+.5)+256.*floor(aR.y*15.+.5);id=mod(id*7.+floor(aR.w*255.+.5)*3.,728.);vec2 g=vec2(mod(id,52.),floor(id/52.));vec2 p=vec2((g.x-25.5)*.25,(g.y-6.5)*.58);
 float n=hash(id),h=.32+.5*max(0.,wave(p*.55,uT)+.55)*(0.7+.6*n);float hot=smoothstep(.965,1.,sin(uT*.8+n*90.)*.5+.5)*step(.8,n);h+=hot*.55;
 float s=floor(aR.z*3.99),u=fract(aR.z*3.99),cap=step(.7,aR.w);vec2 e=s<1.?vec2(u,0.):s<2.?vec2(1.,u):s<3.?vec2(1.-u,1.):vec2(0.,1.-u);if(cap<.5)e=floor(e+.5);
 float y=cap>.5?h:h*aR.w/.7;vec3 q=vec3(p.x+(e.x-.5)*.16,y,p.y+(e.y-.5)*.16);v=(uV[1]*vec4(q,1.)).xyz;
 float edge=smoothstep(6.8,4.2,abs(p.x));c=mix(W,A,hot)*(cap>.5?.3+hot*.5:.03+.16*y/h+hot*.25)*edge*exp(-max(0.,-v.z-5.)*.13);z=.017;}
void jet(out vec3 v,out vec3 c,out float z){float k=float(gl_VertexID);vec3 q=aJ,n=aJn;z=.0115;
 if(k<5600.){float l=floor(k/16.),a=hash(l)*6.283,r=.55+hash(l+9.)*1.9,x=fract(hash(l+3.)+uT*(.55+.3*hash(l+5.)))-mod(k,16.)*.0032;q=vec3((x-.5)*13.,cos(a)*r*.55,sin(a)*r);c=W*.34*(1.-mod(k,16.)/16.)*smoothstep(0.,.15,x)*smoothstep(1.,.7,x);v=(uV[2]*vec4(q,1.)).xyz;return;}
 if(k<9600.){float x=pow(aR.x,1.5),s=k<7600.?1.:-1.,a=aR.y*6.283,r=.085*sqrt(aR.z)*(1.-x*.75);q=vec3(2.12+x*1.5+.02*sin(uT*40.+aR.w*50.),cos(a)*r,s*.712+sin(a)*r);c=mix(vec3(1.,.8,.5),A,x)*.5*pow(1.-x,1.4);v=(uV[2]*vec4(q,1.)).xyz;return;}
 v=(uV[2]*vec4(q,1.)).xyz;vec3 e=normalize(-v),m=mat3(uV[2])*n;float f=dot(m,e),key=max(0.,dot(m,normalize(vec3(-.35,.85,.35))));
 c=W*(aJk>.5?.2:f<0.?.005:.012+.17*pow(key,4.)+.13*pow(1.-f,3.))*uJet*mix(.5,1.,smoothstep(400.,1000.,uSide));}
void graph(out vec3 v,out vec3 c,out float z){v=(uV[3]*vec4(aG.xyz,1.)).xyz;bool node=aG.w>=2.;float p=fract(aG.w*.5+uT*.11+aR.x*.03);
 c=node?mix(W,A,step(2.5,aG.w))*.2:mix(W*.13,A*1.1,smoothstep(.93,1.,p));c*=exp(-max(0.,-v.z-5.)*.2);z=node?.019:.013;}
void shape(int i,out vec3 v,out vec3 c,out float z){if(i==0)city(v,c,z);else if(i==1)bars(v,c,z);else if(i==2)jet(v,c,z);else graph(v,c,z);}
void main(){float s=clamp(uS,0.,3.);int i=min(int(floor(s)),2);float t=s-float(i);vec3 a,b,ca,cb;float za,zb;
 float e=0.;
 if(t<=0.001){shape(i,a,ca,za);b=a;cb=ca;zb=za;}else if(t>=.999){shape(i+1,a,ca,za);b=a;cb=ca;zb=za;e=1.;}else{shape(i,a,ca,za);shape(i+1,b,cb,zb);float d=.26*mix(aR.z,clamp(b.x/max(1.,-b.z)*.9+.5,0.,1.),.6);e=clamp((t-d)/.74,0.,1.);}
 if(i==0&&e>0.&&a.z>-1.)a=vec3(a.xy*.3+(aR.xy-.5)*8.,-1.5-aR.w*3.);
 vec3 v=mix(a,b,smoothstep(.3,.7,e)),c=mix(ca,cb,smoothstep(.35,.65,e));float k=smoothstep(0.,.42,e)*smoothstep(1.,.58,e);
 if(k>0.){float h=float(gl_VertexID),rail=floor(hash(h)*190.),lane=hash(rail+5.),z=mod(hash(h+.5)*(2.+lane*5.)+hash(rail+2.)*15.-t*13.,15.);float an=rail*2.39996+t*1.5+z*.05,rad=.75+lane*2.1;
  vec3 m=vec3(cos(an)*rad,sin(an)*rad,-.7-z);v=mix(v,m,k);c=mix(c,(step(.74,lane)>0.?A:W*.75)*exp(-z*.13)*smoothstep(0.,.8,z)*.8,k*.9);za=mix(za,.012,k);zb=mix(zb,.012,k);}
 v+=(aR.wxz-.5)*uWarp*.25;float w=max(.02,-v.z);vec2 sh=mix(uShift[i],uShift[i+1],smoothstep(0.,1.,t));vec2 n=v.xy*uF/w+sh;
 vec2 asp=vec2(uPx.x/uPx.y,1.),m=(n-uMouse)*asp;float g=exp(-dot(m,m)*22.);c*=1.+g*1.5;c*=mix(1.,.1+.9*smoothstep(-.42,-.08,n.x),step(760.,uSide)*smoothstep(.2,1.,s));n+=normalize(m+1e-4)/asp*g*.012;
 vec2 o=(n-uHit.xy)*asp;float l=length(o),r=exp(-pow((l-uHit.z*1.9)*9.,2.))*uHit.w;n+=o/max(l,.01)/asp*r*.07;c+=(A*.8+c)*r;
 float pz=mix(za,zb,e)*uPx.y*uF.y*.5/w;vSoft=pz;float q=clamp(pz,1.15*uPx.y/900.+.25,9.*uPx.y/900.);c*=min(1.,pow(pz/q,.8)+.25);
 vCol=c;gl_PointSize=v.z>-.05?0.:q;gl_Position=v.z>-.05?vec4(9.):vec4(n,0.,1.);}`;
const FS = `#version 300 es
precision mediump float;in vec3 vCol;in float vSoft;out vec4 o;void main(){vec2 p=gl_PointCoord-.5;float a=vSoft>2.2?smoothstep(.5,.32,length(p)):1.;o=vec4(vCol*a,1.);}`;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const view = (eye, at, roll = 0) => { const z = unit(sub(eye, at)); let x = unit(cross([Math.sin(roll), Math.cos(roll), 0], z)); const y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; };

export async function start(canvas, { calm = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
  const U = (n) => gl.getUniformLocation(prog, n), u = Object.fromEntries(['uV', 'uF', 'uPx', 'uMouse', 'uShift', 'uHit', 'uS', 'uT', 'uRise', 'uWarp', 'uJet', 'uSide'].map((n) => [n, U(n)]));
  const read = async (name) => { const r = await fetch(new URL(name, import.meta.url)); if (!r.ok) throw Error(name); let b = await r.arrayBuffer(); if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return b; };
  // place, normal and kind, 10 bytes a point; positions arrive as whole numbers and are scaled here
  const shape = (data, first, scale) => { const n = data.byteLength / 10, i16 = new DataView(data), pos = new Float32Array(n * 3), rest = new Int8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = i16.getInt16(i * 10 + k * 2, true) / scale; rest[i * 4 + k] = i16.getInt8(i * 10 + 6 + k); } rest[i * 4 + 3] = i16.getUint8(i * 10 + 9); }
    const put = (loc, arr, size, type, norm, stride, off) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, stride, off); };
    put(first, pos, 3, gl.FLOAT, false, 0, 0); put(first + 1, rest, 3, gl.BYTE, true, 4, 0); gl.enableVertexAttribArray(first + 2); gl.vertexAttribPointer(first + 2, 1, gl.BYTE, false, 4, 3); };
  let seed = 11; const R = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = new Uint8Array(MAX * 4).map(() => R() * 256);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.UNSIGNED_BYTE, true, 0, 0);
  { // a graph: notes on tilted rings around a center, each linked to near neighbors and a few far ones
    const nodes = [[0, 0, 0, 1]]; for (let i = 0; i < 300; i++) { const ring = i % 5, a = R() * 6.283, r = .75 + ring * .5 + (R() - .5) * .28, up = (R() - .5) * .5, t = ring * .55; const x = Math.cos(a) * r, z = Math.sin(a) * r; nodes.push([x, up + z * Math.sin(t) * .55, z * Math.cos(t * .6), R()]); }
    const links = []; nodes.forEach((n, i) => { if (!i) return; const near = nodes.map((m, j) => [Math.hypot(n[0] - m[0], n[1] - m[1], n[2] - m[2]), j]).sort((a, b) => a[0] - b[0]); links.push([i, near[1][1]], [i, near[2 + (R() * 3 | 0)][1]], [i, near[8 + (R() * 30 | 0)][1]]); if (R() < .2) links.push([i, 0]); if (R() < .08) links.push([i, 1 + (R() * 300 | 0)]); });
    const g = new Float32Array(MAX * 4); for (let i = 0; i < MAX; i++) { if (R() < .22) { const n = nodes[R() < .06 ? 0 : R() * nodes.length | 0], big = n[3] === 1 ? .16 : .012 + .03 * n[3] ** 3, a = R() * 6.283, c = R() * 2 - 1, s = Math.sqrt(1 - c * c), r = big * Math.cbrt(R()); g.set([n[0] + Math.cos(a) * s * r, n[1] + c * r, n[2] + Math.sin(a) * s * r, n[3] === 1 || n[3] > .93 ? 3 : 2], i * 4); }
      else { const k = R() * links.length | 0, [p, q] = links[k].map((j) => nodes[j]), t = R(), m = Math.sin(t * Math.PI) * .09 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); g.set([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + m, p[2] + (q[2] - p[2]) * t, ((k * .618) % 1 + t * .6) % 1.99], i * 4); } }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g, gl.STATIC_DRAW); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 0, 0); }

  let W = 1, H = 1, dpr = 1, count = matchMedia('(pointer:coarse)').matches ? 56000 : MAX, jet = 0, born = 0, S = 0, warp = 0, time = 0, last = 0, slow = 16, seen = 0;
  const mouse = [9, 9], aim = [9, 9], hit = [0, 0, 9, 0], order = [0, 1, 2, 3]; let goal = 0, mats = [];
  const size = () => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
  new ResizeObserver(size).observe(canvas); size();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 1);
  const lens = () => { const f = 1 / Math.tan((W / H < .8 ? 25 : 19) * Math.PI / 180); return [f * H / W, f]; };
  const shifts = () => W < 760 ? [[.2, -.2 - Math.max(0, Math.min(.3, (780 - H) / 520))], [0, .42], [0, .46], [0, .46]] : [[.14, -.3], [.4, .02], [.38, .02], [.38, 0]];
  const cameras = () => { const t = time, fly = Math.min(1, S), far = W < 760 ? 1.55 : Math.max(1, 1.5 / (W / H)), sway = Math.sin(t * .16);
    return [view([-3.1 + sway * .8 + fly * 1.6, 0.78 + fly * 1.9, 7.4 - fly * 8 - Math.min(born, 1) * .5], [.1, 1.5 - fly * .7, -9 - fly * 6]),
      view([Math.sin(t * .1) * .9 - 2.2, 2.9 * far, 6.4 * far], [0, .35, 0]),
      view([-5.6 * far + sway * .5, 2.2 * far + Math.sin(t * .23) * .25, 5.4 * far], [.1, .05, 0], Math.sin(t * .31) * .05),
      view([Math.sin(t * .09) * 7.6 * far, 3.4 * far, Math.cos(t * .09) * 7.6 * far], [0, 0, 0])]; };
  const draw = (ms) => {
    const dt = Math.min(.05, (ms - last) / 1000 || .016); if (ms - last < 300) slow = slow * .95 + (ms - last) * .05; last = ms; if (!calm) time += dt; else time = 7;
    const s0 = S; S = calm ? Math.round(goal) : S + (goal - S) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(goal - S) < .0008) S = goal; warp += (Math.min(1, Math.abs(S - s0) / dt * .35) - warp) * .12;
    if (born) born = calm ? 9 : born + dt * .62; for (const k of [0, 1]) mouse[k] += (aim[k] - mouse[k]) * (aim[k] === 9 ? 1 : .14); hit[2] += dt; hit[3] = Math.max(0, 1 - hit[2] / 1.15) * (hit[2] < 2 ? 1 : 0);
    if (++seen > 70 && slow > 24 && count > 26000) { count = count * .8 | 0; seen = 0; slow = 16; }                                            // fewer points on slow machines
    mats = cameras(); const f = lens(); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(u.uV, false, mats.flat()); gl.uniform2f(u.uF, ...f); gl.uniform2f(u.uPx, canvas.width, canvas.height); gl.uniform2f(u.uMouse, ...mouse); gl.uniform2fv(u.uShift, shifts().flat()); gl.uniform4f(u.uHit, ...hit);
    gl.uniform1f(u.uS, S); gl.uniform1f(u.uT, time); gl.uniform1f(u.uRise, Math.min(born, 2)); gl.uniform1f(u.uWarp, calm ? 0 : warp); gl.uniform1f(u.uJet, jet); gl.uniform1f(u.uSide, W);
    if (born) gl.drawArrays(gl.POINTS, 0, count); };
  shape(await read('city.bin.gz'), 0, 600); shape(new ArrayBuffer(MAX * 10), 3, 4000); born = .001;
  read('jet.bin.gz').then((b) => { shape(b, 3, 4000); jet = 1; }).catch(() => {});
  const api = { draw, go: (s) => { goal = s; }, stage: () => S, info: () => ({ count, slow, S, jet, dpr, born }), ready: () => jet && born > 1,
    point: (x, y) => { if (x == null) aim[0] = aim[1] = mouse[0] = mouse[1] = 9; else { aim[0] = x / W * 2 - 1; aim[1] = 1 - y / H * 2; if (mouse[0] === 9) { mouse[0] = aim[0]; mouse[1] = aim[1]; } } },
    wave: (x, y) => { if (calm) return; hit[0] = x / W * 2 - 1; hit[1] = 1 - y / H * 2; hit[2] = 0; },
    // where a named building is on the screen right now
    spot: (i) => { const [name, x, y, z] = PLACE[i % PLACE.length], m = mats[0]; if (!m) return null; const p = [0, 1, 2].map((k) => m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]), b = [0, 1, 2].map((k) => m[k] * x + m[8 + k] * z + m[12 + k]), f = lens(), s = shifts()[0]; if (p[2] > -.5) return null; const q = (v) => [(v[0] * f[0] / -v[2] + s[0] + 1) / 2 * W, (1 - (v[1] * f[1] / -v[2] + s[1])) / 2 * H], [tx, ty] = q(p), [, by] = q(b); return { name, x: tx, top: ty, bottom: by }; } };
  if (!window.HOLD) { const loop = (ms) => { requestAnimationFrame(loop); if (!document.hidden) draw(ms); }; requestAnimationFrame(loop); }
  return api;
}
