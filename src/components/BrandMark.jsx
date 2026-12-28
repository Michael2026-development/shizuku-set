import React from 'react';

/**
 * Unified SHIZUKU (雫器) two-tile Japanese hanko/seal brand mark.
 * Matches the loading screen emblem across header, mobile menu, and page chrome.
 */
export function BrandMark({ className = '' }) {
  return (
    <span className={`brand-mark${className ? ` ${className}` : ''}`} aria-hidden="true">
      <span className="brand-mark__cell">
        <svg className="brand-mark__tile" viewBox="0 0 300 276">
          <path d="M0 0H300V254A22 22 0 0 1 278 276H22A22 22 0 0 1 0 254Z" />
        </svg>
        <span className="brand-mark__glyph" lang="ja">雫</span>
      </span>
      <span className="brand-mark__cell">
        <svg className="brand-mark__tile" viewBox="0 0 300 276">
          <path d="M0 22A22 22 0 0 1 22 0H278A22 22 0 0 1 300 22V276H0Z" />
        </svg>
        <span className="brand-mark__glyph" lang="ja">器</span>
      </span>
    </span>
  );
}
