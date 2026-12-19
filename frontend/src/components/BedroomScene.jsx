// Shared viewpoint for a single-room preview and the two sides of the reveal.
export default function BedroomScene({ renovated = true, wall, floor, ceiling, headboard, bedding }) {
  const id = renovated ? 'vk-bed-new-' : 'vk-bed-old-'
  const paint = key => 'url(#' + id + key + ')'
  const quilt = 'M190 285Q193 275 219 275H541Q567 275 570 285L598 350Q604 361 604 373L608 403Q580 410 555 405Q463 408 385 404Q320 409 211 405Q184 413 152 403L156 373Q156 361 162 350Z'
  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id + 'light'} x2="1" y2=".32">
          <stop stopColor="#271e15" stopOpacity={renovated ? '.27' : '.49'} />
          <stop offset=".62" stopColor="#432e1a" stopOpacity={renovated ? '0' : '.15'} />
          <stop offset="1" stopColor="#fff4cd" stopOpacity={renovated ? '.28' : '0'} />
        </linearGradient>
        <linearGradient id={id + 'linen'} x2=".1" y2="1">
          <stop stopColor="#fcfaf1" />
          <stop offset=".6" stopColor="#e9e1d6" />
          <stop offset="1" stopColor="#ac9780" />
        </linearGradient>
        <linearGradient id={id + 'drape'} x2="0" y2="1">
          <stop stopColor="#200f08" stopOpacity=".3" />
          <stop offset=".23" stopColor="#fff8df" stopOpacity=".15" />
          <stop offset=".61" stopColor="#fff6e7" stopOpacity=".26" />
          <stop offset=".72" stopColor="#201810" stopOpacity=".07" />
          <stop offset="1" stopColor="#200f08" stopOpacity=".28" />
        </linearGradient>
        <radialGradient id={id + 'shade'}>
          <stop stopColor="#1e130d" stopOpacity=".84" />
          <stop offset="1" stopColor="#1e130d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#fff9ce" />
          <stop offset=".25" stopColor="#ffe8aa" stopOpacity=".52" />
          <stop offset="1" stopColor="#ffe8aa" stopOpacity="0" />
        </radialGradient>
        <pattern id={id + 'reed'} width="11" height="12" patternUnits="userSpaceOnUse">
          <rect width="11" height="12" fill="#442715" />
          <path d="M1 0H9V12H1Z" fill="#845639" />
          <path d="M8 0V12" stroke="#be926e" />
        </pattern>
        <pattern id={id + 'panel'} width="54" height="12" patternUnits="userSpaceOnUse" x="2">
          <path d="M0 0H7V12H0ZM48 0H54V12H48Z" fill="#2a180f" opacity=".08" />
          <path d="M1 0V12" stroke="#28180d" opacity=".34" />
          <path d="M49 0V12" stroke="#fff3da" opacity=".32" strokeWidth="3" />
        </pattern>
      </defs>
      <path data-vr-fill="wall" fill={renovated ? wall : '#c4b49b'} d="M0 0H760V400H0Z" />
      <path data-vr-fill="ceiling" fill={renovated ? ceiling : '#d5c7b0'} d="M0 0H760L685 60H75Z" />
      <path d="M0 0L75 60V342L0 398ZM760 0L685 60V342L760 398Z" fill="#342113" opacity=".16" />
      <path d="M74 59H686V68H74ZM74 331H686V342H74Z" fill="#3e2917" opacity=".19" />
      <path d="M75 62H685" stroke={renovated ? '#fff5d7' : '#dad1bb'} strokeWidth="4" />
      <path data-vr-fill="floor" fill={renovated ? floor : '#9b7651'} d="M0 398L75 342H685L760 398V480H0Z" />
      <path d="M150 342L-64 480M230 342L87 480M320 342L254 480M407 342L431 480M495 342L597 480M581 342L766 480M1 438H130M565 438H710M620 375H728M278 452H426" stroke="#271708" opacity=".25" fill="none" />
      <ellipse cx="378" cy="382" rx="372" ry="73" fill={paint('shade')} />
      {renovated ? (
        <>
          <path fill={paint('reed')} d="M75 60H134V342H75ZM626 60H685V342H626Z" />
          <path d="M143 64V333M617 64V333" stroke="#fff0bf" strokeWidth="3" />
          <path d="M243 90H507V164H243Z" fill="#201807" opacity=".18" />
          <path d="M248 85H512V159H248Z" fill="#644934" />
          <path d="M252 89H508V155H252Z" fill="#f5e9d6" />
          <circle cx="445" cy="116" r="18" fill="#b96941" />
          <path d="M262 104Q320 98 341 121T451 145H262Z" fill="#c3aa8a" />
          <path d="M498 109Q459 128 439 125T356 145H498Z" fill="#4c5b4d" />
          <path d="M262 144Q309 113 366 132T498 144" fill="none" stroke="#775530" strokeWidth="2" />
          <path d="M103 347H657L722 430H38Z" fill="#e4d9c4" />
          <path d="M53 423H707M59 417H701" stroke="#ab9784" strokeWidth="2" />
        </>
      ) : (
        <path d="M320 97H440V146H320Z" stroke="#664733" strokeWidth="8" fill="#988269" />
      )}

      <ellipse cx="380" cy="398" rx="305" ry="35" fill={paint('shade')} />
      <rect x="157" y="180" width="438" height="166" rx="18" fill="#23170a" opacity=".24" />
      <rect x="164" y="174" width="432" height="168" rx={renovated ? 16 : 3} data-vr-fill="headboard" fill={renovated ? headboard : '#885433'} />
      {renovated
        ? <rect x="164" y="174" width="432" height="168" rx="16" fill={paint('panel')} />
        : <path d="M179 189H581V308H179Z" stroke="#5a371f" strokeWidth="6" fill="none" />}
      <path d="M178 176H582" stroke="#fff3e1" opacity=".4" strokeWidth="3" />
      <path d="M181 369H579V414H181Z" fill="#362619" />

      {['translate(0)', 'translate(760) scale(-1 1)'].map(transform => (
        <g key={transform} transform={transform}>
          <ellipse cx="115" cy="352" rx="90" ry="14" fill={paint('shade')} />
          <path d="M66 333V354M164 333V354" stroke="#432b1b" strokeWidth="6" />
          <path d="M72 289H164L181 301H53Z" fill="#b59072" />
          <path d="M53 301H181V337H53Z" fill={renovated ? paint('reed') : '#855634'} />
          <path d="M53 301H181V307H53Z" fill="#efe3cc" />
          <path d="M100 317H133" stroke="#e1bd82" strokeWidth="4" />
          {renovated ? (
            <>
              <ellipse cx="129" cy="37" rx="15" ry="4" fill="#3b281a" />
              <path d="M129 38V196" stroke="#332112" strokeWidth="2" />
              <circle cx="129" cy="210" r="90" fill={paint('glow')} />
              <path d="M121 151H137V193H121Z" fill="#ba8950" />
              <path d="M132 151V193" stroke="#f5d498" strokeWidth="4" />
              <circle cx="129" cy="210" r="23" fill="#fff7dd" />
              <circle cx="132" cy="207" r="19" fill="#fffdf2" />
            </>
          ) : (
            <path d="M102 219H136L149 257H124V288H140V295H96V288H114V257H89Z" fill="#8a6554" />
          )}
          <path d="M209 212Q287 201 361 212L374 208Q368 235 376 285H195Q210 237 198 208Z" fill={paint('linen')} />
          <path d="M228 229Q281 219 350 230L365 225Q360 249 368 286H214Q227 244 215 224Z" fill={paint('linen')} stroke="#b2a48b" />
          <path d="M221 229L251 236L230 235ZM361 229L339 239L355 233Z" fill="#b2a48b" opacity=".6" />
          {renovated && <path d="M283 245L291 248Q327 244 356 248L364 244Q361 271 365 287H279Q285 266 283 245Z" fill={headboard} />}
        </g>
      ))}
      {renovated && (
        <>
          <path d="M80 290H143V297H80Z" fill="#3f5342" />
          <path d="M88 284H140V290H88Z" fill="#fdf5e3" />
          <path d="M653 272Q657 250 674 243Q671 256 656 257M651 276Q653 254 630 250Q635 262 649 260" fill="#41533a" />
          <path d="M642 264H659Q655 275 664 280Q670 293 658 297H642Q630 291 638 278Q645 272 642 264" fill="#eadbc2" />
        </>
      )}
      <path data-vr-fill="bedding" d={quilt} fill={renovated ? bedding : '#997465'} />
      <path d={quilt} fill={paint('drape')} />
      <path d="M199 284Q374 293 561 284L575 311Q396 319 185 311Z" fill={paint('linen')} />
      <path d="M203 311L175 360L171 405L183 362ZM558 311L584 359L593 405L582 369ZM278 364L267 405H273ZM511 360L523 406H515Z" fill="#201204" opacity=".15" />
      <path d="M163 357Q375 363 597 357M158 391Q378 396 604 391" fill="none" stroke="#fff9df" opacity=".32" strokeWidth="2" />
      <path d="M0 0H760V480H0Z" fill={paint('light')} />
    </svg>
  )
}
