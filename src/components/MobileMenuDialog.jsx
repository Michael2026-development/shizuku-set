import React from 'react';
import { NAV_ITEMS } from '../data/specs.js';
import { UNIT_PRICE } from '../data/glazes.js';
import { BrandMark } from './BrandMark.jsx';

export function MobileMenuDialog({ dialogRef, onClose, onNavigate, onOpenReservation }) {
  return (
    <dialog
      id="mobile-menu"
      ref={dialogRef}
      className="menu"
      closedby="any"
      aria-labelledby="mobile-menu-title"
      onClose={onClose}
    >
      <h1 id="mobile-menu-title" className="visually-hidden">Navigation menu</h1>

      <div className="menu__top">
        <span className="menu__brand-lockup">
          <BrandMark className="menu__brand-emblem" />
          <span className="menu__brand-label">SHIZUKU</span>
        </span>
        <button
          type="button"
          className="menu__close"
          aria-label="Close menu"
          onClick={() => dialogRef.current?.close()}
        >
          <span className="slip__close-rule" aria-hidden="true" />
          <span className="slip__close-rule" aria-hidden="true" />
        </button>
      </div>

      <nav className="menu__list" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <React.Fragment key={item.key}>
            <span className="menu__rule" />
            <a
              href={`#${item.target}`}
              className="menu__row"
              onClick={(e) => {
                e.preventDefault();
                dialogRef.current?.close();
                setTimeout(() => onNavigate(item.target), 60);
              }}
            >
              <span className="menu__num">{item.num}</span>
              <span className="menu__name">{item.label}</span>
            </a>
          </React.Fragment>
        ))}
        <span className="menu__rule" />
      </nav>

      <div className="menu__foot">
        <button type="button" className="menu__cta" onClick={onOpenReservation}>
          <span>Pre-order</span>
          <span>${UNIT_PRICE}</span>
        </button>
        <div className="menu__contact">
          <a href="mailto:hello@shizukuset.com" className="menu__mail">hello@shizukuset.com</a>
          <span>Shizuku © 2026</span>
        </div>
      </div>
    </dialog>
  );
}
