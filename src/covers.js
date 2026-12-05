// أغلفة مؤقتة مولّدة بالكود: نقوش هندسية بألوان الموقع. تُستبدل بصور المشاريع الحقيقية.
const PALETTES = [
  ["#2b1f18", "#d9a441", "#efe6d8"],
  ["#46362b", "#efe6d8", "#d9a441"],
  ["#1e1510", "#b3a394", "#d9a441"],
  ["#d9a441", "#1e1510", "#6b4a33"],
];

function star(ctx, x, y, R) {
  const r = (R * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + Math.PI / 8;
    const rad = i % 2 === 0 ? R : r;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
}

export function coverArt(index) {
  const W = 800, H = 600;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const [bg, fg, line] = PALETTES[index % PALETTES.length];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (index % 4 === 0) {
    // شبكة نجوم
    ctx.strokeStyle = fg; ctx.lineWidth = 2;
    for (let y = 0; y <= H + 100; y += 100)
      for (let x = (y / 100) % 2 ? 50 : 0; x <= W + 100; x += 100) { star(ctx, x, y, 42); ctx.stroke(); }
  } else if (index % 4 === 1) {
    // نجمة كبيرة واحدة
    ctx.fillStyle = fg; star(ctx, W * 0.62, H * 0.5, 230); ctx.fill();
    ctx.fillStyle = bg; star(ctx, W * 0.62, H * 0.5, 150); ctx.fill();
    ctx.strokeStyle = line; ctx.lineWidth = 3; star(ctx, W * 0.62, H * 0.5, 300); ctx.stroke();
  } else if (index % 4 === 2) {
    // أقواس متداخلة مثل الرواشين
    ctx.strokeStyle = fg; ctx.lineWidth = 2;
    for (let x = -40; x < W + 80; x += 80)
      for (let y = 0; y < H + 120; y += 120) {
        ctx.beginPath(); ctx.arc(x, y, 60, Math.PI, 0); ctx.lineTo(x + 60, y + 60); ctx.moveTo(x - 60, y); ctx.lineTo(x - 60, y + 60); ctx.stroke();
      }
    ctx.fillStyle = line; star(ctx, W * 0.3, H * 0.55, 90); ctx.fill();
  } else {
    // خطوط قطرية ونجمة مفرغة
    ctx.strokeStyle = fg; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.5;
    for (let i = -H; i < W; i += 22) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = bg; star(ctx, W / 2, H / 2, 200); ctx.fill();
    ctx.strokeStyle = line; ctx.lineWidth = 6; star(ctx, W / 2, H / 2, 200); ctx.stroke();
  }
  return c.toDataURL("image/jpeg", 0.85);
}
