import { AnimatedStars, seededRandom } from "./AnimatedStars";

const random = seededRandom(1226);
const flakes = Array.from({length: 84}, (_, i) => ({
  glyph: ["·", ".", "·", "˙", "+", "·", "*", ".", "·", "✧", "·", "·"][i%12],
  style: {
    left: (random()*105-2).toFixed(2) + "%",
    fontSize: (9 + random() * (i%2 ? 7 : 12)).toFixed(1) + "px",
    opacity: (0.22 + random()*0.54).toFixed(2),
    animationDuration: (15+random()*19).toFixed(1) + "s",
    animationDelay: (-random()*36).toFixed(1) + "s",
  },
}));

export function ASCIIWinterBackground() {
  return (
    <div className="winter fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
      <AnimatedStars/>
      {flakes.map(({style,glyph},i) => <span className="flake" style={style} key={i}>{glyph}</span>)}
    </div>
  );
}
