import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { Move, RotateCcw } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { clampValue, normalizeAngle } from '../utils/portfolioLogic';

const HeroPrismWebGL = lazy(() => import('./HeroPrismWebGL'));

export interface HeroStage3DProps {
  rendererMode?: 'webgl' | 'css-glass';
  className?: string;
}

const DEFAULT_ROTATION = { x: -12, y: 24 };

export function HeroStage3D({ rendererMode = 'webgl', className = '' }: HeroStage3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const [rotation, setRotation] = useState(DEFAULT_ROTATION);
  const [isDragging, setIsDragging] = useState(false);
  const [mode, setMode] = useState<'webgl' | 'css-glass'>(rendererMode);
  const [webglFailed, setWebglFailed] = useState(false);
  const useWebGL = mode === 'webgl' && !webglFailed;

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    pointerType: string;
    pointerId: number;
    startX: number;
    startY: number;
    baseRotX: number;
    baseRotY: number;
  }>({
    active: false,
    captured: false,
    pointerType: 'mouse',
    pointerId: -1,
    startX: 0,
    startY: 0,
    baseRotX: DEFAULT_ROTATION.x,
    baseRotY: DEFAULT_ROTATION.y,
  });

  const targetRef = useRef(DEFAULT_ROTATION);
  const currentRef = useRef(DEFAULT_ROTATION);
  const rafRef = useRef<number | null>(null);

  const applyTransform = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.transform = `rotateX(${currentRef.current.x.toFixed(2)}deg) rotateY(${currentRef.current.y.toFixed(2)}deg)`;
  }, []);

  useEffect(() => {
    if (!useWebGL) applyTransform();
  }, [applyTransform, useWebGL]);

  // Smooth inertial damping while interacting; idle when settled
  const startAnimation = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const easing = prefersReducedMotion ? 1 : 0.16;
      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;

      currentRef.current = {
        x: currentRef.current.x + dx * easing,
        y: currentRef.current.y + dy * easing,
      };
      applyTransform();

      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = { ...targetRef.current };
        applyTransform();
        rafRef.current = null;
        setRotation({
          x: Math.round(currentRef.current.x),
          y: Math.round(normalizeAngle(currentRef.current.y)),
        });
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyTransform, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const isTouch = event.pointerType === 'touch';
    dragRef.current = {
      active: true,
      captured: !isTouch,
      pointerType: event.pointerType,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseRotX: targetRef.current.x,
      baseRotY: targetRef.current.y,
    };

    // Mouse captures immediately; touch waits for clear horizontal intent so vertical scroll works naturally
    if (!isTouch) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;

    if (!dragRef.current.captured && dragRef.current.pointerType === 'touch') {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);
      if (absY > 8 && absY > absX) {
        // Yield to vertical page scroll
        dragRef.current.active = false;
        return;
      }
      if (absX < 8 || absX <= absY) {
        return;
      }
      dragRef.current.captured = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }

    const sensitivity = 0.45;
    targetRef.current = {
      x: clampValue(dragRef.current.baseRotX - deltaY * sensitivity, -68, 68),
      y: dragRef.current.baseRotY + deltaX * sensitivity,
    };
    if (useWebGL) {
      setRotation({
        x: Math.round(targetRef.current.x),
        y: Math.round(normalizeAngle(targetRef.current.y)),
      });
    } else {
      startAnimation();
    }
  };

  const endDrag = () => {
    if (!dragRef.current.active) return;
    const wasCaptured = dragRef.current.captured;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    if (wasCaptured) {
      setIsDragging(false);
      setRotation({
        x: Math.round(targetRef.current.x),
        y: Math.round(normalizeAngle(targetRef.current.y)),
      });
    }
  };

  const handleReset = () => {
    targetRef.current = { ...DEFAULT_ROTATION };
    currentRef.current = useWebGL ? { ...DEFAULT_ROTATION } : currentRef.current;
    if (useWebGL) {
      setRotation({ ...DEFAULT_ROTATION });
    } else {
      startAnimation();
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    // Never intercept typing inside form controls or browser shortcuts like Ctrl+R / Cmd+R
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }

    const step = 12;
    let handled = true;
    switch (event.key) {
      case 'ArrowLeft':
        targetRef.current = { ...targetRef.current, y: targetRef.current.y - step };
        break;
      case 'ArrowRight':
        targetRef.current = { ...targetRef.current, y: targetRef.current.y + step };
        break;
      case 'ArrowUp':
        targetRef.current = {
          ...targetRef.current,
          x: clampValue(targetRef.current.x + step, -68, 68),
        };
        break;
      case 'ArrowDown':
        targetRef.current = {
          ...targetRef.current,
          x: clampValue(targetRef.current.x - step, -68, 68),
        };
        break;
      case 'Home':
      case 'r':
      case 'R':
        targetRef.current = { ...DEFAULT_ROTATION };
        break;
      default:
        handled = false;
    }

    if (handled) {
      event.preventDefault();
      if (useWebGL) {
        currentRef.current = { ...targetRef.current };
        setRotation({
          x: Math.round(targetRef.current.x),
          y: Math.round(normalizeAngle(targetRef.current.y)),
        });
      } else {
        startAnimation();
      }
    }
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0E1320] p-4 sm:p-5 ${className}`}
      data-testid="hero-stage-3d"
      data-rotation-x={rotation.x}
      data-rotation-y={rotation.y}
    >
      {/* Subtle optical backdrop grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.12), transparent 62%), radial-gradient(circle at 75% 75%, rgba(99, 102, 241, 0.10), transparent 55%)',
        }}
      />

      {/* Interactive 3D viewport — touch-pan-y allows natural vertical page scrolling on phones */}
      <div
        role="application"
        tabIndex={0}
        aria-label="Interactive 3D optical prism stage. Drag or use arrow keys to rotate. Press R to reset."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={handleReset}
        onKeyDown={handleKeyDown}
        className={`stage-perspective relative flex min-h-[300px] sm:min-h-[360px] flex-1 touch-pan-y select-none items-center justify-center overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {useWebGL ? (
          <div className="h-[300px] w-full sm:h-[360px]">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-[#8294AC]">
                  Initializing prism…
                </div>
              }
            >
              <HeroPrismWebGL
                targetRotation={rotation}
                reducedMotion={prefersReducedMotion}
                onUnavailable={() => setWebglFailed(true)}
              />
            </Suspense>
          </div>
        ) : (
          <div
            ref={stageRef}
            className="stage-preserve-3d relative h-48 w-48 sm:h-56 sm:w-56 will-change-transform"
          >
            {/* Back calibration plane */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl border border-[#1E293B] bg-[#07090F]/70"
              style={{ transform: 'translateZ(-64px)' }}
            >
              <svg
                viewBox="0 0 200 200"
                className="h-full w-full opacity-55"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="100" cy="100" r="76" stroke="#1E293B" strokeWidth="1" />
                <circle cx="100" cy="100" r="52" stroke="#38BDF8" strokeOpacity="0.35" strokeDasharray="4 4" />
                <line x1="16" y1="100" x2="184" y2="100" stroke="#1E293B" strokeWidth="1" />
                <line x1="100" y1="16" x2="100" y2="184" stroke="#1E293B" strokeWidth="1" />
              </svg>
            </div>

            {/* Mid-back indigo glass aperture */}
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-xl border border-[#6366F1]/40 bg-[#6366F1]/[0.06] backdrop-blur-[2px]"
              style={{ transform: 'translateZ(-28px) rotateZ(45deg)' }}
            />

            {/* Primary core glass plane */}
            <div
              aria-hidden="true"
              className="absolute inset-6 flex items-center justify-center rounded-xl border border-[#38BDF8]/50 bg-gradient-to-br from-[#38BDF8]/[0.11] via-[#0E1320]/45 to-[#6366F1]/[0.11] backdrop-blur-sm"
              style={{ transform: 'translateZ(0px)' }}
            >
              <svg
                viewBox="0 0 160 160"
                className="h-full w-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <polygon
                  points="80,20 134,116 26,116"
                  stroke="#38BDF8"
                  strokeOpacity="0.7"
                  strokeWidth="1.25"
                  fill="rgba(56,189,248,0.06)"
                />
                <line x1="12" y1="74" x2="62" y2="74" stroke="#38BDF8" strokeWidth="1.5" strokeOpacity="0.8" />
                <line x1="62" y1="74" x2="99" y2="66" stroke="#F1F5F9" strokeWidth="1.25" strokeOpacity="0.75" />
                <line x1="99" y1="66" x2="148" y2="48" stroke="#38BDF8" strokeWidth="1.25" strokeOpacity="0.8" />
                <line x1="99" y1="66" x2="148" y2="76" stroke="#6366F1" strokeWidth="1.25" strokeOpacity="0.85" />
                <line x1="99" y1="66" x2="148" y2="104" stroke="#F59E0B" strokeWidth="1.25" strokeOpacity="0.85" />
              </svg>
            </div>

            {/* Forward focusing lens ring */}
            <div
              aria-hidden="true"
              className="absolute inset-9 rounded-full border border-[#F1F5F9]/25 bg-[#F1F5F9]/[0.02]"
              style={{ transform: 'translateZ(34px)' }}
            />

            {/* Outer optical reticle plane */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl border border-[#38BDF8]/25"
              style={{ transform: 'translateZ(64px)' }}
            >
              <span className="absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#38BDF8]/80" />
              <span className="absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#38BDF8]/80" />
              <span className="absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#38BDF8]/80" />
              <span className="absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#F59E0B]/85" />
            </div>

            {/* Subtle orthogonal cross-plane */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#38BDF8]/35 to-transparent"
              style={{ transform: 'rotateY(90deg)' }}
            />
            <div
              aria-hidden="true"
              className="absolute top-1/2 left-4 right-4 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#6366F1]/35 to-transparent"
              style={{ transform: 'rotateX(90deg)' }}
            />
          </div>
        )}
      </div>

      {/* Bottom control bar */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B]/80 pt-3">
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <Move className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
          <span>{prefersReducedMotion ? 'Arrow keys or drag' : 'Drag to rotate'}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] tabular-nums text-[#8294AC] sm:inline">
            {rotation.x}° / {rotation.y}°
          </span>
          {!webglFailed && (
            <button
              type="button"
              onClick={() => setMode((prev) => (prev === 'webgl' ? 'css-glass' : 'webgl'))}
              aria-label={`Switch hero prism renderer (currently ${useWebGL ? 'WebGL 3D' : 'CSS 3D'})`}
              className="inline-flex h-7 items-center rounded-md border border-[#1E293B] bg-[#07090F] px-2 font-mono text-[11px] font-medium text-[#8294AC] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] cursor-pointer"
            >
              {useWebGL ? '3D' : 'CSS'}
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset 3D stage angle"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#1E293B] bg-[#07090F] px-2.5 text-[11px] font-medium text-[#94A3B8] transition-colors hover:border-[#38BDF8]/50 hover:text-[#F1F5F9] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
