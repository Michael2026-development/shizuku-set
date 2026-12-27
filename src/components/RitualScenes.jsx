import React from 'react';
import { RITUAL_STEPS } from '../data/specs.js';

export function RitualScenes() {
  return (
    <div className="film-how" id="film-how">
      <div className="film-dial" id="film-dial" aria-hidden="true">
        <div className="film-dial__column">
          {RITUAL_STEPS.map((s, idx) => (
            <span key={s.no} className="film-dial__mark" data-dial={idx}>
              {s.jp}
            </span>
          ))}
        </div>
        <div className="film-dial__ticks">
          <span className="film-dial__pointer" id="dial-pointer" />
        </div>
      </div>

      <aside className="film-steps" id="film-steps" aria-label="Chūshutsu brewing steps">
        <div className="film-steps__head">
          <span>CHŪSHUTSU</span>
          <span lang="ja">抽出</span>
        </div>
        <ol className="film-steps__list">
          {RITUAL_STEPS.map((s, idx) => (
            <li key={s.no} className="film-steps__row" data-step={idx}>
              <span className="film-steps__no">{s.no}</span>
              <span className="film-steps__name">{s.name}</span>
              <span className="film-steps__mark" lang="ja">{s.jp}</span>
              <span className="film-steps__box" aria-hidden="true">
                <svg className="film-steps__tick" viewBox="0 0 12 10">
                  <path d="M1 5L4.5 8.5L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </li>
          ))}
        </ol>
      </aside>

      <section className="scene film-ritual film-sift is-light" data-scene="ritual-dose" aria-label="Step 01 Dose">
        <span className="film-ritual__label">01 · DOSE, 15 G</span>
        <h2 className="film-ritual__title">Coffee, into the cone</h2>
        <p className="film-ritual__body">
          Measure one level scoop of medium-fine grounds into the etched micro-filter and give a gentle shake to level the bed
        </p>
        <div className="film-sift__data">
          <div className="film-sift__cell">
            <span className="film-sift__key">Pore</span>
            <span className="film-sift__value">0.18 mm</span>
          </div>
          <div className="film-sift__cell">
            <span className="film-sift__key">Pores</span>
            <span className="film-sift__value">2,400</span>
          </div>
        </div>
      </section>

      <section className="scene film-ritual film-water is-light" data-scene="ritual-bloom" aria-label="Step 02 Bloom">
        <span className="film-ritual__label">02 · BLOOM, 45 ML · 92 °C</span>
        <h2 className="film-ritual__title">Warm water</h2>
        <p className="film-ritual__body">
          Let boiled water settle to about 92 °C. Wet the grounds evenly and wait thirty seconds as the bed swells and opens
        </p>
        <span className="film-water__figure" aria-hidden="true">92°</span>
      </section>

      <section className="scene film-ritual film-whisk is-light" data-scene="ritual-pour" aria-label="Step 03 Pour">
        <span className="film-ritual__label">03 · POUR, 225 ML · 2:15</span>
        <h2 className="film-ritual__title">
          Pour until<br />the bed<br />is level
        </h2>
        <p className="film-ritual__body">
          Pour slowly in concentric circles from the center outward, keeping the stream thin and steady without touching the walls
        </p>
      </section>

      <section className="scene film-ritual film-usucha is-light" data-scene="ritual-drink" aria-label="Step 04 Drink">
        <span className="film-ritual__label">04 · DRINK, KŌHĪ <span lang="ja">珈琲</span></span>
        <h2 className="film-ritual__title">Kōhī</h2>
        <p className="film-ritual__body">
          Set the dripper onto its catch lid and pour straight from the stoneware carafe while the aromatics are bright and clear
        </p>
      </section>
    </div>
  );
}
