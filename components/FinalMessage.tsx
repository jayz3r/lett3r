import { RotateCcw, MoonStar } from "lucide-react";
import { useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { letter } from "@/data/letter";
import { Heart } from "./Ornaments";
import { ChristmasTree } from "./ChristmasTree";

export function FinalMessage({onClose}:{onClose:()=>void}) {
  const {title,message,care,goodnight,ornament,again,lullaby,sleep}=letter.closing;
  const [night, setNight]=useState(false);
  const reduce=useReducedMotion();
  const ref = useRef(null);
  const lit = useInView(ref,{amount:0.3});
  const row = [".","*",".","✦",".","*","."];
  function readAgain() {
    document.querySelector<HTMLButtonElement>(".open-letter")?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior: reduce ? "instant" : "smooth"});
    onClose();
  }
  return (
    <section ref={ref} className="ending relative text-center" aria-labelledby="thanks" data-sleep={night}>
      <div className="landscape absolute inset-0" aria-hidden/>
      <div className="last-page relative flex flex-col items-center">
        <div aria-live="polite" className="goodbye">
          {!night ? <>
            <Heart className="final-heart mx-auto"/>
            <h2 id="thanks">{title[0]}<br/><em>{title[1]}</em></h2>
            <p>{message}</p><p>{care}</p>
          </> : <div className="dream">
            <ChristmasTree/>
            <h2 id="thanks" className="lullaby">{lullaby.map((line,i)=>
              <span key={i}>{line.split(" ").map((word,j)=>
                <i key={j} style={{animationDelay:(i*1.95+j*.30)+"s"}}>{word} </i>)}</span>)}</h2>
            <p>{sleep}</p>
          </div>}
        </div>
        <div className={"ornament" + (lit ? " lit" : "")} aria-hidden>
          {row.map((s,i) => <span key={i} style={{transitionDelay:i*.12+"s"}}>{s}</span>)}
          <div>{ornament}</div>
          {row.map((s,i) => <span key={i} style={{transitionDelay:(i+7)*.12+"s"}}>{s}</span>)}
        </div>
        <div className="final-nav">
          <button type="button" className="again moon-key inline-flex items-center gap-2"
            onClick={()=>setNight(!night)} aria-pressed={night}>
            <MoonStar size={16} aria-hidden/>{night?"К поздравлению":goodnight}
          </button>
          <button type="button" className="again restart inline-flex items-center gap-2" onClick={readAgain}>
            <RotateCcw size={15} aria-hidden/>{again}
          </button>
        </div>
      </div>
    </section>
  );
}
