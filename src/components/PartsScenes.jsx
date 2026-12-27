import React from 'react';
import { DRIPPER_FEATURES } from '../data/specs.js';

const STATEMENT_TEXT =
  'The dripper rests on its catch lid, cone down, with room around the ribs. The lid catches every stray drop between brews. It has its own place in the set, not left in the sink';

export function PartsScenes() {
  const statementChars = Array.from(STATEMENT_TEXT);

  return (
    <>
      {/* PART 01 — DRIPPER */}
      <section className="scene parts-title is-bottom" data-scene="part1-title" aria-label="Part 01 Dripper">
        <p className="parts-title__intro" data-reveal="text">
          Slip-cast in Tokoname stoneware and carved with sixteen spiral ribs. Each rib lifts the bed so air moves freely as you pour
        </p>
        <p className="parts-title__caption" data-reveal="type">
          Dorippā <span lang="ja">ドリッパー</span><br />Ribbed stoneware<br />Hand-finished in Tokoname
        </p>
        <span className="parts-title__num" data-reveal="type">01</span>
        <span className="parts-title__jp" data-reveal="type">Dorippā <span lang="ja">ドリッパー</span></span>
        <h2 className="parts-title__headline" data-reveal="heading">A ribbed dripper</h2>
      </section>

      {/* PART 01 — STATEMENT (Scroll-scrubbed ink fill) */}
      <section className="scene parts-statement" data-scene="part1-statement" aria-label="Catch-tray lid">
        <p className="parts-statement__caption" data-reveal="type">
          Ukezara <span lang="ja">受け皿</span><br />Catch-tray lid
        </p>
        <p className="parts-statement__text" id="statement-ink" aria-label={STATEMENT_TEXT}>
          {statementChars.map((ch, idx) => (
            <span
              key={idx}
              className="parts-statement__char"
              aria-hidden="true"
              style={{ '--at': ((idx / Math.max(1, statementChars.length)) * 0.86).toFixed(4) }}
            >
              {ch}
            </span>
          ))}
        </p>
      </section>

      {/* PART 01 — FEATURE LIST (Sliding right-hand clay panel) */}
      <section className="scene parts-list" data-scene="part1-list" style={{ '--panel': 0 }} aria-label="Dripper details">
        <div className="parts-list__window">
          <div className="parts-list__panel" aria-hidden="true" />
          <div className="parts-list__content">
            <svg className="parts-list__mark" viewBox="0 0 48 48" aria-hidden="true" data-reveal="mark">
              <path d="M6 12H42L30 34H18L6 12Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="24" y1="12" x2="24" y2="34" stroke="currentColor" strokeWidth="1.2" />
              <rect x="10" y="38" width="28" height="4" fill="currentColor" />
            </svg>
            <h2 className="parts-list__heading" data-reveal="heading">A place for the dripper</h2>
            <p className="parts-list__intro" data-reveal="text">
              The dripper drains on its inverted lid. When it’s time to brew, lift it onto the carafe and it’s ready to use
            </p>
            <ol className="parts-list__rows" data-reveal-rows="">
              {DRIPPER_FEATURES.map((row, idx) => (
                <li key={row.idx} className="parts-list__row">
                  <span className="parts-list__rule" data-reveal="rule" />
                  <span className="parts-list__idx" data-reveal="type">{row.idx}</span>
                  <span className="parts-list__copy" data-reveal="text">{row.copy}</span>
                  <span className="parts-list__jp" lang="ja" data-reveal="fade">{row.jp}</span>
                  {idx === DRIPPER_FEATURES.length - 1 && (
                    <span className="parts-list__rule is-bottom" data-reveal="rule" />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* PART 02 — CARAFE */}
      <section className="scene parts-title is-middle" data-scene="part2-title" aria-label="Part 02 Carafe">
        <p className="parts-title__intro" data-reveal="text">
          Wheel-thrown in Tokoname stoneware. Its generous body swirls cleanly to open aroma, and the gently fluted outside shows your hands how to hold it
        </p>
        <p className="parts-title__caption" data-reveal="type">
          Carafe <span lang="ja">サーバー</span><br />Tokoname stoneware<br />Wheel-thrown, 360 ml
        </p>
        <span className="parts-title__num" data-reveal="type">02</span>
        <span className="parts-title__jp" data-reveal="type">Carafe <span lang="ja">サーバー</span></span>
        <h2 className="parts-title__headline" data-reveal="heading">A ceramic carafe</h2>
      </section>

      {/* PART 02 — THERMAL STUDY */}
      <section className="scene parts-thermal" data-scene="part2-thermal" aria-label="Thermal study">
        <p className="parts-thermal__intro" data-reveal="text">
          Hot coffee inside. A cooler reading on the outside
        </p>
        <p className="parts-thermal__caption" data-reveal="type">
          Carafe <span lang="ja">サーバー</span><br />Thermal study<br />Surface temperatures shown
        </p>
        <div className="parts-thermal__figure">
          <div className="parts-thermal__reading" id="thermal-reading">20°</div>
          <div className="parts-thermal__scale" aria-hidden="true">
            <div className="parts-thermal__bar">
              <span className="parts-thermal__marker" id="thermal-marker" />
            </div>
            <div className="parts-thermal__row">
              <span>Cool · 34°C grip</span>
              <span>Hot · 92°C core</span>
            </div>
          </div>
        </div>
      </section>

      {/* PART 03 — MICRO-FILTER */}
      <section className="scene parts-title is-top" data-scene="part3-title" aria-label="Part 03 Micro-filter">
        <p className="parts-title__intro" data-reveal="text">
          The dripper houses a removable stainless-steel micro-filter. Brew straight through it for clean oils and clarity, and lift it out to rinse
        </p>
        <p className="parts-title__caption" data-reveal="type">
          Koshi <span lang="ja">濾し</span><br />Stainless steel<br />Removable micro-filter
        </p>
        <span className="parts-title__num" data-reveal="type">03</span>
        <span className="parts-title__jp" data-reveal="type">Koshi <span lang="ja">濾し</span></span>
        <h2 className="parts-title__headline" data-reveal="heading">A steel</h2>
        <span className="parts-title__tail" aria-hidden="true">filter</span>
      </section>

      {/* PART 03 — WIREFRAME COUNTER */}
      <section className="scene parts-wire" data-scene="part3-wire" aria-label="Micro-filter precision">
        <div className="parts-wire__count">
          <div className="parts-wire__number" id="wire-counter">0</div>
          <p className="parts-wire__count-caption">Etched pores, 0.18 mm each</p>
        </div>
        <p className="parts-wire__intro" data-reveal="text">
          Set the filter inside the cone and brew straight into the carafe—no paper waste, no papery taste
        </p>
      </section>

      {/* PART 03 — X-RAY CUTAWAY */}
      <section className="scene parts-xray is-light" data-scene="part3-xray" aria-label="Section view">
        <h2 className="parts-xray__heading" data-reveal="heading">Everything has its place</h2>
        <p className="parts-xray__caption" data-reveal="type">
          Koshi <span lang="ja">濾し</span><br />Section view<br />Inside the closed set
        </p>
        <p className="parts-xray__intro" data-reveal="text">
          The cutaway shows the layout inside: the catch lid caps the rim, the ribbed dripper nests within the carafe, and the micro-filter locks inside the cone. The scoop clips outside, in its own brass loop
        </p>
      </section>

      {/* PART 04 — DOSING SCOOP */}
      <section className="scene parts-title is-split" data-scene="part4-title" aria-label="Part 04 Dosing scoop">
        <p className="parts-title__intro" data-reveal="text">
          A walnut and satin-brass spoon for measuring coffee: one level scoop, about 15 g, makes one carafe. Narrow enough to reach into a bean tin, then clips back to its loop on the lid
        </p>
        <p className="parts-title__caption" data-reveal="type">
          Saji <span lang="ja">匙</span><br />Walnut &amp; brass<br />Kept on the lid
        </p>
        <span className="parts-title__num" data-reveal="type">04</span>
        <span className="parts-title__jp" data-reveal="type">Saji <span lang="ja">匙</span></span>
        <h2 className="parts-title__headline" data-reveal="heading">A dosing</h2>
        <span className="parts-title__tail" aria-hidden="true">scoop</span>
      </section>
    </>
  );
}
