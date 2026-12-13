import * as THREE from 'three';

// Ultra-high-DPI page canvas (1536 x 2010) for razor-sharp Arabic & English typography on 3D book pages
const PAGE_W = 1536;
const PAGE_H = 2010;
const S = 1.5; // Coordinate scale factor relative to 1024x1340 design grid

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Paints a luxury matte jet-black collector's book page (#0a0e16) with subtle fine matte grain,
 * realistic binding spine shadow crease, and crisp champagne-gold double foil borders.
 */
function paintBlackBookPageBase(ctx, leatherImg, spineSide = 'left') {
  ctx.save();

  // Deep obsidian matte book paper gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, PAGE_H);
  baseGrad.addColorStop(0, '#0e131e');
  baseGrad.addColorStop(0.5, '#0a0e16');
  baseGrad.addColorStop(1, '#080b12');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Subtle matte tactile texture from dark grain
  if (leatherImg && leatherImg.complete && leatherImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.08;
    ctx.drawImage(leatherImg, 0, 0, PAGE_W, PAGE_H);
    ctx.globalAlpha = 1;
  }

  // Deep realistic binding spine shadow along spine side
  const gutterW = 140 * S;
  const g =
    spineSide === 'left'
      ? ctx.createLinearGradient(0, 0, gutterW, 0)
      : ctx.createLinearGradient(PAGE_W, 0, PAGE_W - gutterW, 0);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
  g.addColorStop(0.32, 'rgba(0, 0, 0, 0.48)');
  g.addColorStop(0.7, 'rgba(0, 0, 0, 0.12)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(spineSide === 'left' ? 0 : PAGE_W - gutterW, 0, gutterW, PAGE_H);

  // Delicate outer gilded edge highlight
  const outer =
    spineSide === 'left'
      ? ctx.createLinearGradient(PAGE_W - 22 * S, 0, PAGE_W, 0)
      : ctx.createLinearGradient(22 * S, 0, 0, 0);
  outer.addColorStop(0, 'rgba(0, 0, 0, 0)');
  outer.addColorStop(1, 'rgba(232, 207, 160, 0.12)');
  ctx.fillStyle = outer;
  ctx.fillRect(spineSide === 'left' ? PAGE_W - 22 * S : 0, 0, 22 * S, PAGE_H);

  // Crisp champagne-gold double foil editorial border
  ctx.strokeStyle = 'rgba(232, 207, 160, 0.52)';
  ctx.lineWidth = 2.5 * S;
  ctx.strokeRect(46 * S, 42 * S, PAGE_W - 92 * S, PAGE_H - 84 * S);
  ctx.strokeStyle = 'rgba(232, 207, 160, 0.2)';
  ctx.lineWidth = 1.2 * S;
  ctx.strokeRect(56 * S, 52 * S, PAGE_W - 112 * S, PAGE_H - 104 * S);

  ctx.restore();
}

/**
 * Pure Jet-Black Italian Calfskin Leather Book Cover with Gold Foil Embossing.
 */
export function buildLeatherCoverTexture(leatherImg) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1340;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, 1024, 1340);

  if (leatherImg && leatherImg.complete && leatherImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.45;
    ctx.drawImage(leatherImg, 0, 0, 1024, 1340);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(5, 7, 11, 0.62)';
    ctx.fillRect(0, 0, 1024, 1340);
  }

  // Embossed gold foil double border
  const goldGrad = ctx.createLinearGradient(0, 0, 1024, 1340);
  goldGrad.addColorStop(0, '#f5dea9');
  goldGrad.addColorStop(0.5, '#c99f57');
  goldGrad.addColorStop(1, '#f8e6ba');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(62, 62, 900, 1216);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232, 207, 160, 0.5)';
  ctx.strokeRect(86, 86, 852, 1168);

  // Geometric gold + cyan crest
  ctx.save();
  ctx.translate(512, 390);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -110);
  ctx.lineTo(110, 0);
  ctx.lineTo(0, 110);
  ctx.lineTo(-110, 0);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -72);
  ctx.lineTo(72, 0);
  ctx.lineTo(0, 72);
  ctx.lineTo(-72, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 112px Syne, sans-serif';
  ctx.fillText('AMIR', 512, 650);

  ctx.fillStyle = '#e8cfa0';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText('DIGITAL STUDIO BOOK', 512, 745);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(310, 815);
  ctx.lineTo(714, 815);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.fillStyle = '#00f0ff';
  ctx.font = '800 46px Cairo, sans-serif';
  ctx.fillText('دليل الاستوديو والتواصل', 512, 895);

  ctx.direction = 'ltr';
  ctx.fillStyle = 'rgba(232, 207, 160, 0.72)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('CAIRO  •  EGYPT & GULF  •  EDITION 2026', 512, 1165);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 1A (Right open page): ULTRA-CRISP WHITE & GOLD PRINT ON JET-BLACK MATTE BOOK PAGE!
 */
export function buildPage1StoryTexture(grainImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintBlackBookPageBase(ctx, grainImg, isAr ? 'left' : 'right');

  const padX = 88 * S;
  const usableW = PAGE_W - 176 * S;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#e8cfa0';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${22 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.page1Tag, isAr ? PAGE_W - padX : padX, 78 * S);

  ctx.fillStyle = '#00f0ff';
  ctx.font = `800 ${28 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('01', isAr ? padX : PAGE_W - padX, 78 * S);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.38)';
  ctx.lineWidth = 2 * S;
  ctx.beginPath();
  ctx.moveTo(padX, 128 * S);
  ctx.lineTo(PAGE_W - padX, 128 * S);
  ctx.stroke();

  // Razor-sharp Pure White Headline
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = isAr
    ? `800 ${48 * S}px Cairo, sans-serif`
    : `800 ${43 * S}px Syne, sans-serif`;
  const titleLines = wrapLines(ctx, bookData.page1Title, usableW);
  let y = 154 * S;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += (isAr ? 64 : 54) * S;
  });

  // High-contrast Crisp Silver-White Subtitle
  y += 10 * S;
  ctx.fillStyle = '#dce5f2';
  ctx.font = isAr
    ? `700 ${28 * S}px Cairo, sans-serif`
    : `600 ${24 * S}px "Space Grotesk", sans-serif`;
  const descLines = wrapLines(ctx, bookData.page1Desc, usableW);
  descLines.forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += (isAr ? 44 : 36) * S;
  });

  // 4 Ultra-Readable Obsidian & Gold Pillars
  y += 24 * S;
  const cardH = 172 * S;
  const cardGap = 18 * S;

  (bookData.pillars || []).slice(0, 4).forEach((pillar, idx) => {
    drawRoundedRect(ctx, padX, y, usableW, cardH, 18 * S);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 207, 160, 0.36)';
    ctx.lineWidth = 2 * S;
    ctx.stroke();

    // Cyan & Gold circular numeral seal
    const badgeR = 29 * S;
    const badgeCx = isAr ? PAGE_W - padX - 48 * S : padX + 48 * S;
    const badgeCy = y + 56 * S;
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = '#00f0ff';
    ctx.fill();

    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#05080f';
    ctx.font = `800 ${24 * S}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, badgeCx, badgeCy + 1 * S);
    ctx.restore();

    const textEdge = isAr ? PAGE_W - padX - 96 * S : padX + 96 * S;
    const textMaxW = usableW - 118 * S;

    ctx.textAlign = isAr ? 'right' : 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.font = isAr
      ? `800 ${31 * S}px Cairo, sans-serif`
      : `800 ${26 * S}px "Space Grotesk", sans-serif`;
    ctx.fillText(pillar.title, textEdge, y + 20 * S);

    ctx.fillStyle = '#d6e1f0';
    ctx.font = isAr
      ? `700 ${25 * S}px Cairo, sans-serif`
      : `600 ${21 * S}px "Space Grotesk", sans-serif`;
    const pLines = wrapLines(ctx, pillar.desc, textMaxW).slice(0, 2);
    pLines.forEach((ln, li) => {
      ctx.fillText(ln, textEdge, y + (72 + li * 37) * S);
    });

    y += cardH + cardGap;
  });

  // Bottom folio line
  ctx.fillStyle = '#e8cfa0';
  ctx.font = isAr
    ? `700 ${22 * S}px Cairo, sans-serif`
    : `700 ${19 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isAr ? 'AMIR DIGITAL STUDIO  •  صفحة 01 من 02' : 'AMIR DIGITAL STUDIO  •  PAGE 01 OF 02',
    PAGE_W * 0.5,
    PAGE_H - 92 * S
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 1B (Front of the REAL 3D Curling Turning Leaf — Left open page):
 * Jet-black luxury page with glowing Showreel frame + 3 high-contrast metric seals + turn cue!
 */
export function buildPage1MediaTexture(grainImg, showreelImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintBlackBookPageBase(ctx, grainImg, isAr ? 'right' : 'left');

  const padX = 88 * S;
  const usableW = PAGE_W - 176 * S;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#e8cfa0';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${22 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.reelTag, isAr ? PAGE_W - padX : padX, 78 * S);

  ctx.fillStyle = '#00f0ff';
  ctx.font = `800 ${28 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('15s', isAr ? padX : PAGE_W - padX, 78 * S);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.38)';
  ctx.lineWidth = 2 * S;
  ctx.beginPath();
  ctx.moveTo(padX, 128 * S);
  ctx.lineTo(PAGE_W - padX, 128 * S);
  ctx.stroke();

  // Printed Showreel Frame (Normalized x:96..928/1024, y:186..654/1340 synced with diegetic hotspot!)
  const rx = 96 * S;
  const ry = 186 * S;
  const rw = 832 * S;
  const rh = 468 * S;

  ctx.save();
  drawRoundedRect(ctx, rx, ry, rw, rh, 22 * S);
  ctx.clip();
  ctx.fillStyle = '#060a12';
  ctx.fillRect(rx, ry, rw, rh);
  if (showreelImg && showreelImg.complete && showreelImg.naturalWidth > 0) {
    ctx.drawImage(showreelImg, rx, ry, rw, rh);
  }
  const scrim = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  scrim.addColorStop(0, 'rgba(4, 8, 16, 0.14)');
  scrim.addColorStop(1, 'rgba(4, 8, 16, 0.62)');
  ctx.fillStyle = scrim;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.restore();

  drawRoundedRect(ctx, rx, ry, rw, rh, 22 * S);
  ctx.strokeStyle = '#e8cfa0';
  ctx.lineWidth = 3.5 * S;
  ctx.stroke();

  // Luminous Cyan Play Button
  const pcx = rx + rw * 0.5;
  const pcy = ry + rh * 0.48;
  ctx.beginPath();
  ctx.arc(pcx, pcy, 58 * S, 0, Math.PI * 2);
  ctx.fillStyle = '#00f0ff';
  ctx.fill();
  ctx.lineWidth = 5 * S;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(pcx - 16 * S, pcy - 24 * S);
  ctx.lineTo(pcx + 26 * S, pcy);
  ctx.lineTo(pcx - 16 * S, pcy + 24 * S);
  ctx.closePath();
  ctx.fillStyle = '#040914';
  ctx.fill();

  drawRoundedRect(ctx, pcx - 240 * S, ry + rh - 78 * S, 480 * S, 54 * S, 27 * S);
  ctx.fillStyle = 'rgba(5, 8, 15, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
  ctx.lineWidth = 1.8 * S;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isAr
    ? `800 ${25 * S}px Cairo, sans-serif`
    : `700 ${22 * S}px "Space Grotesk", sans-serif`;
  ctx.fillText(bookData.watchReelBtn, pcx, ry + rh - 51 * S);

  // 3 High-Contrast Metric Boxes
  const stats = bookData.stats || [];
  const sy = 710 * S;
  const sGap = 22 * S;
  const sW = (usableW - sGap * 2) / 3;
  const sH = 170 * S;

  stats.slice(0, 3).forEach((st, i) => {
    const bx = padX + i * (sW + sGap);
    drawRoundedRect(ctx, bx, sy, sW, sH, 18 * S);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 207, 160, 0.42)';
    ctx.lineWidth = 2 * S;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#00f0ff';
    ctx.font = isAr
      ? `800 ${46 * S}px Cairo, sans-serif`
      : `800 ${42 * S}px "JetBrains Mono", monospace`;
    ctx.fillText(st.val, bx + sW * 0.5, sy + 64 * S);

    ctx.fillStyle = '#ffffff';
    ctx.font = isAr
      ? `700 ${24 * S}px Cairo, sans-serif`
      : `700 ${20 * S}px "Space Grotesk", sans-serif`;
    ctx.fillText(st.lbl, bx + sW * 0.5, sy + 126 * S);
  });

  // Crisp Gold Studio Quote
  ctx.fillStyle = '#f2deb4';
  ctx.font = isAr
    ? `700 ${28 * S}px Cairo, sans-serif`
    : `600 ${24 * S}px "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const quote = isAr
    ? '«كل براند قوي بيبدأ بتجربة رقمية تخلي العميل يثق ويشتري من أول دقيقة»'
    : '“Every unforgettable brand starts with a digital experience that earns trust in seconds.”';
  wrapLines(ctx, quote, usableW - 20 * S).forEach((ln, i) => {
    ctx.fillText(ln, PAGE_W * 0.5, (932 + i * 44) * S);
  });

  // High-Contrast Page-Turn Cue Box
  drawRoundedRect(ctx, padX, 1106 * S, usableW, 96 * S, 18 * S);
  ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
  ctx.fill();
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 2.5 * S;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${23 * S}px "Space Grotesk", sans-serif`;
  ctx.fillText(
    isAr
      ? '↶  انزل بالسكرول عشان تقلب الصفحة وتشوف الموبايل التفاعلي'
      : 'Scroll down to flip the page & open the interactive phone  ↷',
    PAGE_W * 0.5,
    1154 * S
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 2A (Back of the REAL 3D Curling Turning Leaf — lands on Right page!):
 * RAZOR-SHARP PURE WHITE & GOLD TEXT ON MATTE JET-BLACK COLLECTOR'S BOOK PAGE!
 */
export function buildPage2ClosingTexture(grainImg, finaleData, footerData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintBlackBookPageBase(ctx, grainImg, isAr ? 'left' : 'right');

  const padX = 88 * S;
  const usableW = PAGE_W - 176 * S;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#e8cfa0';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${22 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(finaleData.tag, isAr ? PAGE_W - padX : padX, 78 * S);

  ctx.fillStyle = '#00f0ff';
  ctx.font = `800 ${28 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('02', isAr ? padX : PAGE_W - padX, 78 * S);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.38)';
  ctx.lineWidth = 2 * S;
  ctx.beginPath();
  ctx.moveTo(padX, 128 * S);
  ctx.lineTo(PAGE_W - padX, 128 * S);
  ctx.stroke();

  // Pure White Headline
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = isAr
    ? `800 ${48 * S}px Cairo, sans-serif`
    : `800 ${43 * S}px Syne, sans-serif`;
  let y = 154 * S;
  wrapLines(ctx, finaleData.title, usableW).forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += (isAr ? 64 : 54) * S;
  });

  // Crisp Light Subtitle
  y += 14 * S;
  ctx.fillStyle = '#dce5f2';
  ctx.font = isAr
    ? `700 ${29 * S}px Cairo, sans-serif`
    : `600 ${24 * S}px "Space Grotesk", sans-serif`;
  wrapLines(ctx, finaleData.sub, usableW).forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += (isAr ? 45 : 36) * S;
  });

  // 3 Razor-Sharp Steps on Dark Matte Cards
  y += 32 * S;
  (finaleData.pillars || []).slice(0, 3).forEach((step) => {
    const sh = 160 * S;
    drawRoundedRect(ctx, padX, y, usableW, sh, 18 * S);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 207, 160, 0.4)';
    ctx.lineWidth = 2 * S;
    ctx.stroke();

    const bx = isAr ? PAGE_W - padX - 48 * S : padX + 48 * S;
    const by = y + 54 * S;
    ctx.beginPath();
    ctx.arc(bx, by, 29 * S, 0, Math.PI * 2);
    ctx.fillStyle = '#00f0ff';
    ctx.fill();

    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#040810';
    ctx.font = `800 ${24 * S}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(step.num, bx, by + 1 * S);
    ctx.restore();

    const textEdge = isAr ? PAGE_W - padX - 96 * S : padX + 96 * S;
    const textMaxW = usableW - 118 * S;

    ctx.textAlign = isAr ? 'right' : 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.font = isAr
      ? `800 ${31 * S}px Cairo, sans-serif`
      : `800 ${26 * S}px "Space Grotesk", sans-serif`;
    ctx.fillText(step.title, textEdge, y + 20 * S);

    ctx.fillStyle = '#d6e1f0';
    ctx.font = isAr
      ? `700 ${25 * S}px Cairo, sans-serif`
      : `600 ${21 * S}px "Space Grotesk", sans-serif`;
    wrapLines(ctx, step.desc, textMaxW).slice(0, 2).forEach((ln, li) => {
      ctx.fillText(ln, textEdge, y + (72 + li * 37) * S);
    });

    y += sh + 20 * S;
  });

  // Authentic Gold Foil Studio Seal Emblem
  const sealY = 1096 * S;
  ctx.beginPath();
  ctx.arc(PAGE_W * 0.5, sealY, 62 * S, 0, Math.PI * 2);
  ctx.fillStyle = '#0d1422';
  ctx.fill();
  ctx.strokeStyle = '#e8cfa0';
  ctx.lineWidth = 4 * S;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PAGE_W * 0.5, sealY, 52 * S, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
  ctx.lineWidth = 1.6 * S;
  ctx.stroke();

  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${26 * S}px Syne, sans-serif`;
  ctx.fillText('AMIR', PAGE_W * 0.5, sealY - 10 * S);
  ctx.fillStyle = '#00f0ff';
  ctx.font = `700 ${14 * S}px "JetBrains Mono", monospace`;
  ctx.fillText('EST. CAIRO', PAGE_W * 0.5, sealY + 18 * S);
  ctx.restore();

  // Crisp Gold Footer
  ctx.fillStyle = '#d8c298';
  ctx.font = isAr
    ? `700 ${22 * S}px Cairo, sans-serif`
    : `700 ${19 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`${footerData.rights}  •  ${footerData.location}`, PAGE_W * 0.5, PAGE_H - 92 * S);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 2B (Underlying Page revealed beneath the turning leaf — Left page):
 * Matte jet-black collector's book page framing the live Interactive iPhone!
 */
export function buildPage2PhoneUnderlayTexture(grainImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintBlackBookPageBase(ctx, grainImg, isAr ? 'right' : 'left');

  const padX = 88 * S;
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#e8cfa0';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${22 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.page2Tag, isAr ? PAGE_W - padX : padX, 78 * S);

  ctx.fillStyle = '#00f0ff';
  ctx.font = `800 ${28 * S}px "JetBrains Mono", monospace`;
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('02', isAr ? padX : PAGE_W - padX, 78 * S);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.38)';
  ctx.lineWidth = 2 * S;
  ctx.beginPath();
  ctx.moveTo(padX, 128 * S);
  ctx.lineTo(PAGE_W - padX, 128 * S);
  ctx.stroke();

  // Subtle gold-halo recessed frame on the black book page where the live phone sits
  const pw = 660 * S;
  const ph = 1040 * S;
  const px = (PAGE_W - pw) * 0.5;
  const py = 182 * S;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 240, 255, 0.22)';
  ctx.shadowBlur = 44 * S;
  drawRoundedRect(ctx, px, py, pw, ph, 64 * S);
  ctx.fillStyle = '#05080f';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, px, py, pw, ph, 64 * S);
  ctx.strokeStyle = '#e8cfa0';
  ctx.lineWidth = 3.5 * S;
  ctx.stroke();

  drawRoundedRect(ctx, px + 26 * S, py + 26 * S, pw - 52 * S, ph - 52 * S, 46 * S);
  ctx.fillStyle = '#090e18';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${32 * S}px Syne, sans-serif`;
  ctx.fillText('AMIR DIGITAL STUDIO', PAGE_W * 0.5, py + 220 * S);

  ctx.fillStyle = '#22c55e';
  ctx.font = isAr
    ? `800 ${28 * S}px Cairo, sans-serif`
    : `700 ${24 * S}px "Space Grotesk", sans-serif`;
  ctx.fillText(isAr ? 'واتساب مباشر • 24/7' : 'Direct WhatsApp • 24/7', PAGE_W * 0.5, py + 276 * S);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}
