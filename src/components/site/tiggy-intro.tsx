import Image from "next/image";

import styles from "./tiggy-intro.module.css";

function London() {
  return (
    <svg
      className={styles.london}
      viewBox="0 0 1440 290"
      preserveAspectRatio="xMidYMax slice"
      fill="currentColor"
    >
      <path
        opacity=".42"
        d="M0 290V158h82v-38h33v25h83v29h91v-45h48v35h66v-34h55v49h136v-21h59v18h78v-27h77v38h119v-47h69v20h80v-60h46v65h73v-36h101v45h82v-65h55v44h57v139Z"
      />
      <g transform="translate(284 126)" fill="none" stroke="currentColor">
        <circle r="101" strokeWidth="6" />
        <circle r="95" strokeWidth="2" />
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 18})`}>
            <path d="M0 0V-99" strokeWidth="1.5" />
            <rect
              x="-8"
              y="-109"
              width="16"
              height="11"
              rx="5"
              fill="currentColor"
            />
          </g>
        ))}
        <path d="M-48 135 0 0l48 135" strokeWidth="10" />
      </g>
      <path d="M0 290v-92h53v-18h30v31h53v-37h35v28h46v-6h105v23h25v-32h17v-33l9-17 9 17v34h59v-24h28v8h20v43h83v-21h55v-13h63v22h146v-24h70v18h94v-58l11-46 11 46v19h83v-27h38v27h83v-46l16-41 16 41v33h62v47h38v-17h55v-20h37v128Z" />
      <g transform="translate(1160 4)">
        <path d="M-27 244V91h-6l11-20V52h7L0 0l15 52h7v19l11 20h-6v153Z" />
        <circle cy="113" r="20" fill="#ffdfa1" />
        <path
          d="M-10 103 0 113l12-4"
          stroke="currentColor"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M-15 147v55M0 147v55M15 147v55"
          stroke="#ffdfa1"
          strokeWidth="5"
        />
      </g>
      <path
        fill="#433972"
        d="M0 215Q260 176 553 233T1037 229T1440 216V290H0Z"
      />
    </svg>
  );
}

export function TiggyIntro() {
  return (
    <div data-tiggy-intro="" className={styles.intro} aria-hidden="true">
      <London />
      <div className={styles.mark}>
        <div className={styles.stage}>
          <div className={styles.sun} />
          <i />
          <i />
          <i />
          <Image
            className={styles.lion}
            src="/tiggy-study/welcome.webp"
            width={720}
            height={840}
            unoptimized
            priority
            alt=""
          />
          <svg
            viewBox="0 0 320 86"
            className={styles.book}
            fill="#fff6db"
            stroke="#302759"
            strokeWidth="4"
            strokeLinejoin="round"
          >
            <path
              fill="#7363d3"
              d="M12 21q84-7 148 16 74-26 148-16l9 52q-78-10-157 10Q84 64 3 73Z"
            />
            <path d="M20 10q73-9 140 26 66-35 140-26l5 53q-81-9-145 12Q88 53 15 63Z" />
            <path d="M28 3Q101-2 160 36 222-2 292 3l5 50q-78-8-137 22Q94 45 23 53Z" />
            <path d="M160 36v39" />
            <path
              stroke="#dca477"
              strokeWidth="3"
              fill="none"
              d="M42 19q49-2 93 19M41 32q41-2 76 13M278 19q-49-2-93 19M279 32q-41-2-76 13"
            />
            <path
              fill="#fa9265"
              strokeWidth="2"
              d="M236 55l1 28 10-7 10 6-1-29Z"
            />
          </svg>
        </div>
        <strong>
          Illuminat<span>ED</span>
        </strong>
        <div className={styles.caption}>Your AI study tutor</div>
      </div>
    </div>
  );
}
