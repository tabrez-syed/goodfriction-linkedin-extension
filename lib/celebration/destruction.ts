const COLS = 8;
const ROWS = 6;
const BRICK_TRANSITION = 'transform 0.8s cubic-bezier(0.55, 0, 0.68, 0.5), opacity 0.6s ease 0.1s';
const STAGGER_MS = 30;

export function createBrickGrid(): HTMLElement {
  const container = document.createElement('div');
  container.setAttribute('data-gf-bricks', 'true');
  container.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    pointer-events: none;
    overflow: hidden;
  `;

  const cellW = 100 / COLS;
  const cellH = 100 / ROWS;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const brick = document.createElement('div');
      brick.style.cssText = `
        position: absolute;
        left: ${col * cellW}%;
        top: ${row * cellH}%;
        width: ${cellW}%;
        height: ${cellH}%;
        background: #f4f2ee;
        will-change: transform, opacity;
        transition: ${BRICK_TRANSITION};
      `;
      container.appendChild(brick);
    }
  }

  return container;
}

export function animateDestruction(container: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const bricks = Array.from(container.children) as HTMLElement[];

    // Shuffle for random fall order
    for (let i = bricks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bricks[i], bricks[j]] = [bricks[j], bricks[i]];
    }

    const vh = window.innerHeight;
    let lastDelay = 0;

    bricks.forEach((brick, i) => {
      const delay = i * STAGGER_MS + Math.random() * 20;
      lastDelay = Math.max(lastDelay, delay);

      setTimeout(() => {
        const driftX = (Math.random() - 0.5) * 200;
        const rotation = (Math.random() - 0.5) * 60;
        brick.style.transform = `translateY(${vh}px) translateX(${driftX}px) rotate(${rotation}deg)`;
        brick.style.opacity = '0';
      }, delay);
    });

    // Resolve after the last brick's animation completes
    setTimeout(resolve, lastDelay + 900);
  });
}
