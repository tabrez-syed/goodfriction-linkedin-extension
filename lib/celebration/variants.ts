import { formatHumanTime } from '~/lib/pause-gate-copy';

export const VARIANT_KEYS = [
  'golden-hour',
  'confetti',
  'deep-breath',
  'counter-reset',
  'the-clearing',
] as const;

export type VariantKey = (typeof VARIANT_KEYS)[number];

export type CelebrationOptions = {
  elapsedMs: number;
  pageCount: number;
};

export function pickVariant(pageCount: number): VariantKey {
  if (pageCount === 1) return 'golden-hour';
  const index = ((pageCount * 7 + 3) % (VARIANT_KEYS.length - 1)) + 1;
  return VARIANT_KEYS[index];
}

export function buildScene(key: VariantKey, options: CelebrationOptions): HTMLElement {
  const el = document.createElement('div');
  el.setAttribute('data-gf-celebration', key);
  el.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 2147483646;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'Source Serif 4', Georgia, serif;
    overflow: hidden;
    opacity: 0;
    transition: opacity 0.6s ease;
  `;

  const builders: Record<VariantKey, () => void> = {
    'golden-hour': () => buildGoldenHour(el, options),
    'confetti': () => buildConfetti(el, options),
    'deep-breath': () => buildDeepBreath(el, options),
    'counter-reset': () => buildCounterReset(el, options),
    'the-clearing': () => buildTheClearing(el, options),
  };

  builders[key]();
  return el;
}

const PHRASES = [
  'You chose to leave.',
  "That's the whole point.",
  'Freedom tastes like this.',
  'The feed can wait.',
  'You remembered you have a choice.',
];

function pickPhrase(pageCount: number): string {
  return PHRASES[(pageCount * 3 + 1) % PHRASES.length];
}

function addSessionLine(parent: HTMLElement, options: CelebrationOptions): void {
  const line = document.createElement('div');
  const time = formatHumanTime(options.elapsedMs);
  line.textContent = `${time} · page ${options.pageCount}`;
  line.style.cssText = `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 0.85rem;
    opacity: 0.6;
    margin-top: 16px;
    letter-spacing: 0.02em;
  `;
  parent.appendChild(line);
}

function buildGoldenHour(el: HTMLElement, options: CelebrationOptions): void {
  el.style.background = 'linear-gradient(135deg, #F7E8C4 0%, #E8A87C 50%, #D4845E 100%)';
  el.style.color = '#3D2B1F';

  // Sun rays
  const rays = document.createElement('div');
  rays.style.cssText = `
    position: absolute;
    inset: -50%;
    background: conic-gradient(
      from 0deg,
      rgba(255,255,255,0.12) 0deg, transparent 15deg,
      transparent 30deg, rgba(255,255,255,0.08) 45deg,
      transparent 60deg, transparent 75deg,
      rgba(255,255,255,0.12) 90deg, transparent 105deg,
      transparent 120deg, rgba(255,255,255,0.08) 135deg,
      transparent 150deg, transparent 165deg,
      rgba(255,255,255,0.12) 180deg, transparent 195deg,
      transparent 210deg, rgba(255,255,255,0.08) 225deg,
      transparent 240deg, transparent 255deg,
      rgba(255,255,255,0.12) 270deg, transparent 285deg,
      transparent 300deg, rgba(255,255,255,0.08) 315deg,
      transparent 330deg, transparent 345deg,
      rgba(255,255,255,0.12) 360deg
    );
    animation: gf-spin 20s linear infinite;
    pointer-events: none;
  `;
  el.appendChild(rays);

  const phrase = document.createElement('div');
  phrase.textContent = pickPhrase(options.pageCount);
  phrase.style.cssText = `
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 600;
    text-align: center;
    max-width: 500px;
    line-height: 1.25;
    position: relative;
  `;
  el.appendChild(phrase);

  addSessionLine(el, options);
  injectKeyframes(el);
}

function buildConfetti(el: HTMLElement, options: CelebrationOptions): void {
  el.style.background = '#FAFAF8';
  el.style.color = '#102025';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position: absolute; inset: 0; pointer-events: none;';
  el.appendChild(canvas);

  // Start confetti after the scene becomes visible
  const startConfetti = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#173130', '#6d8f7d', '#E8A87C', '#F7E8C4', '#365754', '#cad5cc'];
    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      w: number; h: number; rot: number; vr: number;
      color: string; life: number;
    }> = [];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 200,
        y: canvas.height + 20,
        vx: (Math.random() - 0.5) * 12,
        vy: -(Math.random() * 18 + 10),
        w: Math.random() * 10 + 4,
        h: Math.random() * 6 + 2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
      });
    }

    let frame = 0;
    const animate = () => {
      if (frame > 180) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.vy += 0.25;
        p.y += p.vy;
        p.rot += p.vr;
        p.life = Math.max(0, p.life - 0.004);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      frame++;
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  };

  // Delay confetti start until bricks are mostly gone
  setTimeout(startConfetti, 800);

  const phrase = document.createElement('div');
  phrase.textContent = pickPhrase(options.pageCount);
  phrase.style.cssText = `
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 600;
    text-align: center;
    max-width: 500px;
    line-height: 1.25;
    position: relative;
  `;
  el.appendChild(phrase);

  addSessionLine(el, options);
}

function buildDeepBreath(el: HTMLElement, options: CelebrationOptions): void {
  el.style.background = 'linear-gradient(180deg, #eef2ec 0%, #cad5cc 100%)';
  el.style.color = '#102025';

  const circle = document.createElement('div');
  circle.style.cssText = `
    width: clamp(200px, 40vw, 360px);
    height: clamp(200px, 40vw, 360px);
    border-radius: 50%;
    background: rgba(109, 143, 125, 0.15);
    border: 1px solid rgba(109, 143, 125, 0.3);
    position: absolute;
    animation: gf-breathe 4.5s ease-in-out infinite;
  `;
  el.appendChild(circle);

  const phrase = document.createElement('div');
  phrase.textContent = pickPhrase(options.pageCount);
  phrase.style.cssText = `
    font-size: clamp(1.6rem, 4vw, 2.8rem);
    font-weight: 600;
    text-align: center;
    max-width: 400px;
    line-height: 1.3;
    position: relative;
  `;
  el.appendChild(phrase);

  addSessionLine(el, options);
  injectKeyframes(el);
}

function buildCounterReset(el: HTMLElement, options: CelebrationOptions): void {
  el.style.background = '#102025';
  el.style.color = '#f0f7ef';

  const counter = document.createElement('div');
  counter.setAttribute('data-gf-counter', 'true');
  counter.style.cssText = `
    font-family: 'SF Mono', Menlo, Consolas, monospace;
    font-size: clamp(3rem, 8vw, 5rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    position: relative;
  `;

  const totalMinutes = Math.floor(options.elapsedMs / 60_000);
  const label = totalMinutes === 1 ? 'minute' : 'minutes';
  counter.textContent = `0 ${label}`;

  // Animate count up
  let current = 0;
  const target = Math.max(totalMinutes, 1);
  const step = Math.max(1, Math.floor(target / 30));
  const tick = () => {
    current = Math.min(current + step, target);
    counter.textContent = `${current} ${label}`;
    if (current < target) setTimeout(tick, 50);
  };
  setTimeout(tick, 600);

  el.appendChild(counter);

  const sub = document.createElement('div');
  sub.textContent = `from page ${options.pageCount} of ∞`;
  sub.style.cssText = `
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 1.1rem;
    font-style: italic;
    opacity: 0.5;
    margin-top: 12px;
    position: relative;
  `;
  el.appendChild(sub);
}

function buildTheClearing(el: HTMLElement, options: CelebrationOptions): void {
  el.style.background = 'linear-gradient(180deg, #dce6d8 0%, #eef2ec 40%, #f5f0e8 100%)';
  el.style.color = '#102025';

  // Floating particles (CSS-only)
  for (let i = 0; i < 15; i++) {
    const mote = document.createElement('div');
    const size = 3 + Math.random() * 5;
    const left = Math.random() * 100;
    const delay = Math.random() * 8;
    const duration = 6 + Math.random() * 6;
    mote.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(109, 143, 125, ${0.15 + Math.random() * 0.15});
      left: ${left}%;
      bottom: -10px;
      animation: gf-float ${duration}s ease-in-out ${delay}s infinite;
      pointer-events: none;
    `;
    el.appendChild(mote);
  }

  const phrase = document.createElement('div');
  phrase.textContent = pickPhrase(options.pageCount);
  phrase.style.cssText = `
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 600;
    text-align: center;
    max-width: 500px;
    line-height: 1.25;
    position: relative;
  `;
  el.appendChild(phrase);

  addSessionLine(el, options);
  injectKeyframes(el);
}

let keyframesInjected = false;

function injectKeyframes(parent: HTMLElement): void {
  if (keyframesInjected) return;
  keyframesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes gf-spin {
      to { transform: rotate(360deg); }
    }
    @keyframes gf-breathe {
      0%, 100% { transform: scale(0.95); opacity: 0.7; }
      50% { transform: scale(1.05); opacity: 1; }
    }
    @keyframes gf-float {
      0% { transform: translateY(0) translateX(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(-100vh) translateX(${20 - Math.random() * 40}px); opacity: 0; }
    }
  `;
  (parent.ownerDocument.head ?? parent.ownerDocument.documentElement).appendChild(style);
}
