import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useInView } from "framer-motion";
import { letter } from "@/data/letter";
import { seededRandom } from "./AnimatedStars";

function pattern(word:string) {
  const buffer=document.createElement("canvas");
  buffer.width=780;buffer.height=240;
  const pen=buffer.getContext("2d",{willReadFrequently:true})!;
  pen.textAlign="center";pen.textBaseline="middle";
  pen.font='italic 500 210px "Cormorant Garamond", Georgia, serif';
  const metrics=pen.measureText(word);
  const center=120+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
  pen.fillText(word,390,center,755);
  const pixels=pen.getImageData(0,0,780,240).data;
  const target=[];
  for(let y=0;y<240;y+=2)for(let x=0;x<780;x+=2)
    if(pixels[(780*y+x)*4+3]>70) target.push({x:(x-390)/780,y:(y-120)/780});
  return target.length?target:[{x:0,y:0}];
}

function lantern() {
  const el=document.createElement("canvas");el.width=el.height=40;
  const pen=el.getContext("2d")!;
  const gradient=pen.createRadialGradient(20,20,0,20,20,20);
  gradient.addColorStop(0,"#fff");gradient.addColorStop(.13,"#fffbe2");
  gradient.addColorStop(.22,"#ffdd86aa");gradient.addColorStop(.49,"#ffae5333");
  gradient.addColorStop(1,"#ffb35100");
  pen.fillStyle=gradient;pen.fillRect(0,0,40,40);return el;
}

export function FireflyGarden() {
  const canvas=useRef<HTMLCanvasElement>(null);
  const nearby=useInView(canvas,{once:true,margin:"500px 0px"});
  const [day,setDay]=useState(false);
  const [current,setCurrent]=useState(0);
  const word=letter.gardenWords[current];
  const activeWord=useRef<string>(word);
  const drawShape = useRef<(word:string)=>void>(()=>{});
  useEffect(()=>{
    if(!nearby)return;
    const node=canvas.current!;
    const ctx=node.getContext("2d")!;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const random=seededRandom(1812),spark=lantern();
    const bugs=Array.from({length:1700},(_,i)=>({
      x:random()-.5, y:random()*.66, dx:0,dy:0,
      speed:.42+random()*.9,phase:random()*6.28,
      radius:i<1340?.65+random()*.7:1+random()*2,
    }));
    let w=0,h=0,scale=0,frame=0,t=0,last=0,shown=false,flight=0;
    const shapes=new Map<string,ReturnType<typeof pattern>>();
    function target(word:string) {
      const pixels=shapes.get(word) ?? pattern(word);
      shapes.set(word,pixels);
      for (const bug of bugs) {
        const point=pixels[Math.floor(random()*pixels.length)];
        bug.dx=point.x;bug.dy=point.y;
      }
      flight=0;
      if(reduced.matches) draw(0);
    }
    function draw(dt:number) {
      t+=dt;flight+=dt;
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation="lighter";
      const zoom=Math.min(1,w/650);
      for(let i=0;i<bugs.length;i++) {
        const b=bugs[i];
        const duration=Math.max(0,Math.min(1,(flight-b.speed*.28)/1.85));
        const f=i<1340?(reduced.matches?1:duration*duration*(3-2*duration)):0;
        const timid=sinWave(t*b.speed+b.phase);
        const x=w*.5 + (1-f)*(b.x*w+Math.sin(t*b.speed*.35+b.phase)*53) +
          f*(b.dx*scale+Math.cos(b.phase+t)*1.2);
        const y=h*.335 + (1-f)*((b.y-.17)*h+Math.sin(t*b.speed+b.phase)*34) +
          f*(b.dy*scale+timid*.87);
        const size=(.45+zoom*.65)*b.radius*(6+4*timid);
        ctx.globalAlpha=(.38+.62*timid)*(i<1340?.3+.62*f:.74);
        ctx.drawImage(spark,x-size/2,y-size/2,size,size);
      }
    }
    function sinWave(p:number){return (1+Math.sin(p))*.5;}
    function animate(ms:number){
      if(ms-last>35){draw(Math.min(.09,(ms-last)/1000));last=ms;}
      frame=requestAnimationFrame(animate);
    }
    function update(){
      cancelAnimationFrame(frame);
      if(!shown || document.hidden)return;
      const dpr=Math.min(window.devicePixelRatio,2);
      w=node.clientWidth;h=node.clientHeight;
      node.width=w*dpr;node.height=h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      scale=Math.min(960,w*1.13,h*1.56);
      last=performance.now();draw(0);
      if(!reduced.matches)frame=requestAnimationFrame(animate);
    }
    drawShape.current=target;
    target(activeWord.current);
    let disposed=false;
    if(document.fonts.status==="loading")document.fonts.ready.then(()=>{
      if(disposed)return;
      shapes.clear();
      target(activeWord.current);
    });
    const resize=new ResizeObserver(update);
    const observer=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;update();},{threshold:.22});
    resize.observe(node);observer.observe(node);
    reduced.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
      document.removeEventListener("visibilitychange",update);
      reduced.removeEventListener("change",update);
    };
  },[nearby]);
  function next() {
    const n=(current+1)%letter.gardenWords.length;
    activeWord.current=letter.gardenWords[n];
    setCurrent(n);drawShape.current(activeWord.current);
  }
  return (
    <section className="meadow" aria-label="Цветы для Аземы" data-day={day}>
      <div className="sunset" aria-hidden/>
      <button className="spark-field" type="button" onClick={next} aria-label="Сменить узор светлячков">
        <canvas ref={canvas} aria-hidden/>
        <span className="sr-only" aria-live="polite">{word}</span>
        <span className="spark-tip">Коснись светлячков</span>
      </button>
      <button className="dusk-toggle" type="button" onClick={()=>setDay(!day)}>
        {day?<Moon size={16}/>:<Sun size={16}/>}{day?"Вернуть ночь":"Увидеть закат"}
      </button>
    </section>
  );
}
