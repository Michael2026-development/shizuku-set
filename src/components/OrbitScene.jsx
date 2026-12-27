import React from 'react';

export function OrbitScene() {
  return (
    <section className="scene film-orbit" data-scene="orbit" aria-label="Five-piece exploded breakdown">
      <div className="film-orbit__left">
        <span className="film-orbit__tag">ANATOMY · FIVE PIECES, ONE FORM</span>
        <span className="film-orbit__active" id="orbit-active-part">
          01 / 05 · SAJI <span lang="ja">匙</span>
        </span>
      </div>
      <p className="film-orbit__right" id="orbit-active-sub">
        Walnut &amp; brass scoop · 15 g
      </p>
    </section>
  );
}
