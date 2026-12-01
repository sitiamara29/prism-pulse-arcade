export class HUD {
  constructor() {}

  draw(ctx, width, score, lives, wave, combo, comboTimer) {
    ctx.save();

    // 1. Lives (Top-left corner - Crisp Vector Hearts)
    ctx.fillStyle = '#00f3ff';
    ctx.font = 'bold 16px monospace';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 8;
    ctx.fillText('LIVES:', 32, 38);

    for (let i = 0; i < 3; i++) {
      const hx = 105 + i * 32;
      const hy = 34;
      const active = i < lives;
      ctx.fillStyle = active ? '#ff00aa' : '#1a1a3a';
      ctx.strokeStyle = active ? '#ffffff' : '#333355';
      ctx.shadowColor = active ? '#ff00aa' : 'transparent';
      ctx.shadowBlur = active ? 10 : 0;
      ctx.lineWidth = 1.5;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(0.9, 0.9);
      ctx.beginPath();
      // Vector heart path
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-10, -8, -20, 2, 0, 18);
      ctx.bezierCurveTo(20, 2, 10, -8, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 2. Score (Top center)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px monospace';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 14;
    ctx.textAlign = 'center';
    ctx.fillText(String(score).padStart(6, '0'), width / 2, 38);

    // 3. Wave (Top-right corner)
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffbb00';
    ctx.shadowColor = '#ffbb00';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`WAVE ${wave}`, width - 32, 38);

    // 4. Combo Meter Bar & Scale Pop Text
    const barWidth = 220;
    const barHeight = 7;
    const bx = width / 2 - barWidth / 2;
    const by = 50;

    ctx.fillStyle = '#111122';
    ctx.shadowBlur = 0;
    ctx.fillRect(bx, by, barWidth, barHeight);

    if (combo > 1) {
      const pct = Math.min(1, comboTimer / 3.0);
      ctx.fillStyle = '#ff00aa';
      ctx.shadowColor = '#ff00aa';
      ctx.shadowBlur = 10;
      ctx.fillRect(bx, by, barWidth * pct, barHeight);

      // Scale pop effect based on combo timer
      const popScale = 1 + Math.sin(comboTimer * 8) * 0.08;
      ctx.save();
      ctx.translate(width / 2, by + 22);
      ctx.scale(popScale, popScale);
      ctx.fillStyle = '#ffbb00';
      ctx.shadowColor = '#ffbb00';
      ctx.shadowBlur = 12;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`COMBO x${combo}`, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }
}
