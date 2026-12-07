// Biscuit, Lighthouse Cat — the painter. One canvas, one night: a lamp room
// over a black sea, a brass lens full of soot, a tabby cat, a ghost keeper,
// a gull with opinions. Everything is drawn in code; no image ever loads.
import { CLOCK_END_LABEL, HOTSPOTS, ITEMS, STEPS, VIEW } from './config.js';
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, lineH, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  const words = s.split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW.width * dpr;
  canvas.height = VIEW.height * dpr;
  ctx.scale(dpr, dpr);

  let hover = null;
  let time = 0;

  function setHover(id) {
    hover = id;
  }

  function drawSky(state, t) {
    const g = ctx.createLinearGradient(0, 64, 0, 480);
    g.addColorStop(0, '#0a1230');
    g.addColorStop(0.6, '#12264d');
    g.addColorStop(1, '#1d3a5f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 64, VIEW.width, 420);
    for (const s of state.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, 64 + s.y * 0.9, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon, low over the sea.
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(1150, 150, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2d3ae';
    ctx.beginPath();
    ctx.arc(1136, 138, 9, 0, Math.PI * 2);
    ctx.arc(1162, 162, 6, 0, Math.PI * 2);
    ctx.fill();
    // Sea: dark bands with a glinting path under the moon.
    ctx.fillStyle = '#0b1c33';
    ctx.fillRect(0, 400, VIEW.width, 84);
    ctx.strokeStyle = 'rgba(190,210,240,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const y = 414 + i * 14;
      ctx.beginPath();
      for (let x = 0; x <= VIEW.width; x += 32) {
        const yy = y + Math.sin(x * 0.02 + t * 1.2 + i * 2) * 3;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // The ship waiting out there, one small light.
    ctx.fillStyle = '#05080f';
    ctx.fillRect(180, 388, 90, 14);
    ctx.fillRect(210, 372, 16, 16);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(218, 380, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRoom(state, t) {
    // Stone wall and wooden floor frame the night.
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(0, 64, VIEW.width, 556);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 100; y < 480; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    for (let y = 100; y < 480; y += 52) {
      for (let x = ((y / 52) % 2) * 60; x < VIEW.width; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 52);
        ctx.stroke();
      }
    }
    // Window cut into the wall: the night outside.
    ctx.save();
    ctx.beginPath();
    ctx.rect(300, 96, 420, 380);
    ctx.clip();
    drawSky(state, t);
    ctx.restore();
    ctx.strokeStyle = '#4a3626';
    ctx.lineWidth = 10;
    ctx.strokeRect(300, 96, 420, 380);
    ctx.beginPath();
    ctx.moveTo(510, 96);
    ctx.lineTo(510, 476);
    ctx.moveTo(300, 286);
    ctx.lineTo(720, 286);
    ctx.stroke();
    // Floor.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 484, VIEW.width, 136);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let x = 0; x < VIEW.width; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 484);
      ctx.lineTo(x, 620);
      ctx.stroke();
    }
  }

  function drawLens(state, t) {
    const h = HOTSPOTS.lens;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const r = 168;
    // Brass housing.
    ctx.fillStyle = '#6b4d1f';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
    ctx.fill();
    // Glass: black with soot, or clear and burning when lit.
    const g = ctx.createRadialGradient(cx - 40, cy - 50, 20, cx, cy, r);
    if (state.lit) {
      g.addColorStop(0, '#fff8d0');
      g.addColorStop(0.5, '#ffd94d');
      g.addColorStop(1, '#c98f1b');
    } else if (state.polished) {
      g.addColorStop(0, '#bcd6ef');
      g.addColorStop(0.6, '#5f87ad');
      g.addColorStop(1, '#2c4a66');
    } else {
      g.addColorStop(0, '#3a332a');
      g.addColorStop(0.6, '#241f18');
      g.addColorStop(1, '#14100c');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Fresnel rings.
    ctx.strokeStyle = state.lit ? 'rgba(255,240,180,0.8)' : 'rgba(200,190,160,0.25)';
    ctx.lineWidth = 3;
    for (const rr2 of [50, 95, 135]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Soot smudges until polished.
    if (!state.polished && !state.lit) {
      ctx.fillStyle = 'rgba(10,8,5,0.55)';
      ctx.beginPath();
      ctx.arc(cx - 60, cy + 40, 46, 0, Math.PI * 2);
      ctx.arc(cx + 70, cy - 50, 38, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy + 90, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    // The beam, when lit: it sweeps the night.
    if (state.lit) {
      const ang = -0.5 + 0.35 * Math.sin(t * 0.6);
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 700, cy + Math.sin(ang) * 700 - 120);
      ctx.lineTo(cx + Math.cos(ang + 0.22) * 700, cy + Math.sin(ang + 0.22) * 700 - 40);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Greta the gull, perched on the brass until the trade.
    if (!state.gullGone) {
      const gx = cx + 95;
      const gy = h.y - 6 + Math.sin(t * 2) * 2;
      ctx.fillStyle = '#eef1f4';
      ctx.beginPath();
      ctx.ellipse(gx, gy, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(gx + 20, gy - 14, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a541';
      ctx.beginPath();
      ctx.moveTo(gx + 28, gy - 16);
      ctx.lineTo(gx + 42, gy - 12);
      ctx.lineTo(gx + 28, gy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.arc(gx + 23, gy - 17, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lamp cabinet lock under the lens.
    ctx.fillStyle = '#3d2c17';
    ctx.fillRect(cx - 70, h.y + h.h - 6, 140, 26);
    ctx.fillStyle = state.key ? '#e8b64c' : '#8a6a2f';
    ctx.beginPath();
    ctx.arc(cx, h.y + h.h + 7, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTable(state, t) {
    const h = HOTSPOTS.tin;
    // Table.
    ctx.fillStyle = '#5d3f24';
    ctx.fillRect(70, 540, 260, 18);
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(86, 558, 14, 62);
    ctx.fillRect(300, 558, 14, 62);
    // Sardine tin, silver, until taken.
    if (!state.sardine) {
      ctx.fillStyle = '#c9d4e6';
      rr(ctx, h.x + 18, h.y + 34, 120, 44, 20);
      ctx.fill();
      ctx.fillStyle = '#9fb0c8';
      rr(ctx, h.x + 18, h.y + 34, 120, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#5d6b80';
      text(ctx, 'SARDINES', h.x + 78, h.y + 62, 'bold 15px sans-serif', '#5d6b80', 'center');
    } else {
      ctx.fillStyle = '#8a94a6';
      rr(ctx, h.x + 18, h.y + 52, 120, 22, 10);
      ctx.fill();
      text(ctx, 'empty tin', h.x + 78, h.y + 96, 'italic 13px sans-serif', '#c9c2b2', 'center');
    }
    // The candle: the one lit thing in the room, and the whole plan.
    const fx = 320;
    const fy = 500;
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(fx, fy, 16, 42);
    const fl = 10 + Math.sin(t * 9) * 2;
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath();
    ctx.ellipse(fx + 8, fy - fl, 6, fl + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(fx + 8, fy - fl + 3, 3, fl * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.arc(fx + 8, fy - 6, 46 + Math.sin(t * 5) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawKeyHook(state) {
    const h = HOTSPOTS.key;
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(h.x + 20, h.y + 8, 110, 120);
    ctx.fillStyle = '#6b4d2f';
    ctx.fillRect(h.x + 20, h.y + 8, 110, 14);
    // Old Tom's coat.
    ctx.fillStyle = '#31435c';
    ctx.beginPath();
    ctx.moveTo(h.x + 34, h.y + 22);
    ctx.lineTo(h.x + 116, h.y + 22);
    ctx.lineTo(h.x + 126, h.y + 128);
    ctx.lineTo(h.x + 24, h.y + 128);
    ctx.closePath();
    ctx.fill();
    // The brass key, hanging — until Biscuit takes it.
    if (!state.key) {
      const kx = h.x + 75;
      const ky = h.y + 62;
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(kx, ky, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(kx, ky + 12);
      ctx.lineTo(kx, ky + 44);
      ctx.moveTo(kx, ky + 34);
      ctx.lineTo(kx + 12, ky + 34);
      ctx.moveTo(kx, ky + 44);
      ctx.lineTo(kx + 12, ky + 44);
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3);
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.arc(kx, ky, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawGhost(state, t) {
    // Old Tom: translucent, capped, bobbing by the window, watching.
    const bob = Math.sin(t * 1.4) * 6;
    const x = 380;
    const y = 330 + bob;
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#cfd8e8';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 90);
    ctx.quadraticCurveTo(x - 40, y - 30, x, y - 46);
    ctx.quadraticCurveTo(x + 40, y - 30, x + 34, y + 90);
    ctx.quadraticCurveTo(x + 17, y + 76, x, y + 90);
    ctx.quadraticCurveTo(x - 17, y + 76, x - 34, y + 90);
    ctx.fill();
    ctx.fillStyle = '#2c3a4d';
    ctx.fillRect(x - 30, y - 62, 60, 12);
    ctx.fillRect(x - 22, y - 78, 44, 18);
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(x - 12, y - 18, 4, 0, Math.PI * 2);
    ctx.arc(x + 12, y - 18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y + 2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
    text(ctx, 'OLD TOM', x, y + 112, 'bold 12px sans-serif', 'rgba(207,216,232,0.8)', 'center');
  }

  function drawCat(state, t) {
    // Biscuit: an orange tabby, sitting, tail curled, watching the lens.
    const x = 600;
    const y = 560;
    const wag = Math.sin(t * 1.8) * 6;
    ctx.fillStyle = '#d97b2e';
    // Tail.
    ctx.strokeStyle = '#d97b2e';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 18);
    ctx.quadraticCurveTo(x - 96, y + 26, x - 88, y - 6 + wag);
    ctx.stroke();
    // Body.
    ctx.beginPath();
    ctx.ellipse(x, y, 56, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#a85a1c';
    ctx.lineWidth = 4;
    for (const sx of [-30, -10, 10, 30]) {
      ctx.beginPath();
      ctx.moveTo(x + sx, y - 34);
      ctx.lineTo(x + sx + 4, y - 8);
      ctx.stroke();
    }
    // Head.
    ctx.fillStyle = '#e08a3a';
    ctx.beginPath();
    ctx.arc(x + 44, y - 44, 30, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(x + 22, y - 64);
    ctx.lineTo(x + 28, y - 88);
    ctx.lineTo(x + 42, y - 68);
    ctx.closePath();
    ctx.moveTo(x + 52, y - 70);
    ctx.lineTo(x + 62, y - 90);
    ctx.lineTo(x + 70, y - 64);
    ctx.closePath();
    ctx.fill();
    // Eyes: green, fixed on the lens.
    ctx.fillStyle = '#7fc24a';
    ctx.beginPath();
    ctx.arc(x + 56, y - 50, 5, 0, Math.PI * 2);
    ctx.arc(x + 70, y - 50, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(x + 57, y - 50, 2, 0, Math.PI * 2);
    ctx.arc(x + 71, y - 50, 2, 0, Math.PI * 2);
    ctx.fill();
    // Nose + whiskers.
    ctx.fillStyle = '#c25a6b';
    ctx.beginPath();
    ctx.moveTo(x + 68, y - 38);
    ctx.lineTo(x + 76, y - 38);
    ctx.lineTo(x + 72, y - 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,230,210,0.8)';
    ctx.lineWidth = 1.5;
    for (const wy of [-42, -36, -30]) {
      ctx.beginPath();
      ctx.moveTo(x + 74, y + wy + 8);
      ctx.lineTo(x + 104, y + wy);
      ctx.stroke();
    }
    text(ctx, 'BISCUIT', x + 10, y + 62, 'bold 12px sans-serif', '#e8c9a0', 'center');
  }

  function drawHotspots(state) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.2);
    for (const h of Object.values(HOTSPOTS)) {
      const active = hover === h.id;
      ctx.save();
      ctx.globalAlpha = active ? 0.95 : 0.55 + pulse * 0.3;
      ctx.strokeStyle = active ? '#ffe98a' : '#e8b64c';
      ctx.lineWidth = active ? 4 : 3;
      ctx.setLineDash([10, 7]);
      rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
      ctx.stroke();
      ctx.restore();
      ctx.setLineDash([]);
      // Label chip.
      const label = h.label;
      ctx.font = 'bold 14px sans-serif';
      const w = ctx.measureText(label).width + 22;
      ctx.fillStyle = active ? '#ffe98a' : 'rgba(20,16,10,0.85)';
      rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 13);
      ctx.fill();
      text(ctx, label, h.x + h.w / 2, h.y - 16, 'bold 14px sans-serif', active ? '#241a08' : '#ffe98a', 'center');
    }
  }

  function drawTopBar(state, clockLabel) {
    ctx.fillStyle = '#171008';
    ctx.fillRect(0, 0, VIEW.width, 64);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(0, 64, VIEW.width, 3);
    text(ctx, 'BISCUIT, LIGHTHOUSE CAT', 20, 40, 'bold 24px sans-serif', '#f2ead8');
    // Clock: the tide at 4:00.
    const urgent = state.clock < 30 && state.screen === SCREEN_PLAY;
    text(ctx, `${clockLabel}  —  TIDE AT ${CLOCK_END_LABEL}`, 640, 40, 'bold 22px sans-serif', urgent ? '#ff7a5e' : '#ffe98a', 'center');
    if (urgent) text(ctx, 'HURRY', 640, 58, 'bold 11px sans-serif', '#ff7a5e', 'center');
    // Checklist: the five steps of borrow-light.
    const done = [
      state.key,
      state.sardine || state.cloth || state.polished || state.lit,
      state.cloth || state.polished || state.lit,
      state.polished || state.lit,
      state.lit,
    ];
    ctx.font = '13px sans-serif';
    STEPS.forEach((s, i) => {
      const y = 16 + i * 10;
      const x = 900;
      ctx.fillStyle = done[i] ? '#7fc24a' : '#8a7f68';
      ctx.fillText(done[i] ? '✓' : '○', x, y + 2);
      ctx.fillStyle = done[i] ? '#cfe8b0' : '#b8ab90';
      ctx.fillText(s.label, x + 16, y + 2);
    });
  }

  function drawBottomBar(state) {
    ctx.fillStyle = '#171008';
    ctx.fillRect(0, 620, VIEW.width, 100);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(0, 620, VIEW.width, 3);
    // Dialogue box.
    ctx.fillStyle = '#241a10';
    rr(ctx, 16, 632, 436, 76, 10);
    ctx.fill();
    ctx.strokeStyle = '#6b4d1f';
    ctx.lineWidth = 2;
    rr(ctx, 16, 632, 436, 76, 10);
    ctx.stroke();
    text(ctx, state.dialogue.speaker, 32, 656, 'bold 13px sans-serif', '#e8b64c');
    wrapText(ctx, `“${state.dialogue.text}”`, 32, 676, 404, 17, '14px sans-serif', '#f2ead8');
    // Inventory strip: two slots, exactly as the brief asks.
    text(ctx, 'INVENTORY', 470, 640, 'bold 12px sans-serif', '#b8ab90');
    for (let i = 0; i < 2; i += 1) {
      const sx = 470 + i * 170;
      const item = state.inventory[i];
      ctx.fillStyle = '#241a10';
      rr(ctx, sx, 646, 150, 56, 10);
      ctx.fill();
      ctx.strokeStyle = item && state.selected === item ? '#ffe98a' : '#6b4d1f';
      ctx.lineWidth = item && state.selected === item ? 3 : 2;
      rr(ctx, sx, 646, 150, 56, 10);
      ctx.stroke();
      if (item) {
        ctx.fillStyle = ITEMS[item].color;
        ctx.beginPath();
        ctx.arc(sx + 26, 674, 12, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, ITEMS[item].name, sx + 46, 679, 'bold 14px sans-serif', '#f2ead8');
      } else {
        text(ctx, '— empty —', sx + 75, 679, 'italic 13px sans-serif', '#8a7f68', 'center');
      }
    }
    // Event feed: the last three things that happened.
    text(ctx, 'THE NIGHT SO FAR', 830, 640, 'bold 12px sans-serif', '#b8ab90');
    ctx.font = '13px sans-serif';
    state.feed.slice(0, 3).forEach((line, i) => {
      ctx.fillStyle = i === 0 ? '#f2ead8' : '#9a8f78';
      const short = line.length > 58 ? `${line.slice(0, 58)}…` : line;
      ctx.fillText(`• ${short}`, 830, 662 + i * 16);
    });
  }

  function drawTitle(state, clockLabel) {
    ctx.fillStyle = 'rgba(5,8,16,0.72)';
    ctx.fillRect(0, 64, VIEW.width, 556);
    text(ctx, 'BISCUIT,', 640, 210, 'bold 72px Georgia, serif', '#ffe98a', 'center');
    text(ctx, 'LIGHTHOUSE CAT', 640, 280, 'bold 44px Georgia, serif', '#f2ead8', 'center');
    text(ctx, 'You are the keeper’s cat. The lamp is dark, the tide comes at 4:00,', 640, 330, '20px sans-serif', '#d8cdb4', 'center');
    text(ctx, 'and the dead keeper cannot climb the stairs. Steal his key. Bribe the', 640, 358, '20px sans-serif', '#d8cdb4', 'center');
    text(ctx, 'gull with a sardine. Polish the lens. Light the lamp.', 640, 386, '20px sans-serif', '#d8cdb4', 'center');
    const blink = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.globalAlpha = blink;
    text(ctx, 'CLICK TO START', 640, 450, 'bold 26px sans-serif', '#ffe98a', 'center');
    ctx.globalAlpha = 1;
    text(ctx, 'Click the glowing hotspots · Carry what you find to the Great Lens · Mind the clock', 640, 500, '15px sans-serif', '#9a8f78', 'center');
  }

  function drawEndBanner(state, clockLabel) {
    const win = state.screen === SCREEN_WIN;
    ctx.fillStyle = win ? 'rgba(10,20,8,0.55)' : 'rgba(10,6,4,0.7)';
    ctx.fillRect(0, 64, VIEW.width, 556);
    if (win) {
      text(ctx, 'THE LAMP IS LIT', 640, 250, 'bold 64px Georgia, serif', '#ffe98a', 'center');
      text(ctx, 'Somewhere out in the dark, a ship turns toward home.', 640, 300, '20px sans-serif', '#f2ead8', 'center');
      const paws = '🐾'.repeat(state.paws) + '·'.repeat(3 - state.paws);
      text(ctx, `${paws}   ${state.paws} of 3 paws — lit with ${Math.ceil(state.clock)}s to spare`, 640, 350, 'bold 20px sans-serif', '#cfe8b0', 'center');
      text(ctx, 'OLD TOM: “About time, Biscuit. The four o’clock tide can wait one more night.”', 640, 400, 'italic 18px sans-serif', '#d8cdb4', 'center');
    } else {
      text(ctx, 'THE TIDE CAME IN', 640, 250, 'bold 64px Georgia, serif', '#ff7a5e', 'center');
      text(ctx, 'The lamp stayed dark. Even ghosts hate this part.', 640, 300, '20px sans-serif', '#f2ead8', 'center');
      text(ctx, 'OLD TOM: “Again, Biscuit. Faster this time. The sardine goes first.”', 640, 350, 'italic 18px sans-serif', '#d8cdb4', 'center');
    }
    const blink = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.globalAlpha = blink;
    text(ctx, 'PRESS R TO PLAY AGAIN', 640, 450, 'bold 22px sans-serif', '#ffe98a', 'center');
    ctx.globalAlpha = 1;
  }

  function draw(state, screen, clockLabel, t) {
    time = t;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#0a0d18';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawRoom(state, t);
    drawTable(state, t);
    drawKeyHook(state);
    drawLens(state, t);
    drawGhost(state, t);
    drawCat(state, t);
    drawTopBar(state, clockLabel);
    if (screen === SCREEN_PLAY) drawHotspots(state);
    drawBottomBar(state);
    if (screen === SCREEN_TITLE) drawTitle(state, clockLabel);
    if (screen === SCREEN_WIN || screen === SCREEN_LOSE) drawEndBanner(state, clockLabel);
  }

  return { draw, setHover };
}
