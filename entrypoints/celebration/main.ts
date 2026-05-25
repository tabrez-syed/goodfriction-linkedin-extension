import { pickVariant, buildScene } from '~/lib/celebration/variants';
import { createBrickGrid, animateDestruction } from '~/lib/celebration/destruction';
import './style.css';

const params = new URLSearchParams(window.location.search);
const minutes = parseInt(params.get('minutes') ?? '0', 10);
const pageCount = parseInt(params.get('page') ?? '1', 10);
const elapsedMs = minutes * 60_000;

const variant = pickVariant(pageCount);

const scene = buildScene(variant, { elapsedMs, pageCount });
document.body.appendChild(scene);

// Brick grid starts on top — "the wall"
const bricks = createBrickGrid();
document.body.appendChild(bricks);

// Let the DOM paint, then animate
requestAnimationFrame(() => {
  requestAnimationFrame(async () => {
    scene.style.opacity = '1';
    await animateDestruction(bricks);
    bricks.remove();
  });
});
