// A petal is a curled patch in polar coordinates. Both poses use the same
// mesh so the individual letters stay attached as the flower opens.
const tau = Math.PI*2;
const {sin,cos,pow}=Math;
const rings = [8,7,6,5,4,3];
const steps=24;
type Point={x:number;y:number;z:number};
function shape(ring: number, n:number, u:number, v:number, opened:boolean):Point {
  const k = ring/(rings.length-1);
  const phase = n*3.7+ring*5.7;
  const edge = Math.abs(u);
  const fan = (.72+.52*k)*(1-.34*pow(v,6))*(1+.08*sin(phase));
  const roll = .5*k+.1;
  const angle = tau*n/rings[ring]+ring*2.35+u*fan+(v-.45)*(.6+k*.66)+.04*sin(5*u+phase)*v;
  const wave=(.034*sin(u*7+phase)+.016*sin(15*u+2*phase)+.011*sin(26*u+phase))*pow(v,4);
  const length=(1-.79*k)*(.97+.05*cos(phase))*(1-.22*pow(edge,3.5));
  const openR=length*(.14*(1-k)+.86*pow(v,.68)) + .05*sin(3*v+k)*k - .038*k*k*v;
  const openH=-.32+(.52+.47*k)*pow(v,.84)+.08*sin(phase+2)*v
    +.07*u*v+.23*sin(3.5*v)*(1-k)-roll*.44*pow(edge,3)*v
    -.125*pow(v,8)*(1-k)+wave;
  const radius=opened?openR:(1-.88*k)*(.1+.245*sin(2.52*v))*(1-.15*u*u);
  const high=opened?openH:-.34+v*(.98+.035*cos(phase)-.095*u*u)+wave;
  return {x:radius*cos(angle),y:high,z:radius*sin(angle)};
}

function texture() {
  const sheet=document.createElement("canvas");
  sheet.width=sheet.height=512;
  const ctx=sheet.getContext("2d")!;
  ctx.textBaseline="middle";
  ctx.fillStyle="white";
  ctx.font='bold 24px Georgia, serif';
  const words=["Азема  ·  А + А  ·  ","Азема   ♡   Азема   ✧   ","·  ты и я  ✧  Азема   "];
  for(let j=0;j<17;j++) ctx.fillText(words[j%3].repeat(5),-j*11%134,15+j*30);
  return sheet;
}

const vertex=`
attribute vec3 aClosed, aOpened;
attribute vec3 aData;
uniform vec3 pose;
uniform float aspect;
varying vec3 data;
void main(){
  float b = smoothstep(0., 1., clamp(pose.x*1.3-aData.z*.30,0.,1.));
  vec3 p = mix(aClosed,aOpened,b);
  float c=cos(pose.y), s=sin(pose.y);
  float ct=cos(pose.z), st=sin(pose.z);
  float x=p.x*c-p.z*s, z=p.x*s+p.z*c;
  float h=p.y-.12;
  float y=h*ct-z*st, depth=z*ct+h*st;
  float scale=.945/(1.0-.11*depth);
  gl_Position=vec4(x*scale,y*scale*aspect, -depth*.6,1.);
  data=aData;
}`;

const fragment=`
precision mediump float;
varying vec3 data;
uniform sampler2D page;
void main(){
  float u=data.x, v=data.y, k=data.z;
  vec2 uv=vec2(.94*v+u*.03+k*.34,.5+.5*u);
  float ink=texture2D(page,uv).a;
  float rim=pow(v,17.)+.60*pow(abs(u),15.);
  float rib=sin(12.*u+7.5*k+2.3*v);
  float l=.13+pow(v,2.)*.77+.06*rib+.02*sin(57.*u+3.*v);
  l*=1.-.42*abs(u)*abs(u);
  vec3 base=mix(vec3(.13,.025,.126),vec3(.93,.26,.48), l*l);
  vec3 font=mix(vec3(.42,.055,.30),vec3(1.,.84,.87),l);
  vec3 col=base*(.75+.21*ink)+font*ink*(.82+.38*v)+rim*vec3(.45,.24,.26);
  gl_FragColor=vec4(col,1.);
}`;

function makeRenderer(canvas:HTMLCanvasElement) {
  const gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:true});
  if (!gl) return null;
  const program=gl.createProgram()!;
  for (const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(kind)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return null;
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const points:number[]=[], cells:number[]=[];
  rings.forEach((petals,i)=>{
    for(let n=0;n<petals;n++){
      const offset=points.length/9;
      for(let y=0;y<=steps;y++) for(let x=0;x<=steps;x++){
        const u=2*x/steps-1,v=y/steps;
        const a=shape(i,n,u,v,false),b=shape(i,n,u,v,true);
        points.push(a.x,a.y,a.z,b.x,b.y,b.z,u,v,i/(rings.length-1));
        if(x*y===0)continue;
        const q=offset+(steps+1)*y+x;
        cells.push(q-steps-2,q-1,q,q,q-steps-1,q-steps-2);
      }
    }
  });
  const vertices=gl.createBuffer(), indices=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(cells),gl.STATIC_DRAW);
  ["aClosed","aOpened","aData"].forEach((name,i)=>{
    const a=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,12*i);
  });
  const material=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,material);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.DEPTH_TEST);
  const pose=gl.getUniformLocation(program,"pose");
  const aspect=gl.getUniformLocation(program,"aspect");
  return {
    draw(open:number,spin:number,tilt:number) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(aspect,canvas.width/canvas.height);
      gl.uniform3f(pose,open,spin,tilt);
      gl.drawElements(gl.TRIANGLES,cells.length,gl.UNSIGNED_SHORT,0);
    },
    dispose(){
      gl.deleteBuffer(vertices); gl.deleteBuffer(indices);gl.deleteTexture(material);gl.deleteProgram(program);
    }
  };
}

// The same projected surfaces can also be drawn on devices without a GPU.
function software(canvas: HTMLCanvasElement) {
  const ctx=canvas.getContext("2d")!;
  const dots=rings.flatMap((count,i)=>Array.from({length:count},(_,n)=>
    Array.from({length:15},(_,x)=>Array.from({length:16},(_,y)=>{
      const u=x/7-1,v=(y+1)/16;
      return {a:shape(i,n,u,v,false),b:shape(i,n,u,v,true),depth:0,x:0,y:0,
        char:"Азема·♡·"[y%8],color:"hsl("+(334+i*3)+",90%,"+(18+v*v*60+(x%7?0:10))+"%)"};
    })).flat()).flat());
  return {
    draw(open:number,spin:number,tilt:number) {
      const r=canvas.width*.47;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.font="bold "+(r*.049)+"px Georgia";
      ctx.textAlign="center";
      const c=cos(spin),s=sin(spin),ct=cos(tilt),st=sin(tilt);
      for(const d of dots) {
        const x=d.a.x+(d.b.x-d.a.x)*open, y=d.a.y+(d.b.y-d.a.y)*open-.12;
        const z=d.a.z+(d.b.z-d.a.z)*open;
        d.depth=(z*c+x*s)*ct+y*st;
        d.x=canvas.width/2+(x*c-z*s)*r;
        d.y=canvas.height/2-(y*ct-(z*c+x*s)*st)*r;
      }
      dots.sort((a,b)=>a.depth-b.depth);
      for(const d of dots) {ctx.fillStyle=d.color;ctx.fillText(d.char,d.x,d.y);}
    },dispose(){}
  };
}

export function animateRose(target:HTMLElement, direction: {current:number}, replay:{current:number}, tilt:{current:number}) {
  let el=document.createElement("canvas");
  let gpu=makeRenderer(el);
  if(!gpu)el=document.createElement("canvas");
  const renderer=gpu || software(el);
  target.replaceChildren(el);
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible=false, elapsed=0, frame=0,last=0, played=replay.current, since=0;
  function draw(){
    const t=reduced.matches?0:elapsed;
    const opened=reduced.matches ? 1 : Math.min(1,.025+since/2.9);
    renderer.draw(opened, .55+t*.135+direction.current, tilt.current+.085*sin(t*.32));
  }
  function animate(ms:number){
    const dt=ms-last;
    if(dt>=(gpu?33:72) || reduced.matches){
      if(replay.current!==played) {played=replay.current;since=0;}
      const step=Math.min(100,dt)*.001;
      elapsed+=step;since+=step;last=ms;draw();
    }
    if(!reduced.matches) frame=requestAnimationFrame(animate);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(!visible || document.hidden)return;
    last=performance.now(); draw();if(!reduced.matches) frame=requestAnimationFrame(animate);
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();});
  const resize=new ResizeObserver(()=>{
    const ratio=Math.min(2.4,window.devicePixelRatio*1.6,1500/Math.max(1,target.clientWidth));
    el.width=Math.max(1,Math.round(target.clientWidth*ratio));
    el.height=Math.max(1,Math.round(target.clientHeight*ratio));
    start();
  });
  resize.observe(target);observer.observe(target);
  target.addEventListener("rotate",draw);
  reduced.addEventListener("change",start);
  document.addEventListener("visibilitychange",start);
  return ()=>{
    cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();renderer.dispose();el.remove();
    target.removeEventListener("rotate",draw);
    reduced.removeEventListener("change",start);document.removeEventListener("visibilitychange",start);
  };
}
