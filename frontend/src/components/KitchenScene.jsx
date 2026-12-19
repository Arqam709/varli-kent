// Both illustrations share the same viewpoint and cabinet positions so the
// comparison line stays aligned at every screen size and in either direction.
export default function KitchenScene({ renovated = true, upper, material, wall, floor, ceiling }) {
  const finish = renovated ? 'new' : 'old'
  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={'vr-light-' + finish} x2="1" y2=".24">
          <stop stopColor="#201811" stopOpacity={renovated ? '.21' : '.47'} />
          <stop offset=".66" stopColor="#211304" stopOpacity={renovated ? '0' : '.17'} />
          <stop offset="1" stopColor="#fff1d4" stopOpacity={renovated ? '.21' : '0'} />
        </linearGradient>
        <linearGradient id={'vr-shade-' + finish} x2="0" y2="1">
          <stop stopColor="#241e17" stopOpacity=".56" />
          <stop offset=".47" stopColor="#5a473b" stopOpacity=".08" />
          <stop offset="1" stopColor="#533d2c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={'vr-oak-' + finish}>
          <stop stopColor={renovated ? '#895c34' : '#664021'} />
          <stop offset=".68" stopColor={renovated ? '#cc9461' : '#95643b'} />
          <stop offset="1" stopColor={renovated ? '#b27b48' : '#794627'} />
        </linearGradient>
        {renovated ? (
          <linearGradient id="vr-wash" x2="0" y2="1">
            <stop stopColor="#ffe9b6" stopOpacity=".88" />
            <stop offset="1" stopColor="#fff1c3" stopOpacity="0" />
          </linearGradient>
        ) : (
          <pattern id="vr-tile" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#d6c8af" stroke="#94846f" />
            <path fill="none" stroke="#f5ebd0" d="M2 39V2H39" />
            <path fill="#917b5b" d="M20 15l5 5-5 5-5-5Z" />
          </pattern>
        )}
      </defs>

      <path data-vr-fill="ceiling" fill={renovated ? ceiling : '#cdc0ac'} d="M0 0H760V55H0Z" />
      <path fill="#483922" opacity=".14" d="M0 44H760V55H0Z" />
      {renovated && <g fill="#fffbdf" stroke="#97876b" strokeWidth="2">
        <ellipse cx="185" cy="23" rx="15" ry="4" />
        <ellipse cx="380" cy="23" rx="15" ry="4" />
        <ellipse cx="575" cy="23" rx="15" ry="4" />
      </g>}
      <g transform="translate(0 54) scale(1 .8875)">
        <path data-vr-fill="wall" fill={renovated ? wall : 'url(#vr-tile)'} d="M0 0H760V251H0Z" />
        <path fill={renovated ? 'url(#vr-wash)' : 'url(#vr-shade-old)'} d="M0 121H760V215H0Z" />
        <path data-vr-fill="floor" fill={renovated ? floor : '#938675'} d="M0 380H760V480H0Z" />
        <path fill="none" stroke="#2a1910" opacity=".24" strokeWidth="2"
          d="M94 380-32 480M189 380 110 480M284 380 245 480M380 380V480M476 380 515 480M571 380 650 480M666 380 792 480M46 418H159M494 427H606M380 453H504" />
        <path fill={'url(#vr-shade-' + finish + ')'} d="M0 380H760V477H0Z" />
        <path fill="#352619" d="M0 365H760V390H0Z" />

        {/* Cabinet fronts, shadow gaps, worktop and shelf lighting. */}
        <path fill="#3d2c1d" d="M0 0H760V124H0ZM0 242H760V379H0Z" />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <g key={i} transform={`translate(${i * 127} 0)`}>
            <path data-vr-fill="upper" fill={renovated ? upper : 'url(#vr-oak-old)'} d="M0 0H125V122H0Z" />
            <path data-vr-fill="material" fill={renovated ? material : 'url(#vr-oak-old)'} d="M0 245H125V378H0Z" />
            {renovated ? (
              <>
                {upper === 'url(#vr-oak-new)' && <>
                  <path stroke="#f3d0a6" opacity=".4" d="M2 0V121M38 0V121M79 0V121M83 0V121M109 0V121" />
                  <path stroke="#51371d" opacity=".3" d="M6 0V121M17 0V121M48 0V121M89 0V121M122 0V121" />
                </>}
                <path fill="#9b733e" d="M38 254H87V258H38Z" />
                <path stroke="#efd3a2" d="M38 254H87" />
              </>
            ) : (
              <>
                <path fill="none" stroke="#512f16" strokeWidth="5"
                  d="M13 32Q62-9 112 32V106H13ZM13 275Q62 240 112 275V364H13Z" />
                <path fill="none" stroke="#c5915c" strokeWidth="2"
                  d="M17 35Q62-3 108 35V102H17ZM17 278Q62 245 108 278V360H17Z" />
                <path stroke="#382417" strokeWidth="5" d="M101 76V97M101 280V301" />
              </>
            )}
          </g>
        ))}
        {renovated && <path stroke="#fff8df" strokeWidth="4" d="M0 124H760" />}
        <path fill={renovated ? '#f0e9dc' : '#ac9783'} d="M0 226H760V245H0Z" />
        <path fill="#392613" opacity=".2" d="M0 238H760V245H0Z" />
        <path fill={'url(#vr-shade-' + finish + ')'} d="M0 245H760V267H0Z" />

        {/* Sink, tap, cutting boards and herbs. */}
        <path fill="#493f35" d="M149 228H300L315 235H136Z" />
        <path fill="none" stroke={renovated ? '#a47742' : '#6c6358'} strokeWidth="7" d="M249 226V185a22 22 0 0 0-44 0V197" />
        <path fill="none" stroke="#f7e9cc" strokeWidth="2" d="M250 226V185a23 23 0 0 0-46 0V197" />
        <ellipse cx="586" cy="228" rx="90" ry="4" fill="#39251e" opacity=".26" />
        {renovated ? (
          <>
            <path fill="url(#vr-oak-new)" d="M574 225V182Q574 175 590 175V152a7 7 0 0 1 14 0V175Q620 175 620 182V225Z" />
            <rect x="605" y="183" width="44" height="44" rx="6" fill="#95582f" />
            <path fill="none" stroke="#434a2b" strokeWidth="2" d="M536 211Q523 172 500 167M538 202Q545 160 571 159M535 205L534 156" />
            <path fill="#58623e" d="M534 168Q519 155 531 141Q544 155 534 168M514 174Q508 158 490 163Q496 177 514 174M552 170Q579 165 580 151Q555 151 552 170M543 190Q566 188 567 177Q545 173 543 190M526 190Q504 188 502 178Q520 177 526 190" />
            <path fill="#8e965b" d="M538 185Q533 165 550 156Q554 174 538 185M527 181Q510 168 517 155Q536 166 527 181" />
            <path fill="#c4b5a0" d="M513 197H558L552 226Q537 230 520 226Z" />
            <path fill="#fff1c9" opacity=".15" d="M720 0H760V119L453 379H294ZM760 154V239L593 379H489Z" />
          </>
        ) : (
          <g fill="#beb095" stroke="#745139" strokeWidth="3">
            <rect x="546" y="176" width="34" height="52" rx="6" />
            <rect x="586" y="192" width="34" height="36" rx="6" />
            <path d="M544 183H582M584 199H622" />
          </g>
        )}
      </g>
      <path fill={'url(#vr-light-' + finish + ')'} d="M0 0H760V480H0Z" />
    </svg>
  )
}
