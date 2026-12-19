// The only live layers are five inexpensive fills. All geometry, light and
// fabric detail is shared between selections, including on the comparison slider.
export default function FinishPreview({ renovated = true, wall, floor, ceiling, sofa, rug }) {
  const scene = renovated ? current : original
  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path data-vki-wall="" data-vr-fill="wall" fill={renovated ? wall : '#cab698'} d="M0 64H760V332H0Z" />
      <path data-vki-floor="" data-vr-fill="floor" fill={renovated ? floor : '#825333'} d="M0 332H760V480H0Z" />
      <path data-vr-fill="ceiling" fill={renovated ? ceiling : '#d2c6a9'} d="M0 0H760V64H0Z" />
      {scene.background}
      <path data-vr-fill="rug" fill={renovated ? rug : '#7c3e2e'} d="M174 368H569L675 456H60Z" />
      {scene.borders}
      <g data-vr-fill="sofa" fill={renovated ? sofa : '#846548'}>
        {scene.upholstery}
      </g>
      {scene.accessories}
    </svg>
  )
}

function layers(renovated) {
  const prefix = renovated ? 'vki-new-' : 'vki-old-'
  const paint = name => `url(#${prefix}${name})`
  const background = (
    <>
      <defs>
        <linearGradient id={prefix + 'light'} x2="1" y2=".24">
          <stop stopColor="#352615" stopOpacity=".16" />
          <stop offset=".52" stopColor="#443020" stopOpacity="0" />
          <stop offset="1" stopColor="#fff1d4" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id={prefix + 'floor-shade'} x2="0" y2="1">
          <stop stopColor="#1e1007" stopOpacity=".5" />
          <stop offset=".32" stopColor="#261807" stopOpacity=".08" />
          <stop offset="1" stopColor="#fff3e2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={prefix + 'shadow'}>
          <stop stopColor="#1b100b" />
          <stop offset=".6" stopColor="#261707" stopOpacity=".55" />
          <stop offset="1" stopColor="#312011" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={prefix + 'brass'}>
          <stop stopColor="#664626" />
          <stop offset=".32" stopColor="#a77a44" />
          <stop offset=".72" stopColor="#edcd93" />
          <stop offset="1" stopColor="#ad8143" />
        </linearGradient>
        <linearGradient id={prefix + 'wood'}>
          <stop stopColor="#311d11" />
          <stop offset=".34" stopColor="#613a23" />
          <stop offset=".86" stopColor="#996244" />
          <stop offset="1" stopColor="#7b4928" />
        </linearGradient>
        <linearGradient id={prefix + 'boucle'} x1=".5" x2=".28" y2="1">
          <stop stopColor="#fff8e7" stopOpacity=".58" />
          <stop offset=".11" stopColor="#fff9e9" stopOpacity=".14" />
          <stop offset=".64" stopColor="#764628" stopOpacity=".08" />
          <stop offset="1" stopColor="#270f04" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id={prefix + 'seat'} x2="0" y2="1">
          <stop stopColor="#180b03" stopOpacity=".4" />
          <stop offset=".24" stopColor="#ecd1ad" stopOpacity=".04" />
          <stop offset=".5" stopColor="#fff8e3" stopOpacity=".34" />
          <stop offset=".59" stopColor="#fff7e5" stopOpacity=".14" />
          <stop offset="1" stopColor="#3c1c0a" stopOpacity=".24" />
        </linearGradient>
        <linearGradient id={prefix + 'arm'}>
          <stop stopColor="#391d0e" stopOpacity=".31" />
          <stop offset=".43" stopColor="#aa8358" stopOpacity=".03" />
          <stop offset=".83" stopColor="#fff6df" stopOpacity=".24" />
          <stop offset="1" stopColor="#5f3e27" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id={prefix + 'moss'} x2=".92" y2=".12">
          <stop stopColor="#303422" />
          <stop offset=".45" stopColor="#5a6044" />
          <stop offset=".88" stopColor="#838164" />
          <stop offset="1" stopColor="#555a41" />
        </linearGradient>
        {!renovated && (
          <pattern id={prefix + 'stripe'} width="28" height="30" patternUnits="userSpaceOnUse">
            <path d="M2 0V30M26 0V30" stroke="#654323" opacity=".3" />
            <path fill="#86613b" d="M14 6l4 9-4 9-4-9Z" opacity=".33" />
          </pattern>
        )}
      </defs>

      {/* Recessed lights and slim cornice. */}
      <path fill={paint('light')} d="M0 0H760V64H0Z" />
      <path fill="#453321" opacity=".13" d="M0 35H760V65H0Z" />
      <path fill="#fff8db" opacity=".65" d="M0 59H760V64H0Z" />
      {renovated ? (
        <g fill="#fff6ce" stroke="#806645" strokeWidth="1.5">
          <ellipse cx="183" cy="22" rx="15" ry="3" />
          <ellipse cx="547" cy="22" rx="15" ry="3" />
        </g>
      ) : (
        <>
          <path fill={paint('stripe')} d="M0 65H760V332H0Z" />
          <path fill="#574835" d="M333 20h64v7h-64Z" />
          <path fill="#eddfb9" d="M333 27h64a33 15 0 0 1-64 0Z" />
        </>
      )}
      <path d="M0 65H760" stroke="#60452c" opacity=".52" />

      {/* Plaster, skirting, and floorboards in one-point perspective. */}
      <path fill={paint('light')} d="M0 65H760V332H0Z" />
      <path fill="#44362b" opacity=".14" d="M0 319H760V332H0Z" />
      <path stroke="#fff4da" opacity=".52" d="M0 319H760" />
      <path fill="none" stroke="#251507" strokeOpacity=".21"
        d="M78 332-133 480M164 332 13 480M250 332 159 480M337 332 307 480M423 332 453 480M510 332 601 480M596 332 747 480M682 332 893 480M183 441H315M530 364H629M49 352H144M436 395H549" />
      <path fill={paint('floor-shade')} d="M0 332H760V480H0Z" />
      {renovated && (
        <g fill="#fff7d6" opacity=".18">
          <path d="M660 65H760V125L508 332H349ZM760 142V263L669 332H528Z" />
          <path d="M349 332H508L220 480H0V470ZM528 332H669L383 480H241Z" />
        </g>
      )}
      <g transform={renovated ? 'translate(91 51) scale(.75)' : 'translate(103 51) scale(.72) rotate(-3 365 125)'}>
        {/* Walnut frame and abstract print. */}
        <path fill="#312516" opacity=".18" d="M291 48H430V206H291Z" />
        <path fill={paint('wood')} d="M297 42H433V198H297Z" />
        <path fill="#fffcf4" d="M301 46H429V194H301Z" />
        <path fill="#eee6d6" d="M313 58H417V182H313Z" />
        <circle cx="388" cy="93" r="18" fill="#b46b49" />
        <path fill="#cab99c" d="M313 95Q358 101 362 138V182H313Z" />
        <path fill="#525b46" d="M417 127Q367 127 333 182H417Z" />
        <path fill="none" stroke="#473930" strokeWidth="2" d="M329 182V116a22 22 0 0 1 44 0V182M336 182V116a15 15 0 0 1 30 0V182" />
      </g>
      <path d="M180 369H568L680 461H51Z" fill="#301c0e" opacity=".21" />
    </>
  )
  const borders = (
    <>
      <path d="M180 374H563L650 447H86ZM188 379H555L625 439H111Z" fill="none" stroke="#fff6dd" strokeWidth="2.5" opacity=".52" />
      <path d="M174 368H569L675 456H60Z" fill={paint('light')} />
      {renovated ? (
        <path fill="none" stroke="#faefd4" opacity=".32" strokeWidth="3"
          d="M176 436Q314 350 496 437M224 436Q319 373 451 437M275 436Q340 392 403 436M356 381Q484 401 505 437M381 381Q512 398 530 437M406 381Q540 396 555 437" />
      ) : (
        <path fill="#402922" stroke="#e9c17e" strokeWidth="3"
          d="M193 410l55-21 56 21-56 20ZM308 410l57-21 57 21-57 20ZM428 410l55-21 56 21-56 20Z" />
      )}
      {/* Brushed brass reading lamp. */}
      <ellipse cx="119" cy="348" rx="73" ry="10" fill={paint('shadow')} opacity=".45" />
      <ellipse cx="134" cy="346" rx="32" ry="5" fill="#4e3926" />
      <ellipse cx="134" cy="344" rx="32" ry="4" fill={paint('brass')} />
      <path d="M134 344V161Q134 130 166 130H184Q207 130 207 153" fill="none" stroke="#785634" strokeWidth="4" />
      <path d="M135 344V161Q135 131 166 131H184Q208 131 208 153" fill="none" stroke="#d2ad73" strokeWidth="2" />
      <path d="M172 179Q177 149 207 149T242 179Z" fill={paint('brass')} />
      <ellipse cx="207" cy="179" rx="35" ry="3" fill="#fff4ce" />

      {/* Sofa, piping, and cushions. */}
      <ellipse cx="336" cy="360" rx="286" ry="30" fill={paint('shadow')} opacity=".64" />
      <ellipse cx="365" cy="359" rx="220" ry="13" fill={paint('shadow')} />
      <rect x="190" y="346" width="350" height="15" rx="6" fill="#473524" />
    </>
  )
  const upholstery = renovated ? (
    <>
      <rect x="180" y="229" width="370" height="126" rx="24" />
      <path fill="#482d15" opacity=".18" d="M357 230H372V290H357ZM180 307H550V345H180Z" />
      <path fill={paint('boucle')} d="M189 288V250Q189 230 208 230L346 229Q364 229 364 246V288ZM366 288V246Q366 229 384 229L522 230Q541 230 541 250V288Z" />
      <path fill={paint('boucle')} d="M180 317H550V339Q550 355 534 355H196Q180 355 180 339Z" />
      <rect x="198" y="283" width="334" height="45" rx="14" />
      <rect x="198" y="283" width="334" height="45" rx="14" fill={paint('seat')} />
      <path fill="none" stroke="#69523b" strokeOpacity=".32" d="M204 309H525M208 328H526M365 284V328" />
      <path stroke="#fffbec" opacity=".64" d="M207 307H525" />
      <ellipse cx="258" cy="289" rx="76" ry="14" fill={paint('shadow')} opacity=".5" />
      <ellipse cx="487" cy="289" rx="60" ry="13" fill={paint('shadow')} opacity=".52" />
      <path fill={paint('moss')} d="M197 240Q200 234 207 237Q235 229 258 227L267 222L265 235Q269 259 276 281L280 289L269 287Q246 293 214 293L205 296Q205 278 197 240" />
      <path fill="#313420" opacity=".38" d="M265 229L254 254L258 235ZM271 286L251 273L260 286Z" />
      <path fill="#f0e7d5" stroke="#ab9278" strokeWidth=".6" d="M247 250L256 253L300 257L310 254Q300 268 301 295Q275 294 248 290L240 291Q251 266 247 250" />
      <path fill={paint('moss')} d="M462 232L470 235Q491 234 520 243L528 240Q523 260 514 295Q494 290 462 288L454 290Q465 258 462 232" />
      <path fill="#ae6949" d="M428 261L438 264L492 263L500 260L497 281L500 296L490 294L437 295L427 297Q431 276 428 261" />
      <path fill="#844f38" d="M430 293L446 287L434 295M496 264L487 270L498 266" />
      <path d="M158 304L171 274Q174 265 184 265H202Q213 265 214 278V344H158ZM516 344V278Q517 265 528 265H546Q556 265 559 274L572 304V344Z" />
      <path fill={paint('boucle')} d="M158 304L171 274Q174 265 184 265H202Q213 265 214 278V344H158ZM516 344V278Q517 265 528 265H546Q556 265 559 274L572 304V344Z" />
      <rect x="157" y="288" width="57" height="67" rx="17" />
      <rect x="157" y="288" width="57" height="67" rx="17" fill={paint('arm')} />
      <rect x="516" y="288" width="57" height="67" rx="17" />
      <rect x="516" y="288" width="57" height="67" rx="17" fill={paint('arm')} />
      <path fill="none" stroke="#fff9e8" strokeOpacity=".6" d="M160 296Q164 288 174 288H197Q209 288 212 298M518 296Q522 288 532 288H556Q567 288 570 298" />
    </>
  ) : (
    <>
      <rect x="181" y="223" width="370" height="130" rx="12" />
      <rect x="181" y="223" width="370" height="130" rx="12" fill={paint('boucle')} />
      <path d="M181 285Q366 299 551 285V352H181Z" fill="#492719" opacity=".48" />
      <rect x="179" y="285" width="372" height="49" rx="10" />
      <rect x="179" y="285" width="372" height="49" rx="10" fill={paint('seat')} />
      <path stroke="#482e20" strokeWidth="2" opacity=".7" fill="none" d="M304 224V334M427 224V334M179 309H551" />
      <path fill={paint('wood')} d="M159 270H195V351H159ZM535 270H571V351H535Z" />
      <path fill="#aa8965" d="M151 262H199V277H151ZM531 262H579V277H531Z" />
      <path fill="#753d2a" d="M197 248L254 234L267 290L213 302ZM482 240L536 248L524 299L469 292Z" />
    </>
  )
  const accessories = (
    <>
      {/* Pedestal table and stoneware with olive branches. */}
      <ellipse cx="612" cy="355" rx="83" ry="11" fill={paint('shadow')} opacity=".55" />
      <path fill={paint('wood')} d="M607 298H650L656 353Q628 359 601 353Z" />
      <path stroke="#2a190c" strokeWidth="1.5" opacity=".36" d="M610 300L605 354M614 300L610 354M619 300L616 355M625 300L624 355M631 300L632 355M637 300L640 355M642 300L646 354M646 300L651 354" />
      <path fill={paint('wood')} d="M578 288H680V298Q629 306 578 298Z" />
      <ellipse cx="629" cy="288" rx="51" ry="6" fill="#af8062" />
      <ellipse cx="630" cy="289" rx="27" ry="3" fill={paint('shadow')} opacity=".66" />
      <path fill="none" stroke="#4c4630" strokeWidth="1.6" d="M635 251Q644 175 681 135M636 247Q632 191 589 159M641 221Q659 191 691 188M630 217L630 167M645 199L672 168" />
      <path fill="#3b4b33" d="M670 149Q676 123 699 119Q694 136 670 149M659 163Q655 137 664 125Q672 139 659 163M649 192Q672 186 678 161Q659 167 649 192M631 215Q605 208 599 191Q621 194 631 215M607 177Q580 175 574 151Q591 153 607 177M668 194Q692 176 714 186Q701 196 668 194" />
      <path fill="#77805b" d="M630 188Q612 161 630 140Q638 162 630 188M641 222Q666 218 680 203Q656 199 641 222M615 184Q612 158 600 148Q594 166 615 184M663 162Q680 141 698 151Q687 164 663 162" />
      <path fill={paint('moss')} d="M625 239H647L646 250Q646 254 653 259Q666 270 651 289Q637 292 621 289Q605 272 618 260Q626 254 626 250Z" />
      <ellipse cx="636" cy="239" rx="11" ry="1.5" fill="#303324" />
    </>
  )
  return { background, borders, upholstery, accessories }
}

const current = layers(true)
const original = layers(false)
