import { useId, useMemo } from 'react'

// Keep the five finishes separate from the fixed lighting and cabinet detail.
export default function BathroomScene({ renovated = true, wall, floor, ceiling, vanity, tiles }) {
  const id = useId()
  const detail = useMemo(() => bathroomDetail(id, renovated), [id, renovated])

  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path data-vr-fill="ceiling" fill={renovated ? ceiling : '#ded2bb'} d="M0 0H760V56H0Z" />
      <path data-vr-fill="wall" fill={renovated ? wall : '#d4c8ab'} d="M0 56H458V366H0Z" />
      <path data-vr-fill="tiles" fill={renovated ? tiles : '#b2a18b'} d="M458 56H760V366H458Z" />
      <path data-vr-fill="floor" fill={renovated ? floor : '#958774'} d="M0 366H760V480H0Z" />
      <path data-vr-fill="vanity" fill={renovated ? vanity : '#795239'} d="M23 291H429V360H23Z" />
      {detail}
    </svg>
  )
}

function bathroomDetail(id, modern) {
  const paint = key => `url(#${id}-${key})`
  const brass = modern ? paint('metal') : '#6f675c'
  return (
    <>
      <defs>
        <linearGradient id={id + '-light'} x2="1" y2=".3">
          <stop stopColor="#21180e" stopOpacity=".3" />
          <stop offset=".54" stopColor="#58321a" stopOpacity="0" />
          <stop offset="1" stopColor="#fff3ce" stopOpacity=".24" />
        </linearGradient>
        <linearGradient id={id + '-shade'} x2="0" y2="1">
          <stop stopColor="#1f1712" stopOpacity=".63" />
          <stop offset=".33" stopColor="#382718" stopOpacity=".18" />
          <stop offset="1" stopColor="#492c0e" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id + '-glow'}>
          <stop stopColor="#fffbe7" />
          <stop offset=".56" stopColor="#ffe4a8" stopOpacity=".67" />
          <stop offset="1" stopColor="#ffdda0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + '-glass'} x2="1" y2=".25">
          <stop stopColor="#7d8480" />
          <stop offset=".5" stopColor="#f4f2e8" />
          <stop offset=".52" stopColor="#e4e2de" />
          <stop offset="1" stopColor="#98aaa9" />
        </linearGradient>
        <linearGradient id={id + '-metal'}>
          <stop stopColor="#77522e" />
          <stop offset=".5" stopColor="#ffdc99" />
          <stop offset=".8" stopColor="#bc8747" />
          <stop offset="1" stopColor="#79532f" />
        </linearGradient>
        <pattern id={id + '-tile'} width={modern ? 20 : 40} height={modern ? 80 : 40}
          x="458" y="56" patternUnits="userSpaceOnUse">
          <path d="M0 0V80M0 0H40" stroke="#231707" fill="none" strokeOpacity=".35" strokeWidth="2" />
          <path d="M1 0V80" stroke="#fffbdf" strokeOpacity=".35" />
          {!modern && <path d="M20 15l5 5-5 5-5-5Z" fill="#735444" opacity=".48" />}
        </pattern>
        <pattern id={id + '-rib'} width="7" height="80" patternUnits="userSpaceOnUse">
          <path stroke="#2d1808" strokeWidth="2" opacity=".23" d="M1 0V80" />
          <path stroke="#ffedce" opacity=".3" d="M3 0V80" />
        </pattern>
      </defs>

      {/* Stone floor, shower threshold and suspended cabinet. */}
      <path d="M0 366H760V470H0Z" fill={paint('shade')} />
      <path stroke="#261b11" strokeOpacity=".3" fill="none"
        d="M141 366-76 480M269 366 160 480M397 366V480M525 366 634 480M653 366 870 480M0 411H760M0 474H760" />
      <path d="M458 366H760V396H471Z" fill="#e7dfcc" />
      <path d="M471 396H760V404H471L458 366Z" fill="#776a59" />
      <path d="M544 381H715L719 385H546Z" fill="#4e453e" />
      <path d="M23 360H429L443 366 326 402H0V378Z" fill="#322015" opacity=".36" />
      {modern ? (
        <>
          <ellipse cx="224" cy="372" rx="211" ry="27" fill={paint('glow')} opacity=".7" />
          <path d="M23 291H429V360H23Z" fill={paint('rib')} />
          <path d="M23 291H429V360H23Z" fill={paint('light')} />
          <path d="M226 291V360M23 359H429" stroke="#251907" opacity=".71" strokeWidth="2" />
          <path d="M163 302H210V306H163ZM242 302H289V306H242Z" fill={brass} />
        </>
      ) : (
        <>
          <path d="M0 56H458V268H0Z" fill={paint('tile')} />
          <path d="M23 360H429V386H23Z" fill="#63422d" />
          <path d="M33 299H113V375H33ZM127 299H219V375H127ZM233 299H325V375H233ZM339 299H419V375H339Z"
            fill="none" stroke="#52311d" strokeWidth="5" />
          <path stroke="#342417" strokeWidth="6" d="M99 324V344M205 324V344M247 324V344M353 324V344" />
        </>
      )}
      <path d="M23 291H429V312H23Z" fill={paint('shade')} />

      {/* Mirror, pendant lights and fittings. */}
      <path d="M0 56H760V95H0Z" fill={paint('shade')} opacity=".65" />
      {modern ? (
        <>
          <circle cx="237" cy="159" r="115" fill={paint('glow')} />
          <circle cx="237" cy="159" r="76" fill={paint('glass')} stroke="#fff5ce" strokeWidth="5" />
          <circle cx="237" cy="159" r="75" fill="none" stroke={brass} strokeWidth="3" />
          <path d="M168 168 247 89Q265 91 279 102L183 202Q172 189 168 168ZM199 216 293 119 297 126 206 221Z"
            fill="#fff" opacity=".4" />
          <path stroke="#43301a" strokeWidth="2" d="M61 19V122M106 19V155" />
          <path fill={brass} d="M53 112H69V129H53ZM98 146H114V163H98Z" />
          <g fill={paint('glow')}>
            <circle cx="61" cy="141" r="62" /><circle cx="106" cy="175" r="53" />
          </g>
          <g fill="#fffbed">
            <circle cx="61" cy="141" r="16" /><circle cx="106" cy="175" r="14" />
          </g>
          <path stroke="#64523b" strokeWidth="4" d="M48 19H119" />
          <path d="M0 57H760" stroke="#ffeed4" strokeWidth="3" />
          <ellipse cx="376" cy="25" rx="16" ry="5" fill="#fffbe6" />
          <ellipse cx="599" cy="25" rx="16" ry="5" fill="#fffbe6" />
        </>
      ) : (
        <>
          <path d="M130 96H340V234H130Z" fill={paint('glass')} stroke="#726454" strokeWidth="10" />
          <path stroke="#5b5143" strokeWidth="4" d="M182 96V234M288 96V234" />
          <path stroke="#ebe7cf" strokeWidth="10" d="M158 79H313" />
        </>
      )}
      <path d="M23 268H428L434 281H17Z" fill="#fff7e3" />
      <path d="M17 281H434V292H17Z" fill={modern ? '#dcd5c7' : '#ad937e'} />
      <ellipse cx="234" cy="276" rx="89" ry="4" fill="#362814" opacity=".36" />
      <path d="M290 256V214H248V227H255V220H283V256Z" fill={brass} />
      <path d="M284 213H303V216H284Z" fill={brass} />
      <path d="M156 249Q161 278 192 278H280Q309 278 314 249Z" fill={paint('glass')} />
      <ellipse cx="235" cy="249" rx="79" ry="5" fill="#fffdf4" />
      <path d="M324 273V249Q324 244 330 244H338Q344 244 344 249V273Z" fill="#6e401c" />
      <path d="M334 246V237H325" fill="none" stroke="#342d25" strokeWidth="4" />
      <path d="M326 251H342V265H326Z" fill="#e9ddc1" />
      {modern && <>
        <path d="M96 252Q86 198 47 190M96 247Q94 192 119 182M96 238Q115 211 143 211"
          stroke="#4a5037" strokeWidth="2" fill="none" />
        <path fill="#4d633f" d="M69 203Q46 204 32 180Q59 180 69 203M101 209Q99 182 129 171Q127 198 101 209M111 222Q136 197 157 214Q136 227 111 222M91 233Q58 237 57 211Q80 212 91 233" />
        <path fill="#c39162" d="M84 235H106Q102 244 110 249Q125 261 109 274H81Q65 261 80 249Q88 244 84 235" />
      </>}

      {/* Shower tile, recessed shelf, rain head and glass screen. */}
      <path d="M458 56H760V366H458Z" fill={paint('tile')} />
      <path d="M458 56H760V366H458Z" fill={paint('light')} />
      <path d="M496 190H593V250H496Z" fill="#2c241c" opacity=".5" />
      <path d="M499 193H590V249H499Z" fill={paint('shade')} />
      <path d="M496 247H593" stroke="#faf0d7" strokeWidth="4" />
      <path d="M515 246V212H531V246ZM537 246V220H554V246Z" fill="#4a3822" />
      <path d="M518 214V208H528V214ZM540 222V216H551V222Z" fill={brass} />
      <path d="M517 223H529V236H517ZM539 228H552V238H539Z" fill="#efdfc5" />
      <path stroke="#312313" strokeWidth="4" fill="none" d="M671 105V247Q679 352 705 293L708 209" />
      <path d="M668 105H675V249H668ZM640 246H702V254H640ZM704 163H712V220H704Z" fill={brass} />
      {modern ? (
        <>
          <ellipse cx="671" cy="107" rx="45" ry="8" fill={brass} />
          <ellipse cx="671" cy="110" rx="41" ry="4" fill="#564536" />
        </>
      ) : (
        <path d="M675 105H658L640 119 653 131 669 111H675Z" fill="#575044" />
      )}
      <path d="M471 79H633V396H471Z" fill={paint('glass')} opacity={modern ? '.15' : '.62'} />
      <path d="M471 79V395H633V79ZM609 217V269" stroke={modern ? '#7e9793' : '#514636'} strokeWidth={modern ? 3 : 8} fill="none" />
      <path fill="#f0ffff" opacity=".19" d="M475 176 554 81H610L475 246ZM475 262 629 84V101L475 282Z" />
      <path d="M0 0H760V480H0Z" fill={paint('light')} />
      {!modern && <path d="M0 0H760V480H0Z" fill="#231b0f" opacity=".19" />}
    </>
  )
}
