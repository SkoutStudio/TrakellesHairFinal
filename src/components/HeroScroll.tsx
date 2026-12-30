import React, { useEffect, useRef } from 'react';
import { Language } from '../types';
import { translations } from '../translations';
import { Calendar, ChevronDown, Play } from 'lucide-react';

interface HeroScrollProps {
  lang: Language;
  onOpenBooking: () => void;
}

// To use another clip, run scripts/hero-frames.sh and keep these counts in step with it.
const SETS = {
  desktop: { folder: '/hero/desktop', count: 72 },
  mobile: { folder: '/hero/mobile', count: 36 },
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Coarse frames first, so that scrolling works before everything has arrived.
const loadOrder = (count: number) => {
  const order: number[] = [];
  const seen = new Set<number>();
  [12, 6, 3, 1].forEach((step) => {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  });
  return order;
};

export const HeroScroll: React.FC<HeroScrollProps> = ({ lang, onOpenBooking }) => {
  const t = translations[lang];
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = window.matchMedia('(max-width: 900px)').matches ? SETS.mobile : SETS.desktop;
    const last = set.count - 1;
    const frames: (HTMLImageElement | undefined)[] = new Array(set.count);
    let stopped = false;
    let raf = 0;
    let current = reduced ? 1 : 0;

    const target = () => {
      if (reduced) return 1;
      const room = section.offsetHeight - window.innerHeight;
      return room > 0 ? clamp01(-section.getBoundingClientRect().top / room) : 0;
    };

    const nearest = (index: number) => {
      for (let d = 0; d <= last; d++) {
        if (frames[index - d]) return frames[index - d];
        if (frames[index + d]) return frames[index + d];
      }
      return undefined;
    };

    const draw = () => {
      const position = current * last;
      const base = Math.floor(position);
      const image = nearest(base);
      if (!image) return;
      if (canvas.width !== image.naturalWidth) {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(image, 0, 0);
      const next = frames[base + 1];
      if (next && frames[base]) {
        ctx.globalAlpha = position - base;
        ctx.drawImage(next, 0, 0);
      }
      section.style.setProperty('--hero', current.toFixed(4));
      section.dataset.step = current < 0.3 ? '1' : current < 0.7 ? '2' : '3';
    };

    const tick = () => {
      raf = 0;
      const goal = target();
      current += (goal - current) * 0.18;
      if (Math.abs(goal - current) < 0.0005) current = goal;
      draw();
      if (current !== goal) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf && !stopped) raf = requestAnimationFrame(tick);
    };

    const queue = reduced ? [last] : loadOrder(set.count);
    const loadNext = () => {
      const index = queue.shift();
      if (index === undefined || stopped) return;
      const image = new Image();
      image.src = `${set.folder}/${String(index).padStart(3, '0')}.webp`;
      image
        .decode()
        .then(() => {
          frames[index] = image;
          schedule();
        })
        .catch(() => undefined)
        .finally(loadNext);
    };
    for (let i = 0; i < 6; i++) loadNext();

    current = target();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <header className="hero-scroll" id="top" ref={sectionRef} data-step="1">
      <div className="hero-stage">
        <div className="hero-glow" />
        <canvas className="hero-canvas" ref={canvasRef} role="img" aria-label={t.heroVideoAlt} />
        <div className="hero-shade" />

        <div className="hero-panel hero-panel-1 hero-content">
          <div className="eyebrow">{t.heroEyebrow}</div>
          <h1>
            Trakelles <span>Hair</span>
          </h1>
          <p>{t.heroText}</p>
          <div className="actions">
            <button className="btn primary" onClick={onOpenBooking}>
              <Calendar size={18} style={{ marginRight: 8 }} />
              {t.bookBtn}
            </button>
            <a className="btn ghost" href="#gallery">
              <Play size={18} style={{ marginRight: 8 }} />
              {t.galleryBtn}
            </a>
          </div>
        </div>

        <div className="hero-panel hero-panel-2">
          <h2>{t.heroStep2Title}</h2>
          <p>{t.heroStep2Text}</p>
        </div>

        <div className="hero-panel hero-panel-3">
          <h2>{t.heroStep3Title}</h2>
          <p>{t.heroStep3Text}</p>
          <div className="actions">
            <button className="btn primary" onClick={onOpenBooking}>
              <Calendar size={18} style={{ marginRight: 8 }} />
              {t.bookBtn}
            </button>
          </div>
        </div>

        <div className="hero-hint" aria-hidden="true">
          <ChevronDown size={26} />
        </div>
      </div>
    </header>
  );
};
