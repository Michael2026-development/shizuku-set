import React from 'react';
import { GLAZES, GLAZE_KEYS, UNIT_PRICE } from '../data/glazes.js';
import { ORDER_SPECS } from '../data/specs.js';
import { RollText } from './RollText.jsx';

export function OrderSection({ orderCanvasRef, selectedGlaze, onSelectGlaze, onOpenReservation }) {
  const active = GLAZES[selectedGlaze];

  return (
    <div id="order-wipe" className="order-wipe">
      <section id="order" className="order" aria-labelledby="order-heading">
        <div className="order__buy">
          <div className="order__left">
            <div>
              <h2 id="order-heading" className="order__title">
                First edition numbered by hand
              </h2>
              <p className="order__note">
                The ceramics are thrown in Tokoname and the stainless-steel micro-filter is etched in Tsubame. Orders will ship from 17 May 2027
              </p>
            </div>

            <div className="order__viewer" aria-label="Interactive finish preview">
              <canvas id="order-canvas" ref={orderCanvasRef} className="order__canvas" aria-hidden="true" />
              <div className="order__viewer-meta">
                <span id="order-viewer-label">
                  {active.name.toUpperCase()} · {active.jp}
                </span>
                <span>5 PIECES · 980 G</span>
              </div>
            </div>
          </div>

          <div className="order__right">
            <span className="order__key">Glaze</span>
            <div className="order__swatches" role="radiogroup" aria-label="Choose ceramic finish">
              {GLAZE_KEYS.map((key) => {
                const g = GLAZES[key];
                const selected = selectedGlaze === key;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`order__swatch${selected ? ' is-selected' : ''}`}
                    role="radio"
                    aria-checked={selected}
                    data-order-glaze={key}
                    onClick={() => onSelectGlaze(key, true)}
                  >
                    <span className={`order__chip is-${key}`} aria-hidden="true" />
                    <span className="order__swatch-name">{g.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="order__price-row">
              <div className="order__price">${UNIT_PRICE}</div>
              <div className="order__shipping">
                Free shipping worldwide<br />We pay the duties
              </div>
            </div>

            <button type="button" className="order__cta" id="order-cta" onClick={onOpenReservation}>
              <span className="order__cta-main">
                <RollText id="order-cta-roll" text={`Pre-order ${active.name}`} />
              </span>
              <span className="order__cta-sub">Ships in May</span>
            </button>

            <dl className="order__specs">
              {ORDER_SPECS.map((spec) => (
                <div key={spec.term} className="order__spec">
                  <dt>{spec.term}</dt>
                  <dd>{spec.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
