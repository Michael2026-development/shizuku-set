import React from 'react';
import { GLAZES, GLAZE_KEYS } from '../data/glazes.js';

export function GlazesAndLaidScenes({ selectedGlaze, onSelectGlaze }) {
  return (
    <>
      <section className="scene film-glazes" data-scene="glazes" aria-label="Three finishes">
        <div className="film-glazes__track" aria-hidden="true">
          <div className="film-glazes__title" id="glazes-marquee">
            <span>CHOOSE A FINISH</span>
            <span>CHOOSE A FINISH</span>
            <span>CHOOSE A FINISH</span>
          </div>
        </div>

        <div className="film-glazes__controls" role="tablist" aria-label="Preview ceramic finish">
          {GLAZE_KEYS.map((key) => {
            const g = GLAZES[key];
            const active = selectedGlaze === key;
            return (
              <button
                key={key}
                type="button"
                className={`film-glazes__pill${active ? ' is-active' : ''}`}
                data-stage-glaze={key}
                role="tab"
                aria-selected={active}
                onClick={() => onSelectGlaze(key, true)}
              >
                {g.name}
              </button>
            );
          })}
        </div>

        <div className="film-glazes__names">
          {GLAZE_KEYS.map((key) => {
            const g = GLAZES[key];
            const active = selectedGlaze === key;
            return (
              <div
                key={key}
                className={`film-glazes__item${active ? ' is-active' : ''}`}
                data-glaze-info={key}
              >
                <h2 className="film-glazes__name">
                  {g.name} <span className="jp" lang="ja">{g.jp}</span>
                </h2>
                <p className="film-glazes__note">{g.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="scene film-laid is-light" data-scene="laid" aria-label="Five pieces laid out">
        <h2 className="film-laid__title">Five pieces that work together</h2>
        <div className="film-laid__legend" aria-hidden="true">
          <span>01 CARAFE</span>
          <span>02 DRIPPER</span>
          <span>03 FILTER</span>
          <span>04 CATCH LID</span>
          <span>05 SCOOP</span>
        </div>
      </section>
    </>
  );
}
