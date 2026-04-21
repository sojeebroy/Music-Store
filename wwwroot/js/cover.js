// Album cover generator using Canvas 2D API
function generateCover(canvas, seed, title, artist) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  // Seeded LCG for deterministic randomness
  let s = Number(seed) & 0xFFFFFFFF;
  const rand = () => {
    s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (s >>> 0) / 0xFFFFFFFF;
  };

  // Color palette
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#52B788',
    '#FF8C42', '#6A4C93', '#1982C4', '#FF595E', '#FFCA3A'
  ];

  // Pick 2 random colors
  const color1 = colors[Math.floor(rand() * colors.length)];
  const color2 = colors[Math.floor(rand() * colors.length)];

  // Draw diagonal stripe pattern background
  ctx.save();
  const stripeWidth = 20;
  ctx.fillStyle = color1;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = color2;
  for (let i = -height; i < width; i += stripeWidth * 2) {
    ctx.fillRect(i, 0, stripeWidth, width + height);
  }
  ctx.restore();

  // Draw centered rectangle (album art area)
  const rectWidth = width * 0.7;
  const rectHeight = height * 0.6;
  const rectX = (width - rectWidth) / 2;
  const rectY = (height - rectHeight) / 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(rectX, rectY, rectWidth, rectHeight);

  // Draw border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);

  // Draw title (bold, white, centered, wrapping)
  ctx.fillStyle = 'white';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  const maxWidth = rectWidth - 20;
  const lines = wrapText(ctx, title, maxWidth);
  let yPos = rectY + 20;
  lines.forEach(line => {
    ctx.fillText(line, width / 2, yPos);
    yPos += 35;
  });

  // Draw artist text (smaller, semi-transparent white)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(artist, width / 2, height - 20);

  // Add thin border around canvas
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, width, height);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  words.forEach(word => {
    const testLine = line + (line ? ' ' : '') + word;
    const testWidth = ctx.measureText(testLine).width;

    if (testWidth > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  });

  if (line) lines.push(line);
  return lines;
}
