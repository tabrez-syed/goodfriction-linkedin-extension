import { pickVariant, buildScene, type CelebrationOptions } from '~/lib/celebration/variants';
import { createBrickGrid, animateDestruction } from '~/lib/celebration/destruction';

export type { CelebrationOptions };

export async function celebrate(options: CelebrationOptions): Promise<void> {
  const variant = pickVariant(options.pageCount);

  const scene = buildScene(variant, options);
  document.body.appendChild(scene);

  const bricks = createBrickGrid();
  document.body.appendChild(bricks);

  // Small delay to ensure the DOM has painted before starting
  await new Promise((r) => requestAnimationFrame(r));

  // Reveal scene behind the bricks
  scene.style.opacity = '1';

  // Bricks fall
  await animateDestruction(bricks);

  // Clean up the brick grid
  bricks.remove();
}
