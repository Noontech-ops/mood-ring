// Canvas-based mood ring renderer with animated reveal and pace sparkline

const MoodVisualizer = (() => {

  let animFrame = null;
  let currentAnalysis = null;
  let revealProgress = 0; // 0 to 1

  function drawMoodRing(canvas, analysis, progress) {
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = Math.min(canvas.parentElement.clientWidth, 340);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 8;
    const innerR = outerR * 0.62;
    const ringWidth = outerR - innerR;

    ctx.clearRect(0, 0, size, size);

    // Background glow — subtle pulse
    const pulsePhase = (Date.now() % 3000) / 3000;
    const pulseAlpha = 0.05 + 0.03 * Math.sin(pulsePhase * Math.PI * 2);
    if (progress > 0.1) {
      const dominant = analysis.ranked[0];
      const glow = ctx.createRadialGradient(cx, cy, innerR * 0.5, cx, cy, outerR * 1.3);
      glow.addColorStop(0, hexToRGBA(dominant.color, pulseAlpha * progress));
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);
    }

    // Draw ring segments
    const segments = analysis.ranked.filter(r => r.proportion > 0.02);
    let startAngle = -Math.PI / 2; // Start at top
    const totalAngle = Math.PI * 2 * Math.min(1, progress);

    segments.forEach(seg => {
      const sweep = seg.proportion * totalAngle;
      if (sweep < 0.001) return;

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
      ctx.arc(cx, cy, innerR, startAngle + sweep, startAngle, true);
      ctx.closePath();

      // Gradient fill for each segment
      const midAngle = startAngle + sweep / 2;
      const gx1 = cx + Math.cos(midAngle) * innerR;
      const gy1 = cy + Math.sin(midAngle) * innerR;
      const gx2 = cx + Math.cos(midAngle) * outerR;
      const gy2 = cy + Math.sin(midAngle) * outerR;
      const grad = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
      grad.addColorStop(0, hexToRGBA(seg.color, 0.7 * progress));
      grad.addColorStop(1, hexToRGBA(seg.color, 1.0 * progress));
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle segment border
      if (sweep > 0.05) {
        ctx.strokeStyle = hexToRGBA('#000000', 0.2 * progress);
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      startAngle += sweep;
    });

    // Inner circle — dark center
    ctx.beginPath();
    ctx.arc(cx, cy, innerR - 1, 0, Math.PI * 2);
    const isDark = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-primary').trim() !== '#f8f8fc';
    ctx.fillStyle = isDark ? '#0a0a0f' : '#f0f0f5';
    ctx.fill();

    // Inner glow ring
    if (progress > 0.3) {
      const glowGrad = ctx.createRadialGradient(cx, cy, innerR * 0.8, cx, cy, innerR);
      const dominant = analysis.ranked[0];
      glowGrad.addColorStop(0, 'transparent');
      glowGrad.addColorStop(1, hexToRGBA(dominant.color, 0.15 * progress));
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();
    }

    // Center label
    if (progress > 0.5) {
      const labelAlpha = Math.min(1, (progress - 0.5) * 4);
      const top = analysis.ranked[0];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = hexToRGBA(top.color, labelAlpha);
      ctx.font = `bold ${Math.round(size * 0.07)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(top.label, cx, cy - size * 0.03);

      ctx.fillStyle = hexToRGBA(isDark ? '#a0a0b0' : '#606070', labelAlpha * 0.7);
      ctx.font = `${Math.round(size * 0.04)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText(`${Math.round(top.proportion * 100)}%`, cx, cy + size * 0.04);
    }
  }

  function drawPaceSparkline(canvas, paceData) {
    if (!paceData || paceData.length === 0) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.parentElement.clientWidth;
    const h = 48;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, w, h);

    const max = Math.max(...paceData, 1);
    const step = w / (paceData.length - 1 || 1);
    const pad = 4;
    const graphH = h - pad * 2;

    // Area fill
    ctx.beginPath();
    ctx.moveTo(0, h - pad);
    paceData.forEach((v, i) => {
      const x = i * step;
      const y = h - pad - (v / max) * graphH;
      if (i === 0) ctx.lineTo(x, y);
      else {
        const px = (i - 1) * step;
        const cpx = (px + x) / 2;
        ctx.bezierCurveTo(cpx, h - pad - (paceData[i - 1] / max) * graphH, cpx, y, x, y);
      }
    });
    ctx.lineTo(w, h - pad);
    ctx.closePath();

    const isDark = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg-primary').trim() !== '#f8f8fc';
    const fillGrad = ctx.createLinearGradient(0, 0, 0, h);
    fillGrad.addColorStop(0, isDark ? 'rgba(100,140,255,0.25)' : 'rgba(60,100,220,0.2)');
    fillGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // Line
    ctx.beginPath();
    paceData.forEach((v, i) => {
      const x = i * step;
      const y = h - pad - (v / max) * graphH;
      if (i === 0) ctx.moveTo(x, y);
      else {
        const px = (i - 1) * step;
        const cpx = (px + x) / 2;
        ctx.bezierCurveTo(cpx, h - pad - (paceData[i - 1] / max) * graphH, cpx, y, x, y);
      }
    });
    ctx.strokeStyle = isDark ? '#6488ff' : '#3c64dc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Time labels
    ctx.fillStyle = isDark ? '#666' : '#999';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('0s', 2, h - 1);
    ctx.textAlign = 'right';
    ctx.fillText('60s', w - 2, h - 1);
    ctx.textAlign = 'center';
    ctx.fillText('typing pace', w / 2, h - 1);
  }

  function animateReveal(canvas, analysis, onComplete) {
    currentAnalysis = analysis;
    revealProgress = 0;
    const startTime = performance.now();
    const duration = 1800; // ms

    if (animFrame) cancelAnimationFrame(animFrame);

    function tick(now) {
      const elapsed = now - startTime;
      revealProgress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - revealProgress, 3);

      drawMoodRing(canvas, analysis, eased);

      if (revealProgress < 1) {
        animFrame = requestAnimationFrame(tick);
      } else {
        if (onComplete) onComplete();
      }
    }

    animFrame = requestAnimationFrame(tick);
  }

  function hexToRGBA(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function destroy() {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
  }

  return { animateReveal, drawPaceSparkline, destroy };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MoodVisualizer;
}
