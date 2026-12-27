import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SCENE_DEFS, SCENE_WINDOW_SHIFT } from '../data/scenes.js';
import { ORBIT_PARTS } from '../data/glazes.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Orchestrates Lenis smooth scrolling + GSAP ScrollTrigger across all 17 scenes,
 * driving the Three.js stage, Chawan-style per-character reveals, thermal & pore
 * counters, ritual checklist/dial, glaze marquee, and gallery parallax.
 */
export function initScrollChoreography({
  mainScene,
  reducedMotion,
  onSceneChange,
  onAutoGlaze,
  getUserPickedGlaze,
  getSelectedGlaze,
}) {
  let lenis = null;
  const tickerFn = (time) => {
    if (lenis) lenis.raf(time * 1000);
  };

  if (!reducedMotion) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);
    window.__shizukuScrollTo = (y) => {
      lenis.scrollTo(y, { immediate: true });
      ScrollTrigger.update();
    };
  } else {
    window.__shizukuScrollTo = (y) => window.scrollTo(0, y);
  }

  const filmStage = document.getElementById('film-stage');
  const chrome = document.getElementById('chrome');
  const filmDial = document.getElementById('film-dial');
  const dialPointer = document.getElementById('dial-pointer');
  const filmSteps = document.getElementById('film-steps');
  const statementInk = document.getElementById('statement-ink');
  const thermalReading = document.getElementById('thermal-reading');
  const thermalMarker = document.getElementById('thermal-marker');
  const wireCounter = document.getElementById('wire-counter');
  const glazesMarquee = document.getElementById('glazes-marquee');
  const part1ListSection = document.querySelector('[data-scene="part1-list"]');
  const orbitActivePart = document.getElementById('orbit-active-part');
  const orbitActiveSub = document.getElementById('orbit-active-sub');

  const sceneEls = new Map();
  document.querySelectorAll('.scene[data-scene]').forEach((el) => {
    sceneEls.set(el.dataset.scene, el);
  });

  let activeSceneKey = null;

  function enterScene(def) {
    if (activeSceneKey === def.key) return;
    activeSceneKey = def.key;
    onSceneChange?.(def);

    sceneEls.forEach((el, k) => {
      const isTarget = k === def.key;
      el.classList.toggle('is-active', isTarget);
      if (isTarget) {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: reducedMotion ? 0 : 18 },
          { autoAlpha: 1, y: 0, duration: reducedMotion ? 0.15 : 0.65, ease: 'power3.out' }
        );
        if (k === 'part1-list') {
          const rules = el.querySelectorAll('[data-reveal="rule"]');
          const rows = el.querySelectorAll('.parts-list__row');
          gsap.fromTo(rules, { scaleX: 0 }, { scaleX: 1, duration: reducedMotion ? 0.1 : 1.1, stagger: 0.09, ease: 'expo.out' });
          gsap.fromTo(rows, { opacity: 0, y: reducedMotion ? 0 : 14 }, { opacity: 1, y: 0, duration: reducedMotion ? 0.1 : 0.85, stagger: 0.09, ease: 'power2.out' });
        }
      } else {
        gsap.killTweensOf(el);
        gsap.to(el, { autoAlpha: 0, duration: 0.35, ease: 'power2.out' });
      }
    });

    filmStage?.classList.toggle('is-light-bg', Boolean(def.light));
    chrome?.classList.toggle('is-light-mode', Boolean(def.light));
    chrome?.classList.toggle('is-panel-open', Boolean(def.panelOpen));
    chrome?.style.setProperty('--nav-shift', def.panelOpen ? '-140px' : '0px');

    document.querySelectorAll('.chrome__link').forEach((link) => {
      link.classList.toggle('is-current', link.dataset.navKey === def.nav);
    });

    const inRitual = typeof def.ritualStep === 'number';
    filmDial?.classList.toggle('is-visible', inRitual);
    filmSteps?.classList.toggle('is-visible', inRitual);
    if (inRitual) {
      const step = def.ritualStep;
      if (dialPointer) dialPointer.style.top = `${(step / 3) * 100}%`;
      document.querySelectorAll('.film-dial__mark').forEach((m, i) => {
        m.classList.toggle('is-current', i === step);
      });
      document.querySelectorAll('.film-steps__row').forEach((row, i) => {
        row.classList.toggle('is-current', i === step);
        row.classList.toggle('is-done', i < step);
      });
    }

    Object.assign(mainScene.state, {
      lightMix: def.light ? 1 : 0,
      windowStrength: def.key === 'part3-wire' ? 0.45 : def.light ? 0.82 : 0.85,
      windowShiftX: SCENE_WINDOW_SHIFT[def.key] ?? 1.1,
      heroTitleAlpha: def.key === 'hero' ? 1 : 0,
      ringOpacity: 0,
      ringLap: 0,
      ...def.pose,
    });
  }

  const triggers = [];
  const trackSteps = document.querySelectorAll('.track-step');
  trackSteps.forEach((stepEl, idx) => {
    const def = SCENE_DEFS[idx];
    if (!def) return;

    triggers.push(
      ScrollTrigger.create({
        trigger: stepEl,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => enterScene(def),
        onEnterBack: () => enterScene(def),
        onUpdate: (self) => {
          if (self.isActive && activeSceneKey !== def.key) enterScene(def);
          if (!self.isActive) return;
          const p = self.progress;

          mainScene.state.groupRotY = def.pose.groupRotY + p * (def.key === 'orbit' ? 0.65 : 0.45);

          if (def.key === 'orbit') {
            let lap = 1.0;
            if (p < 0.18) lap = gsap.utils.clamp(0.15, 1.0, p / 0.18);
            else if (p > 0.86) lap = 1.0 + ((p - 0.86) / 0.14) * 0.9;
            mainScene.state.ringLap = lap;
            mainScene.state.ringOpacity = p < 0.04 ? p / 0.04 : p > 0.94 ? (1 - p) / 0.06 : 1.0;
            mainScene.state.ringRotY = -0.35 + p * Math.PI * 2.05;

            const partIdx = Math.min(ORBIT_PARTS.length - 1, Math.floor(p * ORBIT_PARTS.length));
            const part = ORBIT_PARTS[partIdx];
            if (orbitActivePart && part) {
              orbitActivePart.innerHTML = `0${partIdx + 1} / 05 · ${part.name} <span lang="ja">${part.jp}</span>`;
            }
            if (orbitActiveSub && part) orbitActiveSub.textContent = part.sub;
          }

          if (def.key === 'part1-statement' && statementInk) {
            statementInk.style.setProperty('--ink-progress', p.toFixed(3));
          }

          if (def.key === 'part1-list' && part1ListSection) {
            const panelP = gsap.utils.clamp(0, 1, p * 2.8);
            part1ListSection.style.setProperty('--panel', panelP.toFixed(3));
          }

          if (def.key === 'part2-thermal') {
            const heat = gsap.utils.clamp(0, 1, p * 1.25);
            mainScene.state.thermal = heat;
            if (thermalReading) thermalReading.textContent = `${Math.round(20 + 72 * heat)}°`;
            if (thermalMarker) thermalMarker.style.left = `${(heat * 100).toFixed(1)}%`;
          }

          if (def.key === 'part3-wire') {
            const wp = gsap.utils.clamp(0, 1, p * 1.25);
            mainScene.state.wireframe = 0.25 + wp * 0.75;
            if (wireCounter) wireCounter.textContent = Math.round(wp * 2400).toLocaleString('en-US');
          }

          if (def.key === 'glazes') {
            if (glazesMarquee && !reducedMotion) gsap.set(glazesMarquee, { xPercent: -34 * p });
            if (!getUserPickedGlaze()) {
              const autoKey = p < 0.34 ? 'shiro' : p < 0.68 ? 'koge' : 'kuro';
              if (autoKey !== getSelectedGlaze()) onAutoGlaze(autoKey);
            }
          }
        },
      })
    );
  });

  triggers.push(
    ScrollTrigger.create({
      trigger: '#order-wipe',
      start: 'top 92%',
      end: 'top 15%',
      scrub: true,
      onUpdate: (self) => {
        if (filmStage) filmStage.style.opacity = String(1 - self.progress);
        if (self.progress > 0.35) {
          chrome?.classList.remove('is-light-mode');
          chrome?.style.setProperty('--nav-shift', '0px');
          document.querySelectorAll('.chrome__link').forEach((l) => {
            l.classList.toggle('is-current', l.dataset.navKey === 'order');
          });
        }
      },
    })
  );

  if (!reducedMotion) {
    document.querySelectorAll('.gallery-card__frame img').forEach((img) => {
      const tween = gsap.fromTo(
        img,
        { scale: 1.09, yPercent: -4 },
        {
          scale: 1.02,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.gallery-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    });
  }

  enterScene(SCENE_DEFS[0]);

  function scrollToTarget(id) {
    if (id === 'top') {
      if (lenis) lenis.scrollTo(0, { duration: 1.4 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.35 });
    else target.scrollIntoView({ behavior: 'smooth' });
  }

  return {
    lenis,
    scrollToTarget,
    refresh: () => ScrollTrigger.refresh(),
    destroy: () => {
      triggers.forEach((t) => t.kill());
      if (lenis) {
        gsap.ticker.remove(tickerFn);
        lenis.destroy();
      }
    },
  };
}
