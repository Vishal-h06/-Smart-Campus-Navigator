import React, { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, summary, .campus-marker-wrap, [data-cursor="interactive"]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

/**
 * Smooth, GPU-accelerated ambient cursor effect (aura + trailing ring + dot + click pulse).
 * Active only on fine-pointer devices and respects prefers-reduced-motion.
 */
export const CursorEffect: React.FC = () => {
  const auraRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const aura = auraRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!aura || !ring || !dot) return;

    let targetX = -200;
    let targetY = -200;
    let ringX = -200;
    let ringY = -200;
    let auraX = -200;
    let auraY = -200;

    let visible = false;
    let isHovering = false;
    let isPressed = false;
    let isTextInput = false;
    let rafId: number | null = null;

    const setVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? '1' : '0';
      aura.style.opacity = opacity;
      ring.style.opacity = show ? (isTextInput ? '0.2' : '1') : '0';
      dot.style.opacity = show ? (isTextInput ? '0' : '1') : '0';
    };

    const syncStateClasses = () => {
      ring.classList.toggle('is-hovering', isHovering && !isTextInput);
      ring.classList.toggle('is-pressed', isPressed);
      dot.classList.toggle('is-hovering', isHovering && !isTextInput);
      dot.classList.toggle('is-pressed', isPressed);
      aura.classList.toggle('is-hovering', isHovering && !isTextInput);

      if (visible) {
        ring.style.opacity = isTextInput ? '0.2' : '1';
        dot.style.opacity = isTextInput ? '0' : '1';
      }
    };

    const renderFrame = () => {
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      auraX += (targetX - auraX) * 0.1;
      auraY += (targetY - auraY) * 0.1;

      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0)`;

      const distRing = Math.hypot(targetX - ringX, targetY - ringY);
      const distAura = Math.hypot(targetX - auraX, targetY - auraY);

      if (distRing > 0.25 || distAura > 0.35) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const updateTargetState = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        isHovering = false;
        isTextInput = false;
        syncStateClasses();
        return;
      }
      isTextInput = Boolean(el.closest(TEXT_INPUT_SELECTOR));
      isHovering = !isTextInput && Boolean(el.closest(INTERACTIVE_SELECTOR));
      syncStateClasses();
    };

    const spawnClickBurst = (x: number, y: number) => {
      const burst = document.createElement('span');
      burst.className = 'amc-cursor-burst';
      burst.style.left = `${x}px`;
      burst.style.top = `${y}px`;
      document.body.appendChild(burst);
      window.setTimeout(() => {
        burst.remove();
      }, 520);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      const firstReveal = !visible;
      targetX = e.clientX;
      targetY = e.clientY;

      if (firstReveal) {
        ringX = targetX;
        ringY = targetY;
        auraX = targetX;
        auraY = targetY;
        setVisibility(true);
      }

      updateTargetState(e.target);
      scheduleFrame();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isPressed = true;
      syncStateClasses();
      spawnClickBurst(e.clientX, e.clientY);
    };

    const handlePointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      syncStateClasses();
    };

    const handlePointerLeave = () => {
      isPressed = false;
      isHovering = false;
      syncStateClasses();
      setVisibility(false);
    };

    const handlePreferenceChange = () => {
      if (reducedMotion.matches || !finePointer.matches) {
        setVisibility(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    finePointer.addEventListener('change', handlePreferenceChange);
    reducedMotion.addEventListener('change', handlePreferenceChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.documentElement.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      finePointer.removeEventListener('change', handlePreferenceChange);
      reducedMotion.removeEventListener('change', handlePreferenceChange);
    };
  }, []);

  return (
    <div className="amc-cursor-layer" aria-hidden="true">
      <div ref={auraRef} className="amc-cursor-aura" />
      <div ref={ringRef} className="amc-cursor-ring" />
      <div ref={dotRef} className="amc-cursor-dot" />
    </div>
  );
};
