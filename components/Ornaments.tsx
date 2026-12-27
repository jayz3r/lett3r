export function Heart({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 15 13" className={className} fill="currentColor" shapeRendering="crispEdges">
      <path fillRule="evenodd" d="M2 0h4v1h1v1h1V1h1V0h4v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v-1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1V1h1zm0 1v1H1v4h1v1h1v1h1v1h1v1h1v1h1v1h1v-1h1v-1h1V9h1V8h1V7h1V6h1V2h-1V1H9v1H8v1H7V2H6V1z"/>
    </svg>
  );
}

export function Moon() {
  return (
    <div className="moon" aria-hidden>
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
        <path fill="#ffe6a6" d="M12 2h8v1h2v1h-5v1h-2v2h-2v2h-1v3h-1v5h1v3h2v2h2v1h2v1h4v-1h3v-1h2v-2h2v3h-1v2h-2v2h-3v1h-3v1h-8v-1H9v-1H7v-2H5v-2H4v-2H3V10h1V8h2V6h2V4h2V3h2z"/>
        <path fill="#fff5cf" d="M13 2h7v1h-4v1h-2v2h-2v2h-1v2h-1v3H9v5h1v3h2v2h2v1h2v1h3v1h5v-1h2v-1h2v1h-2v2h-3v1h-3v1h-8v-1H9v-1H7v-2H5v-2H4v-2H3V10h1V8h2V6h2V4h2V3h3z"/>
      </svg>
    </div>
  );
}

export function Divide() {
  return <div className="divide" aria-hidden>· &nbsp; ✧ &nbsp; ✦ &nbsp; ✧ &nbsp; ·</div>;
}
