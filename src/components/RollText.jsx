import React from 'react';

/**
 * Chawan-inspired per-character vertical roll-up hover animation.
 * Splits text into individually staggered ::before / ::after character pairs.
 */
export function RollText({ text, id }) {
  const chars = Array.from(text);
  return (
    <span className="roll" id={id} aria-label={text}>
      <span className="roll__chars" aria-hidden="true">
        {chars.map((ch, idx) => (
          <span
            key={`${idx}-${ch}`}
            className="roll__char"
            style={{ '--i': idx }}
            data-char={ch === ' ' ? '\u00A0' : ch}
          />
        ))}
      </span>
    </span>
  );
}
