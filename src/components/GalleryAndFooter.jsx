import React from 'react';
import { OWNER_GALLERY } from '../data/specs.js';
import { RollText } from './RollText.jsx';

export function GalleryAndFooter({ onNavigate }) {
  return (
    <div className="footer-stand" id="at-home">
      <section className="gallery-band" aria-labelledby="gallery-heading">
        <div className="gallery-band__head">
          <span className="gallery-band__kicker">FIELD NOTES · FIRST EDITION</span>
          <h2 id="gallery-heading" className="gallery-band__title">The set at home</h2>
        </div>

        <div className="gallery-grid">
          {OWNER_GALLERY.map((item) => (
            <figure key={item.idx} className="gallery-card">
              <div className="gallery-card__frame">
                <img src={item.src} alt={item.alt} loading="lazy" />
              </div>
              <figcaption className="gallery-card__cap">
                <span>{item.idx}</span>
                <span>{item.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="footer__info">
          <p className="footer__statement">
            Five pieces kept in one stoneware form. The first edition, numbered by hand, ships from 17 May 2027
          </p>

          <div className="footer__mail">
            <a href="mailto:hello@shizukuset.com" className="footer__link">
              <RollText text="hello@shizukuset.com" />
            </a>
            <div className="footer__docs">
              <a
                href="#order"
                className="footer__doc"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('order');
                }}
              >
                Privacy Policy
              </a>
              <a
                href="#order"
                className="footer__doc"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('order');
                }}
              >
                Terms of Use
              </a>
            </div>
          </div>

          <div className="footer__end">
            <button
              type="button"
              className="footer__top"
              id="back-to-top"
              onClick={() => onNavigate('top')}
            >
              <RollText text="Back to top" />
            </button>
            <div className="footer__meta">
              <span>Shizuku © 2026</span>
              <span>First edition · 600 numbered</span>
            </div>
          </div>
        </div>

        <div className="footer__brand" aria-hidden="true">SHIZUKU®</div>
      </footer>
    </div>
  );
}
