import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { TRACK_STEPS } from './data/scenes.js';
import { ShizukuScene } from './three/ShizukuScene.js';
import { initScrollChoreography } from './motion/scrollChoreography.js';
import { fitFullWidthWordmarks } from './motion/wordmarks.js';
import { Preloader } from './components/Preloader.jsx';
import { ChromeHeader } from './components/ChromeHeader.jsx';
import { MobileMenuDialog } from './components/MobileMenuDialog.jsx';
import { FilmStage } from './components/FilmStage.jsx';
import { OrderSection } from './components/OrderSection.jsx';
import { GalleryAndFooter } from './components/GalleryAndFooter.jsx';
import { ReservationDialog } from './components/ReservationDialog.jsx';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const [loaderCount, setLoaderCount] = useState(0);
  const [selectedGlaze, setSelectedGlaze] = useState('shiro');
  const [cart, setCart] = useState({ shiro: 1, koge: 0, kuro: 0 });

  const mainCanvasRef = useRef(null);
  const orderCanvasRef = useRef(null);
  const reservationRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const mainSceneRef = useRef(null);
  const orderSceneRef = useRef(null);
  const scrollCtrlRef = useRef(null);
  const userPickedGlazeRef = useRef(false);
  const selectedGlazeRef = useRef('shiro');

  const handleSelectGlaze = useCallback((key, fromUser = false) => {
    if (fromUser) userPickedGlazeRef.current = true;
    selectedGlazeRef.current = key;
    setSelectedGlaze(key);
    mainSceneRef.current?.setGlaze(key);
    orderSceneRef.current?.setGlaze(key);
  }, []);

  const handleNavigate = useCallback((target) => {
    scrollCtrlRef.current?.scrollToTarget(target);
  }, []);

  const handleOpenReservation = useCallback(() => {
    if (mobileMenuRef.current?.open) mobileMenuRef.current.close();
    setCart((prev) => {
      const sum = prev.shiro + prev.koge + prev.kuro;
      if (sum === 0 || sum === 1) {
        return {
          shiro: selectedGlazeRef.current === 'shiro' ? 1 : 0,
          koge: selectedGlazeRef.current === 'koge' ? 1 : 0,
          kuro: selectedGlazeRef.current === 'kuro' ? 1 : 0,
        };
      }
      return prev;
    });
    scrollCtrlRef.current?.lenis?.stop();
    reservationRef.current?.showModal();
  }, []);

  const handleOpenMenu = useCallback(() => {
    scrollCtrlRef.current?.lenis?.stop();
    mobileMenuRef.current?.showModal();
  }, []);

  const handleDialogClose = useCallback(() => {
    if (reservationRef.current) reservationRef.current.returnValue = '';
    if (mobileMenuRef.current) mobileMenuRef.current.returnValue = '';
    if (!reservationRef.current?.open && !mobileMenuRef.current?.open) {
      scrollCtrlRef.current?.lenis?.start();
    }
  }, []);

  const handleCartDelta = useCallback((key, delta) => {
    setCart((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(10, (prev[key] || 0) + delta)),
    }));
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    fitFullWidthWordmarks();
    document.fonts?.ready?.then(fitFullWidthWordmarks);
    window.addEventListener('resize', fitFullWidthWordmarks, { passive: true });

    const mainScene = new ShizukuScene(mainCanvasRef.current);
    const orderScene = new ShizukuScene(orderCanvasRef.current, { isPreview: true });
    Object.assign(orderScene.state, {
      camY: 0.35,
      camZ: 6.1,
      lookY: 0.12,
      groupY: -0.06,
      groupScale: 0.94,
      lightMix: 0,
      windowStrength: 0.72,
      windowShiftX: 1.2,
    });
    mainSceneRef.current = mainScene;
    orderSceneRef.current = orderScene;

    const scrollCtrl = initScrollChoreography({
      mainScene,
      reducedMotion,
      onAutoGlaze: (key) => handleSelectGlaze(key, false),
      getUserPickedGlaze: () => userPickedGlazeRef.current,
      getSelectedGlaze: () => selectedGlazeRef.current,
    });
    scrollCtrlRef.current = scrollCtrl;

    // Progressive fallback for dialog[closedby="any"] in browsers lacking native support
    const cleanups = [];
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      [reservationRef.current, mobileMenuRef.current].filter(Boolean).forEach((dialog) => {
        let pressedOutside = false;
        const onDown = (e) => { pressedOutside = isOutside(e, dialog); };
        const onUp = (e) => { if (pressedOutside && isOutside(e, dialog)) dialog.close(); };
        dialog.addEventListener('pointerdown', onDown);
        dialog.addEventListener('pointerup', onUp);
        cleanups.push(() => {
          dialog.removeEventListener('pointerdown', onDown);
          dialog.removeEventListener('pointerup', onUp);
        });
      });
    }

    // Preloader counter -> reveal
    const loaderEl = document.getElementById('app-loader');
    const prog = { val: 0 };
    let tl = null;
    if (reducedMotion) {
      setLoaderCount(100);
      setLoaderDone(true);
      document.body.classList.remove('is-loading');
      scrollCtrl.refresh();
    } else {
      tl = gsap.timeline({
        onComplete: () => {
          setLoaderDone(true);
          document.body.classList.remove('is-loading');
          scrollCtrl.refresh();
        },
      });
      tl.to(prog, {
        val: 100,
        duration: 1.05,
        ease: 'power2.inOut',
        onUpdate: () => setLoaderCount(Math.round(prog.val)),
      }).to(loaderEl, {
        opacity: 0,
        duration: 0.55,
        ease: 'expo.inOut',
      });
    }

    return () => {
      window.removeEventListener('resize', fitFullWidthWordmarks);
      cleanups.forEach((fn) => fn());
      tl?.kill();
      scrollCtrl.destroy();
      mainScene.destroy();
      orderScene.destroy();
    };
  }, [handleSelectGlaze]);

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">Skip to content</a>

      <Preloader done={loaderDone} count={loaderCount} />

      <ChromeHeader
        shut={!loaderDone}
        onNavigate={handleNavigate}
        onOpenReservation={handleOpenReservation}
        onOpenMenu={handleOpenMenu}
      />

      <MobileMenuDialog
        dialogRef={mobileMenuRef}
        onClose={handleDialogClose}
        onNavigate={handleNavigate}
        onOpenReservation={handleOpenReservation}
      />

      <FilmStage
        canvasRef={mainCanvasRef}
        selectedGlaze={selectedGlaze}
        onSelectGlaze={handleSelectGlaze}
      />

      <main id="main-content">
        <div className="film-room" id="film-room" aria-hidden="true">
          {TRACK_STEPS.map((step) => (
            <div
              key={step.track}
              id={step.id || undefined}
              className={`track-step${step.size ? ` ${step.size}` : ''}`}
              data-track={step.track}
            />
          ))}
        </div>

        <OrderSection
          orderCanvasRef={orderCanvasRef}
          selectedGlaze={selectedGlaze}
          onSelectGlaze={handleSelectGlaze}
          onOpenReservation={handleOpenReservation}
        />

        <GalleryAndFooter onNavigate={handleNavigate} />
      </main>

      <ReservationDialog
        dialogRef={reservationRef}
        cart={cart}
        onDelta={handleCartDelta}
        onClose={handleDialogClose}
      />
    </>
  );
}
