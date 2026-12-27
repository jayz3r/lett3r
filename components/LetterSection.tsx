import { useEffect, useRef } from "react";
import { letter } from "@/data/letter";
import { Heart } from "./Ornaments";

function TypedParagraph({text, index}: {text: string; index: number}) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const p = paragraph.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const words = p.querySelectorAll("[data-type] > span");
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (reduced.matches) return;
      const step = Math.min(17, 1400 / text.length);
      let offset = Math.min(index, 3)*90;
      words.forEach(word => {
        word.animate([{opacity:0},{opacity:1}],{
          duration:180, delay:offset, fill:"backwards", easing:"ease-out",
        });
        offset += (word.textContent?.length ?? 0)*step;
      });
    }, {rootMargin:"0px 0px -3% 0px"});
    observer.observe(p);
    return () => observer.disconnect();
  },[text,index]);
  return (
    <p ref={paragraph}>
      <span className="sr-only select-none">{text}</span>
      <span data-type aria-hidden>{text.match(/.{1,2}/gu)?.map((s,i) => <span key={i}>{s}</span>)}</span>
    </p>
  );
}

function Postmark() {
  return (
    <div className="postmark" aria-hidden>
      <svg viewBox="0 0 170 98" fill="none" stroke="currentColor" strokeWidth="1.2">
        <g transform="translate(119 48)">
          <circle r="43"/><circle r="39"/><circle r="29"/>
          <path d="M-23 11l14-18 11 15 8-11 13 14zm9-12 5 2 4-2m10 5 4 1 5-2"/>
          <path d="M-7-10q-2-12 9-12q-8 6-1 12q4 3 9 0q-8 10-17 0z" fill="currentColor" stroke="none"/>
          <text y="22" textAnchor="middle" stroke="none" fill="currentColor" fontSize="9">2026</text>
          {Array.from({length:24},(_,i) => <path key={i} d="M0 32v4" transform={"rotate("+15*i+")"}/>)}
        </g>
        {[0,1,2,3].map(i => <path key={i} transform={"translate(0 "+i*7+")"}
          d="M5 34Q18 25 36 34T68 34T98 34"/>)}
      </svg>
    </div>
  );
}

export function LetterSection() {
  return (
    <section id="letter" tabIndex={-1} className="letter-section relative grid place-items-center"
      aria-labelledby="greeting">
      <article className="paper relative">
        <Postmark/>
        <h2 id="greeting">{letter.greeting}</h2>
        {letter.paragraphs.map((text,i) => <TypedParagraph text={text} key={i} index={i}/>)}
        <div className="signed"><i>А + А</i><Heart className="letter-heart"/></div>
      </article>
    </section>
  );
}
