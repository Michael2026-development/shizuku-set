import React from 'react';

export function Preloader({ done, count }) {
  return (
    <div id="app-loader" className={`app-loader${done ? ' is-done' : ''}`} aria-hidden="true">
      <div className="app-loader__mark">
        <span className="app-loader__cell">
          <span className="app-loader__move">
            <svg className="app-loader__tile" viewBox="0 0 300 276" aria-hidden="true">
              <path d="M0 0H300V254A22 22 0 0 1 278 276H22A22 22 0 0 1 0 254Z" />
            </svg>
            <span className="app-loader__glyph" lang="ja">雫</span>
          </span>
        </span>
        <span className="app-loader__cell">
          <span className="app-loader__move">
            <svg className="app-loader__tile" viewBox="0 0 300 276" aria-hidden="true">
              <path d="M0 22A22 22 0 0 1 22 0H278A22 22 0 0 1 300 22V276H0Z" />
            </svg>
            <span className="app-loader__glyph" lang="ja">器</span>
          </span>
        </span>
      </div>
      <span className="app-loader__word is-left">LOADING...</span>
      <span className="app-loader__word is-right" id="loader-count">
        {String(count).padStart(3, '0')}%
      </span>
    </div>
  );
}
