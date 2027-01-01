import Image from "next/image";

import styles from "./tiggy-intro.module.css";

export function TiggyIntro() {
  return (
    <div data-tiggy-intro="" className={styles.intro} aria-hidden="true">
      <div className={styles.london} />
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
