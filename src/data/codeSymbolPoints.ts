// Pure procedural generator for the 2,454 particles of the </> developer code symbol
// Guaranteeing zero JSON caching issues and instant hot-reloading in Next.js

export interface CodeSymbolPoint {
  x: number; // Centered at 0, range [-0.28, +0.28]
  y: number; // Centered at 0, range [-0.28, +0.28]
  part: 'left_bracket' | 'slash' | 'right_bracket';
}

export function generateCodeSymbolPoints(count: number = 2454): CodeSymbolPoint[] {
  const points: CodeSymbolPoint[] = [];

  // Distribution:
  // Left bracket '<': 800 particles
  // Center slash '/': 854 particles
  // Right bracket '>': 800 particles
  const leftCount = 800;
  const slashCount = 854;
  const rightCount = count - leftCount - slashCount; // 800

  // 1. Left Bracket '<'
  // 4 parallel stroke passes for a bold, crisp, geometric laser look
  const tracksLeft = [-0.012, -0.004, 0.004, 0.012];
  for (let i = 0; i < leftCount; i++) {
    const trackOffset = tracksLeft[i % 4];
    const t = Math.floor(i / 4) / (leftCount / 4); // 0 to 1

    let x: number, y: number;
    if (t < 0.5) {
      // Upper leg: from top-right to left apex
      const segT = t / 0.5;
      x = (-0.10 + trackOffset) + ((-0.26 + trackOffset) - (-0.10 + trackOffset)) * segT;
      y = -0.22 + (0 - (-0.22)) * segT;
    } else {
      // Lower leg: from left apex to bottom-right
      const segT = (t - 0.5) / 0.5;
      x = (-0.26 + trackOffset) + ((-0.10 + trackOffset) - (-0.26 + trackOffset)) * segT;
      y = 0 + (0.22 - 0) * segT;
    }

    points.push({
      x: parseFloat(x.toFixed(4)),
      y: parseFloat(y.toFixed(4)),
      part: 'left_bracket',
    });
  }

  // 2. Slash '/'
  // 5 parallel stroke passes for a thick, glowing diagonal beam
  const tracksSlash = [-0.016, -0.008, 0, 0.008, 0.016];
  for (let i = 0; i < slashCount; i++) {
    const trackOffset = tracksSlash[i % 5];
    const t = Math.floor(i / 5) / (slashCount / 5);

    // Diagonal from top-right (0.075, -0.27) to bottom-left (-0.075, 0.27)
    const topX = 0.075 + trackOffset;
    const topY = -0.27;
    const botX = -0.075 + trackOffset;
    const botY = 0.27;

    const x = topX + (botX - topX) * t;
    const y = topY + (botY - topY) * t;

    points.push({
      x: parseFloat(x.toFixed(4)),
      y: parseFloat(y.toFixed(4)),
      part: 'slash',
    });
  }

  // 3. Right Bracket '>'
  // 4 parallel stroke passes
  const tracksRight = [-0.012, -0.004, 0.004, 0.012];
  for (let i = 0; i < rightCount; i++) {
    const trackOffset = tracksRight[i % 4];
    const t = Math.floor(i / 4) / (rightCount / 4);

    let x: number, y: number;
    if (t < 0.5) {
      // Upper leg: from top-left to right apex
      const segT = t / 0.5;
      x = (0.10 + trackOffset) + ((0.26 + trackOffset) - (0.10 + trackOffset)) * segT;
      y = -0.22 + (0 - (-0.22)) * segT;
    } else {
      // Lower leg: from right apex to bottom-left
      const segT = (t - 0.5) / 0.5;
      x = (0.26 + trackOffset) + ((0.10 + trackOffset) - (0.26 + trackOffset)) * segT;
      y = 0 + (0.22 - 0) * segT;
    }

    points.push({
      x: parseFloat(x.toFixed(4)),
      y: parseFloat(y.toFixed(4)),
      part: 'right_bracket',
    });
  }

  return points;
}
