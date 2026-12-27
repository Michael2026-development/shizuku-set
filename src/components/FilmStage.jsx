import React from 'react';
import { HeroScene } from './HeroScene.jsx';
import { OrbitScene } from './OrbitScene.jsx';
import { PartsScenes } from './PartsScenes.jsx';
import { RitualScenes } from './RitualScenes.jsx';
import { GlazesAndLaidScenes } from './GlazesAndLaidScenes.jsx';

export function FilmStage({ canvasRef, selectedGlaze, onSelectGlaze }) {
  return (
    <div className="film-stage is-first" id="film-stage">
      <div className="film-stage__bg" id="film-bg" aria-hidden="true" />

      <div className="film-hero__stage-word" id="hero-stage-word" aria-hidden="true">
        <span className="film-hero__stage-word-inner" id="hero-stage-word-inner">SHIZUKU</span>
      </div>

      <canvas id="scene-canvas" ref={canvasRef} className="film-scene__canvas" aria-hidden="true" />

      <HeroScene selectedGlaze={selectedGlaze} onSelectGlaze={onSelectGlaze} />
      <OrbitScene />
      <PartsScenes />
      <RitualScenes />
      <GlazesAndLaidScenes selectedGlaze={selectedGlaze} onSelectGlaze={onSelectGlaze} />
    </div>
  );
}
