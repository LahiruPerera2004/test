export default function DetailHeroWaves({
  idPrefix,
}: {
  idPrefix: string;
}) {
  const spectrumId = `${idPrefix}-wave-spectrum`;
  const shadowId = `${idPrefix}-wave-shadow`;

  return (
    <svg
      className="scroll-ornament detail-hero-waves"
      viewBox="0 0 1600 650"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={spectrumId}
          x1="0"
          y1="0"
          x2="1600"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#b95208" />
          <stop offset="0.13" stopColor="#ff9f1c" />
          <stop offset="0.28" stopColor="#ffd76c" />
          <stop offset="0.45" stopColor="#d97706" />
          <stop offset="0.59" stopColor="#f2c75c" />
          <stop offset="0.7" stopColor="#a7e2ff" />
          <stop offset="0.84" stopColor="#2588c7" />
          <stop offset="1" stopColor="#0b4c8e" />
        </linearGradient>
        <linearGradient
          id={shadowId}
          x1="0"
          y1="0"
          x2="1600"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#7c2d06" stopOpacity="0.72" />
          <stop offset="0.5" stopColor="#9a5b0a" stopOpacity="0.38" />
          <stop offset="0.74" stopColor="#0c72b3" stopOpacity="0.52" />
          <stop offset="1" stopColor="#042657" stopOpacity="0.82" />
        </linearGradient>
      </defs>

      <path
        className="detail-hero-wave detail-hero-wave--shadow"
        d="M-120 255C145 500 335 610 650 405C860 268 965 270 1152 424C1335 575 1510 570 1720 430L1720 535C1460 670 1270 655 1082 500C930 375 842 378 675 492C350 714 120 620-120 390Z"
        fill={`url(#${shadowId})`}
      />
      <path
        className="detail-hero-wave detail-hero-wave--main"
        d="M-120 82C160 355 330 505 620 314C850 163 964 174 1150 340C1320 492 1490 500 1720 355L1720 428C1480 563 1300 554 1105 392C946 260 852 254 655 382C333 594 142 467-120 190Z"
        fill={`url(#${spectrumId})`}
      />
      <path
        className="detail-hero-wave-line detail-hero-wave-line--bright"
        d="M-120 82C160 355 330 505 620 314C850 163 964 174 1150 340C1320 492 1490 500 1720 355"
        fill="none"
        stroke={`url(#${spectrumId})`}
        strokeWidth="7"
      />
      <path
        className="detail-hero-wave-line"
        d="M-120 214C150 458 334 548 638 355C857 216 960 223 1135 374C1310 526 1494 535 1720 395"
        fill="none"
        stroke={`url(#${spectrumId})`}
        strokeWidth="3"
      />
      <path
        className="detail-hero-wave-line detail-hero-wave-line--soft"
        d="M-120 330C134 551 340 648 664 442C865 314 970 312 1147 455C1324 600 1503 604 1720 474"
        fill="none"
        stroke={`url(#${spectrumId})`}
        strokeWidth="12"
      />
    </svg>
  );
}
