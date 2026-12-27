import { seededRandom } from "./AnimatedStars";

const random = seededRandom(112233);
// Each row is one pair of slashes. Step back in at the start of each new bough.
const tiers = [[1,2,3],[2,3,4,5],[3,4,5,6,7],[5,6,7,8,9]];
const boughs = tiers.flatMap((tier) => tier.map((n, row) => ({
  n, bottom: row === tier.length-1,
})));

const lights = boughs.flatMap(({n,bottom},row) =>
  Array.from({length:2*n-2},(_,j) => {
    const x = (j - n + 1.5)*10;
    const y = 44 + row*10.5;
    const on = random();
    const lit = on>0.84;
    const bright = on>0.95;
    return {
      x,y,lit,bright,show: bottom || on>0.58,
      size:bright ? 14 : lit ? 10 : 12,
      delay: -random()*4,
      glyph:lit ? (bright ? "✦" : "•") : bottom ? "_" : on>0.73 ? "*" : "·",
    };
  })
);

export function ChristmasTree() {
  return (
    <svg className="ascii-tree" aria-label="Мерцающая ёлка из символов"
      role="img" viewBox="-116 0 232 242" fill="currentColor" textAnchor="middle">
      <g className="treetop">
        <path fill="#ffde8c" d="M0 1 L3 14 L11 9 L6 17 L20 20 L6 23 L11 31 L3 26 L0 40 L-3 26 L-11 31 L-6 23 L-20 20 L-6 17 L-11 9 L-3 14Z"/>
        <path fill="#fffcee" d="M0 5 L2.5 17.5 L14 20 L2.5 22.5 L0 35 L-2.5 22.5 L-14 20 L-2.5 17.5Z"/>
      </g>
      <g className="branches">
        {boughs.map(({n},row) => {
          const x=(n-0.5)*10;
          const y=44+row*10.5;
          return (
            <g key={row} transform={"translate(0 " + y + ")"}>
              <text transform={"translate("+ -x +" 0) skewX(-19)"}>/</text>
              <text transform={"translate("+ x +" 0) skewX(19)"}>{"\\"}</text>
            </g>
          );
        })}
        <text y="224" fontSize="17">| |</text>
        <text y="231" fontSize="17">|_|</text>
      </g>
      {lights.map((l,i) => l.show && (
        <text key={i} x={l.x} y={l.y} fontSize={l.size}
          className={l.lit ? "bulb" : "needles"}
          style={{animationDelay:l.delay.toFixed(2)+"s"}}>{l.glyph}</text>
      ))}
      {[[-50,50],[53,28],[-80,102],[78,81],[103,151],[-105,169],[-65,67],[63,134]].map(([x,y],i) =>
        <text key={i} x={x} y={y} className="tree-sparkle" fontSize={i%3 ? 12:17}
          style={{animationDelay:-i*0.61+"s"}}>{["✧","·","+","✦"][i%4]}</text>)}
    </svg>
  );
}
