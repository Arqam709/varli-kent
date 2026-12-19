// The two solid surfaces take their colours directly from the studio palette.
export default function FinishPreview({ wall, floor }) {
  return (
    <svg viewBox="0 0 760 480" width="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path data-vki-wall="" fill={wall} d="M0 0H760V332H0Z" />
      <path data-vki-floor="" fill={floor} d="M0 332H760V480H0Z" />
      {details}
    </svg>
  )
}

// Keep the gradients, furniture and shadows stable across swatch changes.
const details = (
    <>
      <defs>
        <linearGradient id="vki-light" x2="1" y2=".24">
          <stop stopColor="#352615" stopOpacity=".16" />
          <stop offset=".52" stopColor="#443020" stopOpacity="0" />
          <stop offset="1" stopColor="#fff1d4" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id="vki-floor-shade" x2="0" y2="1">
          <stop stopColor="#1e1007" stopOpacity=".5" />
          <stop offset=".32" stopColor="#261807" stopOpacity=".08" />
          <stop offset="1" stopColor="#fff3e2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="vki-shadow">
          <stop stopColor="#1b100b" />
          <stop offset=".6" stopColor="#261707" stopOpacity=".55" />
          <stop offset="1" stopColor="#312011" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vki-brass">
          <stop stopColor="#664626" />
          <stop offset=".32" stopColor="#a77a44" />
          <stop offset=".72" stopColor="#edcd93" />
          <stop offset="1" stopColor="#ad8143" />
        </linearGradient>
        <linearGradient id="vki-wood">
          <stop stopColor="#311d11" />
          <stop offset=".34" stopColor="#613a23" />
          <stop offset=".86" stopColor="#996244" />
          <stop offset="1" stopColor="#7b4928" />
        </linearGradient>
        <linearGradient id="vki-boucle" x1=".5" x2=".25" y2="1">
          <stop stopColor="#fbf5e8" />
          <stop offset=".11" stopColor="#ede4d3" />
          <stop offset=".73" stopColor="#cebfa9" />
          <stop offset="1" stopColor="#ad987f" />
        </linearGradient>
        <linearGradient id="vki-seat" x2="0" y2="1">
          <stop stopColor="#9c8a73" />
          <stop offset=".14" stopColor="#d9cbb8" />
          <stop offset=".5" stopColor="#f6eedf" />
          <stop offset=".59" stopColor="#ede3d1" />
          <stop offset="1" stopColor="#baaa93" />
        </linearGradient>
        <linearGradient id="vki-arm">
          <stop stopColor="#af9b81" />
          <stop offset=".36" stopColor="#d8c9b5" />
          <stop offset=".83" stopColor="#ece2d0" />
          <stop offset="1" stopColor="#cebda7" />
        </linearGradient>
        <linearGradient id="vki-moss" x2=".92" y2=".12">
          <stop stopColor="#303422" />
          <stop offset=".45" stopColor="#5a6044" />
          <stop offset=".88" stopColor="#838164" />
          <stop offset="1" stopColor="#555a41" />
        </linearGradient>
      </defs>

      {/* Plaster, skirting, and floorboards in one-point perspective. */}
      <path fill="url(#vki-light)" d="M0 0H760V332H0Z" />
      <path fill="#44362b" opacity=".14" d="M0 319H760V332H0Z" />
      <path stroke="#fff4da" opacity=".52" d="M0 319H760" />
      <path fill="none" stroke="#251507" strokeOpacity=".21"
        d="M78 332-133 480M164 332 13 480M250 332 159 480M337 332 307 480M423 332 453 480M510 332 601 480M596 332 747 480M682 332 893 480M183 441H315M530 364H629M49 352H144M436 395H549" />
      <path fill="url(#vki-floor-shade)" d="M0 332H760V480H0Z" />
      <g fill="#fff7d6" opacity=".15">
        <path d="M736 0H760V125L508 332H349ZM760 142V263L669 332H528Z" />
        <path d="M349 332H508L220 480H0V470ZM528 332H669L383 480H241Z" />
      </g>

      {/* Walnut frame and abstract print. */}
      <path fill="#312516" opacity=".18" d="M291 48H430V206H291Z" />
      <path fill="url(#vki-wood)" d="M297 42H433V198H297Z" />
      <path fill="#fffcf4" d="M301 46H429V194H301Z" />
      <path fill="#eee6d6" d="M313 58H417V182H313Z" />
      <circle cx="388" cy="93" r="18" fill="#b46b49" />
      <path fill="#cab99c" d="M313 95Q358 101 362 138V182H313Z" />
      <path fill="#525b46" d="M417 127Q367 127 333 182H417Z" />
      <path fill="none" stroke="#473930" strokeWidth="2" d="M329 182V116a22 22 0 0 1 44 0V182M336 182V116a15 15 0 0 1 30 0V182" />

      {/* Brushed brass reading lamp. */}
      <ellipse cx="119" cy="348" rx="73" ry="10" fill="url(#vki-shadow)" opacity=".45" />
      <ellipse cx="134" cy="346" rx="32" ry="5" fill="#4e3926" />
      <ellipse cx="134" cy="344" rx="32" ry="4" fill="url(#vki-brass)" />
      <path d="M134 344V161Q134 130 166 130H184Q207 130 207 153" fill="none" stroke="#785634" strokeWidth="4" />
      <path d="M135 344V161Q135 131 166 131H184Q208 131 208 153" fill="none" stroke="#d2ad73" strokeWidth="2" />
      <path d="M172 179Q177 149 207 149T242 179Z" fill="url(#vki-brass)" />
      <ellipse cx="207" cy="179" rx="35" ry="3" fill="#fff4ce" />

      {/* Sofa, piping, and cushions. */}
      <ellipse cx="336" cy="360" rx="286" ry="30" fill="url(#vki-shadow)" opacity=".64" />
      <ellipse cx="365" cy="359" rx="220" ry="13" fill="url(#vki-shadow)" />
      <rect x="190" y="346" width="350" height="15" rx="6" fill="#473524" />
      <rect x="180" y="233" width="370" height="107" rx="26" fill="#ae9b85" />
      <path fill="url(#vki-boucle)" d="M189 288V250Q189 230 208 230L346 229Q364 229 364 246V288ZM366 288V246Q366 229 384 229L522 230Q541 230 541 250V288Z" />
      <path fill="#c2b19c" d="M180 288H550V350H180Z" />
      <path fill="url(#vki-boucle)" d="M180 317H550V339Q550 355 534 355H196Q180 355 180 339Z" />
      <rect x="198" y="283" width="334" height="45" rx="14" fill="url(#vki-seat)" />
      <path fill="none" stroke="#69523b" strokeOpacity=".32" d="M204 309H525M208 328H526M365 284V328" />
      <path stroke="#fffbec" opacity=".64" d="M207 307H525" />
      <ellipse cx="258" cy="289" rx="76" ry="14" fill="url(#vki-shadow)" opacity=".5" />
      <ellipse cx="487" cy="289" rx="60" ry="13" fill="url(#vki-shadow)" opacity=".52" />
      <path fill="url(#vki-moss)" d="M197 240Q200 234 207 237Q235 229 258 227L267 222L265 235Q269 259 276 281L280 289L269 287Q246 293 214 293L205 296Q205 278 197 240" />
      <path fill="#313420" opacity=".38" d="M265 229L254 254L258 235ZM271 286L251 273L260 286Z" />
      <path fill="url(#vki-boucle)" stroke="#ab9278" strokeWidth=".6" d="M247 250L256 253L300 257L310 254Q300 268 301 295Q275 294 248 290L240 291Q251 266 247 250" />
      <path fill="url(#vki-moss)" d="M462 232L470 235Q491 234 520 243L528 240Q523 260 514 295Q494 290 462 288L454 290Q465 258 462 232" />
      <path fill="#ae6949" d="M428 261L438 264L492 263L500 260L497 281L500 296L490 294L437 295L427 297Q431 276 428 261" />
      <path fill="#844f38" d="M430 293L446 287L434 295M496 264L487 270L498 266" />
      <path fill="url(#vki-boucle)" d="M158 304L171 274Q174 265 184 265H202Q213 265 214 278V344H158ZM516 344V278Q517 265 528 265H546Q556 265 559 274L572 304V344Z" />
      <rect x="157" y="288" width="57" height="67" rx="17" fill="url(#vki-arm)" />
      <rect x="516" y="288" width="57" height="67" rx="17" fill="url(#vki-arm)" />
      <path fill="none" stroke="#fff9e8" strokeOpacity=".6" d="M160 296Q164 288 174 288H197Q209 288 212 298M518 296Q522 288 532 288H556Q567 288 570 298" />

      {/* Pedestal table and stoneware with olive branches. */}
      <ellipse cx="612" cy="355" rx="83" ry="11" fill="url(#vki-shadow)" opacity=".55" />
      <path fill="url(#vki-wood)" d="M607 298H650L656 353Q628 359 601 353Z" />
      <path stroke="#2a190c" strokeWidth="1.5" opacity=".36" d="M610 300L605 354M614 300L610 354M619 300L616 355M625 300L624 355M631 300L632 355M637 300L640 355M642 300L646 354M646 300L651 354" />
      <path fill="url(#vki-wood)" d="M578 288H680V298Q629 306 578 298Z" />
      <ellipse cx="629" cy="288" rx="51" ry="6" fill="#af8062" />
      <ellipse cx="630" cy="289" rx="27" ry="3" fill="url(#vki-shadow)" opacity=".66" />
      <path fill="none" stroke="#4c4630" strokeWidth="1.6" d="M635 251Q644 175 681 135M636 247Q632 191 589 159M641 221Q659 191 691 188M630 217L630 167M645 199L672 168" />
      <path fill="#3b4b33" d="M670 149Q676 123 699 119Q694 136 670 149M659 163Q655 137 664 125Q672 139 659 163M649 192Q672 186 678 161Q659 167 649 192M631 215Q605 208 599 191Q621 194 631 215M607 177Q580 175 574 151Q591 153 607 177M668 194Q692 176 714 186Q701 196 668 194" />
      <path fill="#77805b" d="M630 188Q612 161 630 140Q638 162 630 188M641 222Q666 218 680 203Q656 199 641 222M615 184Q612 158 600 148Q594 166 615 184M663 162Q680 141 698 151Q687 164 663 162" />
      <path fill="url(#vki-moss)" d="M625 239H647L646 250Q646 254 653 259Q666 270 651 289Q637 292 621 289Q605 272 618 260Q626 254 626 250Z" />
      <ellipse cx="636" cy="239" rx="11" ry="1.5" fill="#303324" />
    </>
)
