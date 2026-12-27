import { useRef, useState, type MouseEvent } from "react";
import { letter } from "@/data/letter";

// Separate groves leave a small clearing for the cabin.
const trees = [[4,102],[12.5,69],[22,109],[30,48],[37,76],
  [62,64],[70,84],[78,57],[87,113],[96,76]];

const pine = [
  "     *     ",
  "    /\\    ",
  "   /· \\   ",
  "  /_.._\\  ",
  "   /  \\   ",
  "  / ·  \\  ",
  " /_*..__\\ ",
  "  /  · \\  ",
  " /  *  ·\\ ",
  "/____.____\\",
  "    ||    ",
];
const moon = [
  "  _..._  ",
  ".'     '.",
  "/       \\",
  "|   ☾   |",
  "\\       /",
  " '.___.' ",
];

type Star = { x:number; y:number; id:number };
export function WinterGarden() {
  const [stars, setStars] = useState<Star[]>([]);
  const next = useRef(0);
  function light(e:MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const id=++next.current;
    const star = {
      x: e.detail ? (e.clientX-r.left)/r.width*100 : 12+((id*31)%76),
      y: e.detail ? (e.clientY-r.top)/r.height*100 : 13+((id*19)%45),
      id,
    };
    setStars(list => [...list.slice(-15),star]);
  }
  return (
    <section aria-label="Зимний сад" className="garden relative overflow-hidden">
      <button className="sky-paint absolute inset-0 block size-full" onClick={light}
        type="button" aria-label={letter.garden}>
        <span className="garden-hint">{letter.garden}</span>
        <span aria-hidden className="ascii-moon">{moon.join("\n")}</span>
        {trees.map(([left,size], i) => (
          <span key={i} aria-hidden className="pine"
            style={{left:left+"%",fontSize:size+"%",animationDelay:-i*.78+"s"}}>
            {pine.map((row,j) => <span key={j}>{row}</span>)}
          </span>
        ))}
        <span aria-hidden className="cabin">
          <span>{"              ~\n             ( \n              ~\n"}</span>
          {"    /\\_______[]__\n   /  \\          \\\n  /_✦__\\__________\\\n  |    |          |\n  | "}
          <b>[]</b>{" |  __  "}<b>[]</b>{"  |\n__|____|_|__|_____|__"}
        </span>
        <span aria-hidden className="garden-floor">
          {"_.·´ · . _..-~·~-. .._ . ·  . .  ·  __.. · ~-.. ..-·..__    ·   .  ".repeat(12)}
        </span>
        <svg aria-hidden className="absolute inset-0 size-full">
          {stars.map(({x,y,id},i) => i > 0 &&
            <line key={id} x1={stars[i-1].x+"%"} y1={stars[i-1].y+"%"} x2={x+"%"}
              y2={y+"%"} stroke="#ffdf9c" strokeOpacity=".6" strokeDasharray="2 5"/>)}
        </svg>
        {stars.map(({x,y,id}) =>
          <span aria-hidden className="paint-star" style={{left:x+"%",top:y+"%"}} key={id}>✦</span>)}
      </button>
    </section>
  );
}
