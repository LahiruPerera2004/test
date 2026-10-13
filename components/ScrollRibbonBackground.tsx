type ScrollRibbonBackgroundProps = {
  className?: string;
};

export default function ScrollRibbonBackground({ className = '' }: ScrollRibbonBackgroundProps) {
  return (
    <div aria-hidden="true" data-scroll-ribbon className={`scroll-ribbon ${className}`.trim()}>
      <svg viewBox="0 0 1600 520" preserveAspectRatio="none" focusable="false">
        <g data-scroll-ribbon-far className="scroll-ribbon-layer scroll-ribbon-layer--far">
          <path d="M-140 315 C145 102 312 104 535 265 C742 415 908 410 1120 240 C1300 96 1452 104 1740 286 L1740 380 C1470 214 1306 206 1132 338 C910 506 720 494 502 337 C300 191 116 194 -140 405 Z" />
          <path className="scroll-ribbon-line" d="M-120 350 C138 145 316 144 524 296 C738 452 908 446 1126 280 C1304 144 1470 150 1718 320" />
        </g>
        <g data-scroll-ribbon-mid className="scroll-ribbon-layer scroll-ribbon-layer--mid">
          <path d="M-120 238 C142 425 330 443 548 310 C780 168 944 140 1166 264 C1355 370 1500 368 1720 230 L1720 294 C1490 442 1322 446 1130 338 C926 223 786 239 574 368 C332 515 115 488 -120 320 Z" />
          <path className="scroll-ribbon-line" d="M-100 270 C152 450 338 462 558 329 C788 190 948 165 1152 282 C1343 392 1500 390 1700 260" />
        </g>
        <g data-scroll-ribbon-near className="scroll-ribbon-layer scroll-ribbon-layer--near">
          <path d="M-160 166 C102 238 292 353 500 386 C747 425 896 326 1102 218 C1302 113 1480 137 1760 266 L1760 316 C1480 194 1310 177 1118 278 C906 390 742 486 482 442 C274 407 80 294 -160 224 Z" />
          <path className="scroll-ribbon-line scroll-ribbon-line--bright" d="M-130 194 C106 258 302 376 500 410 C746 451 905 353 1112 244 C1304 143 1480 161 1730 282" />
        </g>
      </svg>
    </div>
  );
}
