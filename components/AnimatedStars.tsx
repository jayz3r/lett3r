import { useEffect, useRef } from "react";

// Repeatable positions keep server and browser renders in agreement.
export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const clusters = [
  [[4,23],[27,28],[45,44],[69,38],[99,55],[86,78],[57,68],[69,38]],
  [[0,45],[28,14],[49,50],[74,23],[94,56]],
];

export function Constellation({ index = 0 }: {index?: number}) {
  const points = clusters[index];
  return (
    <svg aria-hidden viewBox="0 0 105 85" className={"constellation orbit-" + index}>
      <polyline fill="none" stroke="currentColor" strokeWidth=".44"
        strokeDasharray="1.6 1.6" points={points.map(p => p.join(",")).join(" ")} />
      {points.map(([x,y],i) => (
        <text x={x} y={y} key={i} textAnchor="middle" dominantBaseline="central"
          fontSize={i % 3 ? 8 : 11} fill="currentColor" style={{animationDelay: -i * 1.27 + "s"}}>
          {i % 3 ? "•" : "✦"}
        </text>
      ))}
    </svg>
  );
}

export function AnimatedStars() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const random = seededRandom(2027);
    const stars = Array.from({length: 380}, (_, i) => ({
      x:random(), y:random(), phase:random()*6.28, speed:0.6+random()*1.35,
      size:i%10 ? 0.55+random()*1.65 : 6+random()*10,
      color:i%7===0 ? "#ffe2a1" : i%3 ? "#eef3ff" : "#a5cbff",
    }));
    let w = 0, h = 0, frame = 0, last = -100;
    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0,0,w,h);
      const count = Math.min(stars.length, Math.max(112, Math.round(w*h/4050)));
      for (let i=0; i<count; i++) {
        const star = stars[i];
        const x = Math.floor(star.x*w), y = Math.floor(star.y*h);
        const wave = 0.5 + Math.sin(t*star.speed + star.phase)*0.5;
        const calm = Math.abs(star.x - 0.5) < 0.25 && star.y > 0.15 && star.y < 0.7;
        ctx.globalAlpha = (0.32 + 0.64*wave) * (calm ? 0.47 : 1) * (star.y > 0.75 ? 0.38 : 1);
        ctx.fillStyle = star.color;
        if (star.size < 4) {
          ctx.fillRect(x,y,star.size,star.size);
        } else {
          const s = star.size * (0.83 + wave*0.22);
          ctx.shadowColor = star.color;
          ctx.shadowBlur = 5;
          ctx.font = s + "px Georgia, serif";
          ctx.fillText(i%30 ? "✦" : "+",x,y);
          ctx.shadowBlur = 0;
        }
      }
    }
    function animate(ms: number) {
      if (ms-last >= 65) { draw(ms / 1000); last=ms; }
      frame=requestAnimationFrame(animate);
    }
    function resize() {
      const density = Math.min(window.devicePixelRatio, 2);
      w=node.clientWidth;
      h=node.clientHeight;
      node.width=Math.round(w*density);
      node.height=Math.round(h*density);
      ctx?.setTransform(density,0,0,density,0,0);
      draw(0);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      resize();
      if (!reduced.matches && !document.hidden) frame=requestAnimationFrame(animate);
    }
    refresh();
    const observer=new ResizeObserver(resize);
    observer.observe(node);
    reduced.addEventListener("change",refresh);
    document.addEventListener("visibilitychange",refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change",refresh);
      document.removeEventListener("visibilitychange",refresh);
    };
  }, []);
  return <canvas aria-hidden className="absolute inset-0 size-full" ref={canvas} />;
}
