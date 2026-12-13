import * as THREE from 'three';

const PAGE_W = 1024;
const PAGE_H = 1340;

/**
 * Wraps Arabic or English text cleanly across lines on an HTML2D canvas.
 */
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
 * Paints warm archival cotton paper background + realistic binding spine gutter shadow + gold editorial frame.
 */
function paintArchivalPaperBase(ctx, paperImg, spineSide = 'left') {
  ctx.save();
  // Rich warm museum-parchment tone that never blows out under 3D studio light
  ctx.fillStyle = '#e5d6be';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  if (paperImg && paperImg.complete && paperImg.naturalWidth > 0) {
    ctx.globalAlpha = 0.62;
    ctx.drawImage(paperImg, 0, 0, PAGE_W, PAGE_H);
    ctx.globalAlpha = 1;
    // Warm archival tint glaze over paper fibers
    ctx.fillStyle = 'rgba(218, 198, 166, 0.34)';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  }

  // Subtle warm parchment vignette around edges
  const vig = ctx.createRadialGradient(
    PAGE_W * 0.5,
    PAGE_H * 0.5,
    PAGE_W * 0.22,
    PAGE_W * 0.5,
    PAGE_H * 0.5,
    PAGE_H * 0.66
  );
  vig.addColorStop(0, 'rgba(255, 248, 236, 0.14)');
  vig.addColorStop(1, 'rgba(92, 68, 40, 0.24)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Realistic soft binding gutter shadow along the spine side!
  const gutterW = 140;
  const g =
    spineSide === 'left'
      ? ctx.createLinearGradient(0, 0, gutterW, 0)
      : ctx.createLinearGradient(PAGE_W, 0, PAGE_W - gutterW, 0);
  g.addColorStop(0, 'rgba(24, 15, 7, 0.54)');
  g.addColorStop(0.28, 'rgba(42, 28, 14, 0.24)');
  g.addColorStop(0.65, 'rgba(72, 52, 28, 0.06)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(spineSide === 'left' ? 0 : PAGE_W - gutterW, 0, gutterW, PAGE_H);

  // Subtle outer page edge warmth
  const outer =
    spineSide === 'left'
      ? ctx.createLinearGradient(PAGE_W - 26, 0, PAGE_W, 0)
      : ctx.createLinearGradient(26, 0, 0, 0);
  outer.addColorStop(0, 'rgba(0, 0, 0, 0)');
  outer.addColorStop(1, 'rgba(72, 50, 26, 0.28)');
  ctx.fillStyle = outer;
  ctx.fillRect(spineSide === 'left' ? PAGE_W - 26 : 0, 0, 26, PAGE_H);

  // Crisp double deep-bronze architectural border printed on parchment
  ctx.strokeStyle = 'rgba(116, 78, 28, 0.78)';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 46, PAGE_W - 104, PAGE_H - 92);
  ctx.strokeStyle = 'rgba(116, 78, 28, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(62, 56, PAGE_W - 124, PAGE_H - 112);

  ctx.restore();
}

/**
 * Renders the Italian Grained Calfskin Leather Book Cover with Gold Foil Embossing.
 */
export function buildLeatherCoverTexture(leatherImg) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1340;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#141822';
  ctx.fillRect(0, 0, 1024, 1340);

  if (leatherImg && leatherImg.complete && leatherImg.naturalWidth > 0) {
    ctx.drawImage(leatherImg, 0, 0, 1024, 1340);
    // Deepen into rich dark espresso-midnight calfskin
    ctx.fillStyle = 'rgba(10, 14, 22, 0.42)';
    ctx.fillRect(0, 0, 1024, 1340);
  }

  // Spine crease line + subtle stitched leather edge
  const spineGrad = ctx.createLinearGradient(1024 - 110, 0, 1024, 0);
  spineGrad.addColorStop(0, 'rgba(0,0,0,0)');
  spineGrad.addColorStop(0.55, 'rgba(0,0,0,0.45)');
  spineGrad.addColorStop(1, 'rgba(255,230,180,0.08)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(1024 - 110, 0, 110, 1340);

  // Embossed gold foil double border
  const goldGrad = ctx.createLinearGradient(0, 0, 1024, 1340);
  goldGrad.addColorStop(0, '#f3dba4');
  goldGrad.addColorStop(0.5, '#c99f57');
  goldGrad.addColorStop(1, '#f7e4b6');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(62, 62, 900, 1216);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232, 207, 160, 0.55)';
  ctx.strokeRect(86, 86, 852, 1168);

  // Geometric gold studio crest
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

  ctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.lineTo(74, 0);
  ctx.lineTo(0, 74);
  ctx.lineTo(-74, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Embossed Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = goldGrad;
  ctx.font = '800 112px Syne, sans-serif';
  ctx.fillText('AMIR', 512, 650);

  ctx.fillStyle = 'rgba(240, 224, 190, 0.92)';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText('DIGITAL STUDIO BOOK', 512, 745);

  ctx.strokeStyle = 'rgba(232, 207, 160, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(310, 815);
  ctx.lineTo(714, 815);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.fillStyle = '#00e5ff';
  ctx.font = '700 44px Cairo, sans-serif';
  ctx.fillText('دليل الاستوديو والتواصل', 512, 895);

  ctx.direction = 'ltr';
  ctx.fillStyle = 'rgba(232, 207, 160, 0.62)';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('CAIRO  •  EGYPT & GULF  •  EDITION 2026', 512, 1165);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 1A (Right open page in AR, Left in EN):
 * "إحنا مش بنقدملك بس موقع — إحنا بنبني لك نظام مبيعات متكامل" + 4 illustrated pillars printed on real paper!
 */
export function buildPage1StoryTexture(paperImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintArchivalPaperBase(ctx, paperImg, isAr ? 'left' : 'right');

  const padX = isAr ? 96 : 96;
  const usableW = PAGE_W - 192;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#5c3b0e';
  ctx.font = isAr ? '800 27px Cairo, sans-serif' : '800 22px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.page1Tag, isAr ? PAGE_W - padX : padX, 84);

  ctx.fillStyle = '#084c5e';
  ctx.font = '800 28px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('01', isAr ? padX : PAGE_W - padX, 84);

  ctx.strokeStyle = 'rgba(110, 74, 24, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX, 134);
  ctx.lineTo(PAGE_W - padX, 134);
  ctx.stroke();

  // Headline printed in rich jet-obsidian ink
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillStyle = '#0a0d14';
  ctx.font = isAr ? '800 47px Cairo, sans-serif' : '800 42px Syne, sans-serif';
  const titleLines = wrapLines(ctx, bookData.page1Title, usableW);
  let y = 162;
  titleLines.forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += isAr ? 62 : 52;
  });

  // High-contrast bold ink subtitle
  y += 10;
  ctx.fillStyle = '#1b2230';
  ctx.font = isAr ? '700 28px Cairo, sans-serif' : '600 24px "Space Grotesk", sans-serif';
  const descLines = wrapLines(ctx, bookData.page1Desc, usableW);
  descLines.forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += isAr ? 42 : 35;
  });

  // 4 Printed Pillars with rich warm paper tint cards & sharp dark ink
  y += 26;
  const cardH = 172;
  const cardGap = 18;

  (bookData.pillars || []).slice(0, 4).forEach((pillar, idx) => {
    drawRoundedRect(ctx, padX, y, usableW, cardH, 18);
    ctx.fillStyle = 'rgba(247, 240, 227, 0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 84, 32, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gold & obsidian circular seal number
    const badgeR = 29;
    const badgeCx = isAr ? PAGE_W - padX - 48 : padX + 48;
    const badgeCy = y + 54;
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = '#0e1726';
    ctx.fill();
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#f8e2b0';
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`0${idx + 1}`, badgeCx, badgeCy + 1);
    ctx.restore();

    const textEdge = isAr ? PAGE_W - padX - 96 : padX + 96;
    const textMaxW = usableW - 120;

    ctx.textAlign = isAr ? 'right' : 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0a0d14';
    ctx.font = isAr ? '800 30px Cairo, sans-serif' : '800 26px "Space Grotesk", sans-serif';
    ctx.fillText(pillar.title, textEdge, y + 20);

    ctx.fillStyle = '#1f2636';
    ctx.font = isAr ? '700 24px Cairo, sans-serif' : '600 21px "Space Grotesk", sans-serif';
    const pLines = wrapLines(ctx, pillar.desc, textMaxW).slice(0, 2);
    pLines.forEach((ln, li) => {
      ctx.fillText(ln, textEdge, y + 70 + li * 36);
    });

    y += cardH + cardGap;
  });

  // Bottom folio line
  ctx.fillStyle = '#4a3519';
  ctx.font = isAr ? '800 22px Cairo, sans-serif' : '700 19px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    isAr ? 'AMIR DIGITAL STUDIO  •  صفحة 01 من 02' : 'AMIR DIGITAL STUDIO  •  PAGE 01 OF 02',
    PAGE_W * 0.5,
    PAGE_H - 96
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 1B (Front of the REAL 3D Curling Turning Leaf — Left open page in AR, Right in EN):
 * Showreel cinema plate + Play seal + 3 Studio Metrics + Corner Page-Turn Cue!
 */
export function buildPage1MediaTexture(paperImg, showreelImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintArchivalPaperBase(ctx, paperImg, isAr ? 'right' : 'left');

  const padX = 96;
  const usableW = PAGE_W - 192;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#5c3f14';
  ctx.font = isAr ? '800 25px Cairo, sans-serif' : '700 21px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.reelTag, isAr ? PAGE_W - padX : padX, 86);

  ctx.fillStyle = '#0a4f61';
  ctx.font = '800 26px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('15s', isAr ? padX : PAGE_W - padX, 84);

  ctx.strokeStyle = 'rgba(139, 104, 52, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 134);
  ctx.lineTo(PAGE_W - padX, 134);
  ctx.stroke();

  // Printed Showreel Frame (Exact box x:96..928, y:180..650 — synced with diegetic clickable overlay!)
  const rx = padX;
  const ry = 186;
  const rw = usableW;
  const rh = 468;

  ctx.save();
  drawRoundedRect(ctx, rx, ry, rw, rh, 22);
  ctx.clip();
  ctx.fillStyle = '#080e1a';
  ctx.fillRect(rx, ry, rw, rh);
  if (showreelImg && showreelImg.complete && showreelImg.naturalWidth > 0) {
    ctx.drawImage(showreelImg, rx, ry, rw, rh);
  }
  // Subtle dark cinematic vignette for play button readability
  const scrim = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  scrim.addColorStop(0, 'rgba(4, 8, 16, 0.14)');
  scrim.addColorStop(1, 'rgba(4, 8, 16, 0.65)');
  ctx.fillStyle = scrim;
  ctx.fillRect(rx, ry, rw, rh);
  ctx.restore();

  // Gold foil frame around showreel
  drawRoundedRect(ctx, rx, ry, rw, rh, 22);
  ctx.strokeStyle = '#c89e55';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Luminous Cyan Play Medallion in center of printed showreel
  const pcx = rx + rw * 0.5;
  const pcy = ry + rh * 0.48;
  ctx.beginPath();
  ctx.arc(pcx, pcy, 58, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 240, 255, 0.94)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Play triangle
  ctx.beginPath();
  ctx.moveTo(pcx - 16, pcy - 24);
  ctx.lineTo(pcx + 26, pcy);
  ctx.lineTo(pcx - 16, pcy + 24);
  ctx.closePath();
  ctx.fillStyle = '#040914';
  ctx.fill();

  // Caption pill inside bottom of showreel
  drawRoundedRect(ctx, pcx - 230, ry + rh - 76, 460, 52, 26);
  ctx.fillStyle = 'rgba(7, 12, 22, 0.86)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isAr ? '700 24px Cairo, sans-serif' : '700 21px "Space Grotesk", sans-serif';
  ctx.fillText(bookData.watchReelBtn, pcx, ry + rh - 50);

  // 3 Printed Metric Seals on Archival Paper
  const stats = bookData.stats || [];
  const sy = 710;
  const sGap = 22;
  const sW = (usableW - sGap * 2) / 3;
  const sH = 166;

  stats.slice(0, 3).forEach((st, i) => {
    const bx = padX + i * (sW + sGap);
    drawRoundedRect(ctx, bx, sy, sW, sH, 18);
    ctx.fillStyle = 'rgba(247, 240, 227, 0.84)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 84, 32, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#084c5e';
    ctx.font = isAr ? '800 46px Cairo, sans-serif' : '800 42px "JetBrains Mono", monospace';
    ctx.fillText(st.val, bx + sW * 0.5, sy + 64);

    ctx.fillStyle = '#181e2c';
    ctx.font = isAr ? '800 24px Cairo, sans-serif' : '700 20px "Space Grotesk", sans-serif';
    ctx.fillText(st.lbl, bx + sW * 0.5, sy + 124);
  });

  // Studio Quote Strip printed in deep warm espresso ink
  ctx.fillStyle = '#2d2010';
  ctx.font = isAr ? '800 27px Cairo, sans-serif' : '700 23px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const quote = isAr
    ? '«كل براند قوي بيبدأ بتجربة رقمية تخلي العميل يثق ويشتري من أول دقيقة»'
    : '“Every unforgettable brand starts with a digital experience that earns trust in seconds.”';
  const qLines = wrapLines(ctx, quote, usableW - 40);
  qLines.forEach((ln, i) => {
    ctx.fillText(ln, PAGE_W * 0.5, 932 + i * 40);
  });

  // Tactile Page-Turn Cue Box at bottom
  drawRoundedRect(ctx, padX, 1110, usableW, 92, 18);
  ctx.fillStyle = 'rgba(19, 32, 48, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#c89e55';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#f3dba4';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = isAr ? '800 26px Cairo, sans-serif' : '700 22px "Space Grotesk", sans-serif';
  ctx.fillText(
    isAr ? '↶  انزل بالسكرول عشان تقلب الصفحة وتشوف الموبايل التفاعلي' : 'Scroll down to flip the page & open the interactive phone  ↷',
    PAGE_W * 0.5,
    1156
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 2A (Back of the REAL 3D Curling Turning Leaf — revealed on Right page in AR after flipping!):
 * Direct Closing Headline + 3 Fast Steps + Wax/Gold Studio Seal + Copyright!
 */
export function buildPage2ClosingTexture(paperImg, finaleData, footerData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintArchivalPaperBase(ctx, paperImg, isAr ? 'left' : 'right');

  const padX = 96;
  const usableW = PAGE_W - 192;

  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#5c3b0e';
  ctx.font = isAr ? '800 27px Cairo, sans-serif' : '800 22px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(finaleData.tag, isAr ? PAGE_W - padX : padX, 84);

  ctx.fillStyle = '#084c5e';
  ctx.font = '800 28px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('02', isAr ? padX : PAGE_W - padX, 84);

  ctx.strokeStyle = 'rgba(110, 74, 24, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX, 134);
  ctx.lineTo(PAGE_W - padX, 134);
  ctx.stroke();

  // Headline
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillStyle = '#0a0d14';
  ctx.font = isAr ? '800 47px Cairo, sans-serif' : '800 42px Syne, sans-serif';
  let y = 162;
  wrapLines(ctx, finaleData.title, usableW).forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += isAr ? 62 : 52;
  });

  // Crisp High-Contrast Subtitle
  y += 14;
  ctx.fillStyle = '#1b2230';
  ctx.font = isAr ? '700 28px Cairo, sans-serif' : '600 24px "Space Grotesk", sans-serif';
  wrapLines(ctx, finaleData.sub, usableW).forEach((ln) => {
    ctx.fillText(ln, isAr ? PAGE_W - padX : padX, y);
    y += isAr ? 44 : 36;
  });

  // 3 High-Contrast Printed Steps
  y += 34;
  (finaleData.pillars || []).slice(0, 3).forEach((step) => {
    const sh = 158;
    drawRoundedRect(ctx, padX, y, usableW, sh, 18);
    ctx.fillStyle = 'rgba(247, 240, 227, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(122, 84, 32, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const bx = isAr ? PAGE_W - padX - 48 : padX + 48;
    const by = y + 54;
    ctx.beginPath();
    ctx.arc(bx, by, 29, 0, Math.PI * 2);
    ctx.fillStyle = '#084c5e';
    ctx.fill();
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.save();
    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(step.num, bx, by + 1);
    ctx.restore();

    const textEdge = isAr ? PAGE_W - padX - 96 : padX + 96;
    const textMaxW = usableW - 120;

    ctx.textAlign = isAr ? 'right' : 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0a0d14';
    ctx.font = isAr ? '800 30px Cairo, sans-serif' : '800 26px "Space Grotesk", sans-serif';
    ctx.fillText(step.title, textEdge, y + 22);

    ctx.fillStyle = '#1f2636';
    ctx.font = isAr ? '700 24px Cairo, sans-serif' : '600 21px "Space Grotesk", sans-serif';
    wrapLines(ctx, step.desc, textMaxW).slice(0, 2).forEach((ln, li) => {
      ctx.fillText(ln, textEdge, y + 72 + li * 36);
    });

    y += sh + 20;
  });

  // Authentic Studio Gold Seal Emblem
  const sealY = 1095;
  ctx.beginPath();
  ctx.arc(PAGE_W * 0.5, sealY, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#132030';
  ctx.fill();
  ctx.strokeStyle = '#c89e55';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PAGE_W * 0.5, sealY, 52, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243, 219, 164, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f3dba4';
  ctx.font = '800 26px Syne, sans-serif';
  ctx.fillText('AMIR', PAGE_W * 0.5, sealY - 10);
  ctx.fillStyle = '#00e5ff';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText('EST. CAIRO', PAGE_W * 0.5, sealY + 18);
  ctx.restore();

  // Footer
  ctx.fillStyle = '#3b2a14';
  ctx.font = isAr ? '800 22px Cairo, sans-serif' : '700 19px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(`${footerData.rights}  •  ${footerData.location}`, PAGE_W * 0.5, PAGE_H - 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * PAGE 2B (Underlying Page revealed beneath the turning leaf — Left page in AR, Right in EN):
 * Real warm archival cotton paper printed with an architectural phone shadow & frame,
 * onto which the live interactive phone seamlessly docks pixel-for-pixel!
 */
export function buildPage2PhoneUnderlayTexture(paperImg, bookData, lang = 'ar') {
  const c = document.createElement('canvas');
  c.width = PAGE_W;
  c.height = PAGE_H;
  const ctx = c.getContext('2d');
  const isAr = lang === 'ar';

  paintArchivalPaperBase(ctx, paperImg, isAr ? 'right' : 'left');

  const padX = 96;
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';

  // Top folio bar
  ctx.fillStyle = '#5c3b0e';
  ctx.font = isAr ? '800 27px Cairo, sans-serif' : '800 22px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'right' : 'left';
  ctx.fillText(bookData.page2Tag, isAr ? PAGE_W - padX : padX, 84);

  ctx.fillStyle = '#084c5e';
  ctx.font = '800 28px "JetBrains Mono", monospace';
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillText('02', isAr ? padX : PAGE_W - padX, 84);

  ctx.strokeStyle = 'rgba(110, 74, 24, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(padX, 134);
  ctx.lineTo(PAGE_W - padX, 134);
  ctx.stroke();

  // Subtle drop shadow + printed architectural phone outline directly on the ivory paper
  // (looks awesome BOTH mid-curl while turning the page AND framing the live interactive phone!)
  const pw = 660;
  const ph = 1040;
  const px = (PAGE_W - pw) * 0.5;
  const py = 182;

  ctx.save();
  ctx.shadowColor = 'rgba(20, 15, 8, 0.36)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 22;
  drawRoundedRect(ctx, px, py, pw, ph, 64);
  ctx.fillStyle = '#0d1421';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, px, py, pw, ph, 64);
  ctx.strokeStyle = '#c89e55';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Printed fallback screen graphics visible while page is mid-flip
  drawRoundedRect(ctx, px + 26, py + 26, pw - 52, ph - 52, 46);
  ctx.fillStyle = '#09101b';
  ctx.fill();

  drawRoundedRect(ctx, PAGE_W * 0.5 - 76, py + 44, 152, 30, 15);
  ctx.fillStyle = '#000000';
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f3dba4';
  ctx.font = '800 32px Syne, sans-serif';
  ctx.fillText('AMIR DIGITAL STUDIO', PAGE_W * 0.5, py + 220);

  ctx.fillStyle = '#22c55e';
  ctx.font = isAr ? '700 28px Cairo, sans-serif' : '700 24px "Space Grotesk", sans-serif';
  ctx.fillText(isAr ? 'واتساب مباشر • 24/7' : 'Direct WhatsApp • 24/7', PAGE_W * 0.5, py + 276);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
