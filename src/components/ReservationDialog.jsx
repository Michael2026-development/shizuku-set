import React, { useState, useRef } from 'react';
import { GLAZES, GLAZE_KEYS, UNIT_PRICE } from '../data/glazes.js';
import { RollText } from './RollText.jsx';

export function ReservationDialog({ dialogRef, cart, onDelta, onClose }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const emailRef = useRef(null);

  const totalUnits = GLAZE_KEYS.reduce((acc, k) => acc + (cart[k] || 0), 0);
  const grandTotal = totalUnits * UNIT_PRICE;

  function handleSubmit(e) {
    e.preventDefault();
    const val = email.trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setError('Enter a valid email address to hold your first-edition allocation.');
      emailRef.current?.focus();
      return;
    }
    setError('');

    const parts = GLAZE_KEYS.filter((k) => cart[k] > 0).map((k) => `${cart[k]} × ${GLAZES[k].name}`);
    const editionNum = String(142 + Math.floor(Math.random() * 180)).padStart(4, '0');
    setConfirmation({
      copy: `Reserved ${parts.join(', ')} ($${grandTotal.toLocaleString('en-US')}) for ${val}. We will write before dispatch from Tokoname on 17 May 2027.`,
      code: `FIRST EDITION ALLOCATION · NO. ${editionNum} / 0600`,
    });
  }

  function handleDialogClose() {
    setConfirmation(null);
    setError('');
    onClose();
  }

  return (
    <dialog
      id="reservation"
      ref={dialogRef}
      className="slip"
      closedby="any"
      aria-labelledby="slip-title"
      onClose={handleDialogClose}
    >
      <div className="slip__body">
        <div className="slip__bar">
          <h1 id="slip-title" className="slip__label">Reservation</h1>
          <button
            type="button"
            className="slip__close"
            id="slip-close"
            aria-label="Close reservation drawer"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            <span className="slip__close-rule" aria-hidden="true" />
            <span className="slip__close-rule" aria-hidden="true" />
          </button>
        </div>

        {!confirmation ? (
          <div className="slip__main" id="slip-form-view">
            <div className="slip__items">
              {GLAZE_KEYS.map((key) => {
                const g = GLAZES[key];
                const qty = cart[key] || 0;
                return (
                  <div key={key} className="slip__row" data-slip-row={key}>
                    <div className="slip__swatch-info">
                      <span className={`slip__chip is-${key}`} aria-hidden="true" />
                      <div>
                        <div className="slip__name">
                          {g.name} <span lang="ja">{g.jp}</span>
                        </div>
                        <div className="slip__unit">${UNIT_PRICE}</div>
                      </div>
                    </div>
                    <div className="slip__controls">
                      <button
                        type="button"
                        className="slip__step"
                        aria-label={`Decrease ${g.name} quantity`}
                        onClick={() => onDelta(key, -1)}
                      >
                        −
                      </button>
                      <span className="slip__qty">{qty}</span>
                      <button
                        type="button"
                        className="slip__step"
                        aria-label={`Increase ${g.name} quantity`}
                        onClick={() => onDelta(key, 1)}
                      >
                        +
                      </button>
                    </div>
                    <div className="slip__line-total">
                      ${(qty * UNIT_PRICE).toLocaleString('en-US')}
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="slip__form" id="reservation-form" noValidate onSubmit={handleSubmit}>
              <div className="slip__field">
                <label htmlFor="slip-email" className="slip__field-label">
                  Email for dispatch notice
                </label>
                <input
                  id="slip-email"
                  ref={emailRef}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@studio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={error ? 'true' : undefined}
                  aria-describedby="slip-email-err"
                />
                <p id="slip-email-err" className="slip__error" role="alert" aria-live="polite">
                  {error}
                </p>
              </div>

              <div className="slip__summary">
                <span>Pay when it ships in May</span>
                <strong id="slip-grand-total">${grandTotal.toLocaleString('en-US')}</strong>
              </div>

              <button
                type="submit"
                className="slip__submit"
                id="slip-submit"
                disabled={totalUnits === 0}
              >
                <RollText text="Reserve" />
              </button>

              <p className="slip__legal">
                By reserving, you agree to our Terms of Use and Privacy Policy. No payment is taken until your numbered set leaves Tokoname.
              </p>
            </form>
          </div>
        ) : (
          <div className="slip__done" id="slip-done-view">
            <span className="slip__done-tag">FIRST EDITION · CONFIRMED</span>
            <h2 className="slip__done-title">Your set is reserved.</h2>
            <p className="slip__done-copy">{confirmation.copy}</p>
            <div className="slip__done-code">{confirmation.code}</div>
            <button
              type="button"
              className="slip__submit"
              id="slip-done-close"
              onClick={() => dialogRef.current?.close()}
            >
              Done
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
