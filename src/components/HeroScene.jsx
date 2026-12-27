import React from 'react';
import { GLAZES, GLAZE_KEYS } from '../data/glazes.js';

export function HeroScene({ selectedGlaze, onSelectGlaze }) {
  return (
    <section className="scene film-hero is-active" data-scene="hero" aria-label="Shizuku introduction">
      <h1 id="top" className="visually-hidden">SHIZUKU — a pour-over set in one form</h1>

      <div className="film-hero__left-meta">
        <p className="film-hero__label" data-reveal="text">(A pour-over set that stays together)</p>
        <p className="film-hero__coords" aria-hidden="true">34°53′N 136°50′E · TOKONAME</p>
      </div>

      <p className="film-hero__intro" data-reveal="text">
        A carafe, dripper, micro-filter, catch lid and scoop, brought together in one stoneware form. A complete set for brewing coffee, kept together on the counter
      </p>

      <div className="film-hero__right-meta">
        <p className="film-hero__caption" data-reveal="type">
          Shizuku <span lang="ja">雫</span><br />
          Five pieces, one form<br />
          First edition of 600
        </p>

        <div className="film-hero__glaze-bar" role="group" aria-label="Preview stoneware glaze">
          {GLAZE_KEYS.map((key) => {
            const g = GLAZES[key];
            return (
              <button
                key={key}
                type="button"
                className={`film-hero__dot${selectedGlaze === key ? ' is-active' : ''}`}
                data-hero-glaze={key}
                aria-label={`${g.name} glaze`}
                onClick={() => onSelectGlaze(key, true)}
              >
                <span className={`film-hero__dot-chip is-${key}`} aria-hidden="true" />
                <span className="film-hero__dot-name">{g.name}</span>
              </button>
            );
          })}
        </div>

        <p className="film-hero__dims" aria-hidden="true">Ø 10.8 × 19.4 CM · 360 ML</p>
      </div>

      <p className="film-hero__copy" data-reveal="text">©2026</p>
      <span className="film-hero__cue" aria-hidden="true">SCROLL TO EXPLORE ↓</span>
    </section>
  );
}
