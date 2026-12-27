import React from 'react';
import { NAV_ITEMS } from '../data/specs.js';
import { UNIT_PRICE } from '../data/glazes.js';
import { RollText } from './RollText.jsx';

export function ChromeHeader({ shut, onNavigate, onOpenReservation, onOpenMenu }) {
  return (
    <header className={`chrome${shut ? ' is-shut' : ''}`} id="chrome">
      <a
        href="#top"
        className="chrome__mark"
        aria-label="Shizuku home"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('top');
        }}
      >
        <svg className="chrome__mark-svg" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2" y="1" width="20" height="9" rx="1.5" fill="currentColor" />
          <path d="M2 12H22V19.5A3.5 3.5 0 0 1 18.5 23H5.5A3.5 3.5 0 0 1 2 19.5Z" fill="currentColor" />
        </svg>
      </a>

      <nav className="chrome__nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.key}
            href={`#${item.target}`}
            className="chrome__link"
            data-nav-key={item.key}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.target);
            }}
          >
            <span className="chrome__in">
              <RollText text={item.label} />
            </span>
          </a>
        ))}
      </nav>

      <div className="chrome__end">
        <span className="chrome__price" aria-label={`Price ${UNIT_PRICE} US dollars`}>
          ${UNIT_PRICE}
        </span>
        <button
          type="button"
          className="chrome__pill"
          id="chrome-preorder"
          onClick={onOpenReservation}
        >
          <span className="chrome__pill-in">
            <svg className="chrome__pill-icon" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="2" y="4.5" width="12" height="9.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="M5.5 4.5V3.5A2.5 2.5 0 0 1 10.5 3.5V4.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <RollText text="Pre-order" />
          </span>
        </button>
        <button
          type="button"
          className="chrome__menu"
          id="chrome-menu-btn"
          aria-label="Open menu"
          aria-controls="mobile-menu"
          onClick={onOpenMenu}
        >
          <span className="chrome__menu-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </header>
  );
}
