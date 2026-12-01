// Inline SVG diagrams for content pages (R1.7). A content file picks one with `diagram: <id>`. Server-rendered,
// no image request, scales with the column; colours are the site tokens. Labels come from existing site copy
// ("We clone first", "Recovered files go to new media"). Add new ones here.

function CloneFirst() {
  return (
    <svg viewBox="0 0 680 150" role="img" aria-labelledby="dg-clone-title">
      <title id="dg-clone-title">The failed drive is cloned first; recovery runs on the clone; your files go to new media</title>
      <g fill="none" strokeWidth="1.5">
        <rect x="8" y="40" width="170" height="70" rx="12" stroke="#d9dde3" fill="#f5f6f8" />
        <rect x="255" y="40" width="170" height="70" rx="12" stroke="#111827" fill="#ffffff" />
        <rect x="502" y="40" width="170" height="70" rx="12" stroke="#b92d1a" fill="#fff4f2" />
        <path d="M184 75h62m-8-6 8 6-8 6M431 75h62m-8-6 8 6-8 6" stroke="#b92d1a" />
      </g>
      <g fontSize="16" fill="#111827" textAnchor="middle" fontFamily="inherit">
        <text x="93" y="72" fontWeight="600">Failed drive</text>
        <text x="93" y="94" fontSize="13" fill="#4b5563">powered down</text>
        <text x="340" y="72" fontWeight="600">Clone</text>
        <text x="340" y="94" fontSize="13" fill="#4b5563">we clone first</text>
        <text x="587" y="72" fontWeight="600">Your files</text>
        <text x="587" y="94" fontSize="13" fill="#4b5563">on new media</text>
      </g>
    </svg>
  );
}

export const DIAGRAMS = {
  'clone-first': CloneFirst,
} as const;

export type DiagramId = keyof typeof DIAGRAMS;
