import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CompanionDecor, CompanionOutfit, LoadAction, LoadEmotion } from '../../types';
import bgSoftBedroom from '../../assets/images/secret_vn_bedroom_1796820180564.jpg';
import bgSoftCorridor from '../../assets/images/secret_vn_corridor_1796820180603.jpg';
import bgSoftRooftop from '../../assets/images/secret_vn_rooftop_1796820181818.jpg';
import bgSoftSunset from '../../assets/images/secret_vn_sunset_1796820181924.jpg';

export type TouchInteractionZone = 'pet_head' | 'poke_cheek' | 'caught_peek' | 'touch_outfit';
type SelfActivity = 'attentive' | 'reading' | 'window_gaze';

interface IrisLayerAsset {
  irisUrl: string;
  scleraUrl: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

interface PreparedSpriteAssets {
  bodyUrl: string;
  leftIris: IrisLayerAsset | null;
  rightIris: IrisLayerAsset | null;
}

const defringedSpriteCache = new Map<string, PreparedSpriteAssets>();

function prepareDefringedSprite(
  src: string,
  leftEyePct: { x: number; y: number },
  rightEyePct: { x: number; y: number }
): Promise<PreparedSpriteAssets> {
  const cached = defringedSpriteCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxH = 1400;
        const scale = img.naturalHeight > maxH ? maxH / img.naturalHeight : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ bodyUrl: src, leftIris: null, rightIris: null });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const d = imageData.data;

        // Carve the eye-socket interior (iris + adjacent cool sclera) cleanly transparent on bodyUrl,
        // and place the movable iris + sclera backdrop strictly BEHIND the eye socket so eyelashes,
        // eyelids, and crossing hair naturally mask the moving eyeball with zero clipping edge.
        const extractAndClearIris = (eyePct: { x: number; y: number }): IrisLayerAsset | null => {
          const cx = Math.round((eyePct.x / 100) * w);
          const cy = Math.round((eyePct.y / 100) * h);
          const rx = Math.max(30, Math.round(w * 0.052));
          const ry = Math.max(18, Math.round(h * 0.024));
          const x0 = Math.max(1, cx - rx);
          const x1 = Math.min(w - 2, cx + rx);
          const y0 = Math.max(1, cy - ry);
          const y1 = Math.min(h - 2, cy + ry);
          const pw = x1 - x0 + 1;
          const ph = y1 - y0 + 1;
          if (pw <= 8 || ph <= 8) return null;

          const isPurpleIrisPixel = (r: number, g: number, b: number, a: number) => {
            if (a < 80) return false;
            const bg = b - g;
            const br = b - r;
            return (bg >= 7 && br >= 3 && b >= 50) || (bg >= 12 && br >= 6);
          };

          const irisMask = new Uint8Array(pw * ph);
          const queueX: number[] = [];
          const queueY: number[] = [];
          const seedRx = Math.max(10, Math.round(w * 0.024));
          const seedRy = Math.max(8, Math.round(h * 0.012));

          for (let yy = Math.max(y0, cy - seedRy); yy <= Math.min(y1, cy + seedRy); yy++) {
            for (let xx = Math.max(x0, cx - seedRx); xx <= Math.min(x1, cx + seedRx); xx++) {
              const si = (yy * w + xx) * 4;
              if (isPurpleIrisPixel(d[si], d[si + 1], d[si + 2], d[si + 3])) {
                const idx = (yy - y0) * pw + (xx - x0);
                if (!irisMask[idx]) {
                  irisMask[idx] = 1;
                  queueX.push(xx);
                  queueY.push(yy);
                }
              }
            }
          }

          let head = 0;
          while (head < queueX.length) {
            const x = queueX[head];
            const y = queueY[head];
            head++;
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = x + dx;
                const ny = y + dy;
                if (nx < x0 || nx > x1 || ny < y0 || ny > y1) continue;
                const idx = (ny - y0) * pw + (nx - x0);
                if (irisMask[idx]) continue;
                const si = (ny * w + nx) * 4;
                if (isPurpleIrisPixel(d[si], d[si + 1], d[si + 2], d[si + 3])) {
                  irisMask[idx] = 1;
                  queueX.push(nx);
                  queueY.push(ny);
                }
              }
            }
          }

          if (queueX.length < 12) return null;

          // Fill enclosed interior pupil/catchlight dots completely surrounded by purple iris
          const outside = new Uint8Array(pw * ph);
          const outQ: number[] = [];
          const pushBorder = (lx: number, ly: number) => {
            const idx = ly * pw + lx;
            if (!irisMask[idx] && !outside[idx]) {
              outside[idx] = 1;
              outQ.push(idx);
            }
          };
          for (let lx = 0; lx < pw; lx++) {
            pushBorder(lx, 0);
            pushBorder(lx, ph - 1);
          }
          for (let ly = 0; ly < ph; ly++) {
            pushBorder(0, ly);
            pushBorder(pw - 1, ly);
          }
          let outHead = 0;
          while (outHead < outQ.length) {
            const cur = outQ[outHead++];
            const lx = cur % pw;
            const ly = (cur - lx) / pw;
            const nbs = [
              lx > 0 ? cur - 1 : -1,
              lx + 1 < pw ? cur + 1 : -1,
              ly > 0 ? cur - pw : -1,
              ly + 1 < ph ? cur + pw : -1,
            ];
            for (const nb of nbs) {
              if (nb >= 0 && !irisMask[nb] && !outside[nb]) {
                outside[nb] = 1;
                outQ.push(nb);
              }
            }
          }
          for (let i = 0; i < irisMask.length; i++) {
            if (!outside[i]) irisMask[i] = 1;
          }

          // Compute tight iris bounding box and snapshot patch RGB
          let iMinX = pw;
          let iMaxX = 0;
          let iMinY = ph;
          let iMaxY = 0;
          const origStrip = new Uint8ClampedArray(pw * ph * 4);
          for (let ly = 0; ly < ph; ly++) {
            const yy = y0 + ly;
            for (let lx = 0; lx < pw; lx++) {
              const xx = x0 + lx;
              const idx = ly * pw + lx;
              const oi = idx * 4;
              const si = (yy * w + xx) * 4;
              origStrip[oi] = d[si];
              origStrip[oi + 1] = d[si + 1];
              origStrip[oi + 2] = d[si + 2];
              origStrip[oi + 3] = d[si + 3];
              if (irisMask[idx]) {
                if (lx < iMinX) iMinX = lx;
                if (lx > iMaxX) iMaxX = lx;
                if (ly < iMinY) iMinY = ly;
                if (ly > iMaxY) iMaxY = ly;
              }
            }
          }

          // Flood-fill socketMask starting from irisMask through cool white sclera ONLY,
          // strictly blocked by upper/lower eyelashes (lum < 182) and warm skin (r - b > 8)
          const socketMask = new Uint8Array(irisMask);
          const sQueue: number[] = [];
          for (let i = 0; i < socketMask.length; i++) {
            if (socketMask[i]) sQueue.push(i);
          }
          const boundMinX = Math.max(1, iMinX - Math.round(pw * 0.34));
          const boundMaxX = Math.min(pw - 2, iMaxX + Math.round(pw * 0.34));
          const boundMinY = Math.max(1, iMinY - 2);
          const boundMaxY = Math.min(ph - 2, iMaxY + 2);

          const isScleraPixel = (oi: number) => {
            const r = origStrip[oi];
            const g = origStrip[oi + 1];
            const b = origStrip[oi + 2];
            const a = origStrip[oi + 3];
            if (a < 180) return false;
            const lum = (r + g + b) / 3;
            const spread = Math.max(r, g, b) - Math.min(r, g, b);
            return lum >= 184 && spread <= 30 && r - b <= 8;
          };

          let sHead = 0;
          while (sHead < sQueue.length) {
            const cur = sQueue[sHead++];
            const lx = cur % pw;
            const ly = (cur - lx) / pw;
            const dirs = [-1, 1, -pw, pw];
            for (const step of dirs) {
              const nb = cur + step;
              if (nb < 0 || nb >= pw * ph || socketMask[nb]) continue;
              const nx = nb % pw;
              const ny = (nb - nx) / pw;
              if (nx < boundMinX || nx > boundMaxX || ny < boundMinY || ny > boundMaxY) continue;
              if (isScleraPixel(nb * 4)) {
                socketMask[nb] = 1;
                sQueue.push(nb);
              }
            }
          }

          // Sample average sclera tone from socket sclera pixels
          let scR = 0;
          let scG = 0;
          let scB = 0;
          let scN = 0;
          for (let i = 0; i < socketMask.length; i++) {
            if (socketMask[i] && !irisMask[i]) {
              const oi = i * 4;
              scR += origStrip[oi];
              scG += origStrip[oi + 1];
              scB += origStrip[oi + 2];
              scN++;
            }
          }
          const avgR = scN > 0 ? Math.round(scR / scN) : 244;
          const avgG = scN > 0 ? Math.round(scG / scN) : 241;
          const avgB = scN > 0 ? Math.round(scB / scN) : 246;

          const irisCanvas = document.createElement('canvas');
          irisCanvas.width = pw;
          irisCanvas.height = ph;
          const ictx = irisCanvas.getContext('2d');
          const scleraCanvas = document.createElement('canvas');
          scleraCanvas.width = pw;
          scleraCanvas.height = ph;
          const sctx = scleraCanvas.getContext('2d');
          if (!ictx || !sctx) return null;

          const irisImg = ictx.createImageData(pw, ph);
          const scleraImg = sctx.createImageData(pw, ph);
          const id = irisImg.data;
          const sd = scleraImg.data;

          // Record topmost iris row per column so we can extend the iris 5px upward behind
          // the opaque upper eyelid on bodyUrl (z-10), preventing any horizontal gap/separation.
          const minIrisYPerCol = new Int32Array(pw).fill(-1);
          for (let lx = 0; lx < pw; lx++) {
            for (let ly = 0; ly < ph; ly++) {
              if (irisMask[ly * pw + lx]) {
                minIrisYPerCol[lx] = ly;
                break;
              }
            }
          }

          // Build clean dilated sclera backdrop strictly localized behind the eye socket
          const padR = 7;
          for (let ly = 0; ly < ph; ly++) {
            for (let lx = 0; lx < pw; lx++) {
              const idx = ly * pw + lx;
              const oi = idx * 4;
              const topIrisY = minIrisYPerCol[lx];
              if (irisMask[idx]) {
                id[oi] = origStrip[oi];
                id[oi + 1] = origStrip[oi + 1];
                id[oi + 2] = origStrip[oi + 2];
                id[oi + 3] = origStrip[oi + 3];
              } else if (topIrisY > 0 && ly >= Math.max(0, topIrisY - 5) && ly < topIrisY) {
                // Seamlessly tuck upper iris edge behind upper eyelid & lashes
                const topOi = (topIrisY * pw + lx) * 4;
                id[oi] = Math.round(origStrip[topOi] * 0.88);
                id[oi + 1] = Math.round(origStrip[topOi + 1] * 0.88);
                id[oi + 2] = Math.round(origStrip[topOi + 2] * 0.88);
                id[oi + 3] = 255;
              } else if (
                lx >= iMinX - 1 &&
                lx <= iMaxX + 1 &&
                ly >= iMinY &&
                ly <= iMaxY
              ) {
                // Fill any narrow hair strand gap bisecting the iris so horizontal movement never reveals a gap behind hair
                let leftColor: [number, number, number] | null = null;
                let rightColor: [number, number, number] | null = null;
                for (let k = 1; k <= 4 && lx - k >= 0; k++) {
                  const nIdx = ly * pw + (lx - k);
                  if (irisMask[nIdx]) {
                    const ni = nIdx * 4;
                    leftColor = [origStrip[ni], origStrip[ni + 1], origStrip[ni + 2]];
                    break;
                  }
                }
                for (let k = 1; k <= 4 && lx + k < pw; k++) {
                  const nIdx = ly * pw + (lx + k);
                  if (irisMask[nIdx]) {
                    const ni = nIdx * 4;
                    rightColor = [origStrip[ni], origStrip[ni + 1], origStrip[ni + 2]];
                    break;
                  }
                }
                if (leftColor && rightColor) {
                  id[oi] = Math.round((leftColor[0] + rightColor[0]) / 2);
                  id[oi + 1] = Math.round((leftColor[1] + rightColor[1]) / 2);
                  id[oi + 2] = Math.round((leftColor[2] + rightColor[2]) / 2);
                  id[oi + 3] = 255;
                }
              }

              // Check if within dilated socket area for localized sclera backing
              let nearSocket = socketMask[idx] === 1;
              if (!nearSocket) {
                outer: for (let dy = -padR; dy <= padR; dy += 2) {
                  const ny = ly + dy;
                  if (ny < 0 || ny >= ph) continue;
                  for (let dx = -padR; dx <= padR; dx += 2) {
                    const nx = lx + dx;
                    if (nx < 0 || nx >= pw) continue;
                    if (socketMask[ny * pw + nx]) {
                      nearSocket = true;
                      break outer;
                    }
                  }
                }
              }
              if (nearSocket) {
                sd[oi] = avgR;
                sd[oi + 1] = avgG;
                sd[oi + 2] = avgB;
                sd[oi + 3] = 255;
              }
            }
          }

          // Punch socketMask transparent on bodyUrl while keeping upper eyelid edges 100% opaque
          // so the moving iris stays tucked flush beneath the upper eyelid with zero separation.
          for (let ly = 0; ly < ph; ly++) {
            const yy = y0 + ly;
            for (let lx = 0; lx < pw; lx++) {
              const xx = x0 + lx;
              const idx = ly * pw + lx;
              const si = (yy * w + xx) * 4;
              if (socketMask[idx]) {
                d[si + 3] = 0;
              }
            }
          }

          ictx.putImageData(irisImg, 0, 0);
          sctx.putImageData(scleraImg, 0, 0);
          return {
            irisUrl: irisCanvas.toDataURL('image/png'),
            scleraUrl: scleraCanvas.toDataURL('image/png'),
            leftPct: (x0 / w) * 100,
            topPct: (y0 / h) * 100,
            widthPct: (pw / w) * 100,
            heightPct: (ph / h) * 100,
          };
        };

        const leftIris = extractAndClearIris(leftEyePct);
        const rightIris = extractAndClearIris(rightEyePct);

        const isNearWhite = (r: number, g: number, b: number, minLum: number, maxSpread = 36) => {
          const mx = Math.max(r, g, b);
          const mn = Math.min(r, g, b);
          return mn >= minLum && mx - mn <= maxSpread;
        };

        // Pass 1: clean faint semi-transparent white halo pixels & un-premultiply white matte
        for (let i = 0; i < d.length; i += 4) {
          const a = d[i + 3];
          if (a === 0) continue;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          if (a < 246) {
            if (isNearWhite(r, g, b, 165, 48)) {
              d[i + 3] = a < 175 ? 0 : Math.round((a - 175) * 0.35);
            } else {
              const af = a / 255;
              d[i] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - af)) / af)));
              d[i + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - af)) / af)));
              d[i + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - af)) / af)));
              if (a < 54) d[i + 3] = 0;
            }
          }
        }

        // Protect ONLY the core eye/brow/nose/mouth rectangle (never chin/neck/hair tips below y=21.2%)
        const faceTopY = Math.round(h * 0.13);
        const faceBotY = Math.round(h * 0.212);
        const faceLeftX = Math.round(w * 0.415);
        const faceRightX = Math.round(w * 0.585);
        const hairZoneBotY = Math.round(h * 0.44);

        // Pass 1B: Remove trapped opaque neutral-white pockets sandwiched between hair/neck outlines (y 18%..34%)
        const pocketStartY = Math.round(h * 0.175);
        const pocketEndY = Math.round(h * 0.34);
        const pocketStartX = Math.round(w * 0.34);
        const pocketEndX = Math.round(w * 0.66);
        const alphaPre = new Uint8ClampedArray(w * h);
        for (let p = 0; p < w * h; p++) alphaPre[p] = d[p * 4 + 3];

        for (let y = pocketStartY; y < pocketEndY; y++) {
          const row = y * w;
          for (let x = pocketStartX; x < pocketEndX; x++) {
            if (y >= faceTopY && y <= faceBotY && x >= faceLeftX && x <= faceRightX) continue;
            const p = row + x;
            if (alphaPre[p] === 0) continue;
            const idx = p * 4;
            const r = d[idx];
            const g = d[idx + 1];
            const b = d[idx + 2];
            const mx = Math.max(r, g, b);
            const mn = Math.min(r, g, b);
            const spread = mx - mn;
            // Neutral bright white/off-white (Load skin has r-b >= 8..16, while background matte pockets have spread <= 10)
            if (mn >= 218 && spread <= 10) {
              let hasNearDarkOrEmpty = false;
              for (let dy = -3; dy <= 3 && !hasNearDarkOrEmpty; dy++) {
                const ny = y + dy;
                if (ny < 0 || ny >= h) continue;
                for (let dx = -3; dx <= 3; dx++) {
                  const nx = x + dx;
                  if (nx < 0 || nx >= w) continue;
                  const np = ny * w + nx;
                  if (alphaPre[np] < 80) {
                    hasNearDarkOrEmpty = true;
                    break;
                  }
                  const ni = np * 4;
                  const nLum = (d[ni] + d[ni + 1] + d[ni + 2]) / 3;
                  if (nLum < 120 && alphaPre[np] > 180) {
                    hasNearDarkOrEmpty = true;
                    break;
                  }
                }
              }
              if (hasNearDarkOrEmpty) {
                d[idx + 3] = 0;
              }
            }
          }
        }

        // Pass 2: 4-ring perimeter shave for hard opaque white/light-grey cutout rims touching alpha=0
        const alphaSnap = new Uint8ClampedArray(w * h);
        for (let ring = 0; ring < 4; ring++) {
          for (let p = 0; p < w * h; p++) alphaSnap[p] = d[p * 4 + 3];
          const baseMinLum = ring === 0 ? 155 : ring === 1 ? 174 : ring === 2 ? 190 : 206;
          for (let y = 1; y < h - 1; y++) {
            const row = y * w;
            const inUpperZone = y < hairZoneBotY;
            for (let x = 1; x < w - 1; x++) {
              const inFace = y >= faceTopY && y <= faceBotY && x >= faceLeftX && x <= faceRightX;
              if (inFace) continue;
              const p = row + x;
              const a = alphaSnap[p];
              if (a === 0) continue;
              const touchesTransparent =
                alphaSnap[p - 1] < 48 ||
                alphaSnap[p + 1] < 48 ||
                alphaSnap[p - w] < 48 ||
                alphaSnap[p + w] < 48 ||
                alphaSnap[p - w - 1] < 48 ||
                alphaSnap[p - w + 1] < 48 ||
                alphaSnap[p + w - 1] < 48 ||
                alphaSnap[p + w + 1] < 48;
              if (!touchesTransparent) continue;
              const idx = p * 4;
              const r = d[idx];
              const g = d[idx + 1];
              const b = d[idx + 2];
              const mx = Math.max(r, g, b);
              const mn = Math.min(r, g, b);
              // Keep warm interior skin tones intact when deep inside neck, strip neutral bright rim aggressively
              const inNeckSkinBand = y >= faceBotY && y <= Math.round(h * 0.30) && x >= Math.round(w * 0.445) && x <= Math.round(w * 0.555);
              const maxAllowedSpread = inNeckSkinBand ? 12 : 42;
              const minLum = inUpperZone && ring < 3 ? baseMinLum - 12 : baseMinLum;
              if (mn >= minLum && mx - mn <= maxAllowedSpread) {
                d[idx + 3] = ring < 3 ? 0 : Math.round(a * 0.14);
              }
            }
          }
        }

        // Pass 3: deep hair & neck-gap decontamination against dark ink lines
        for (let p = 0; p < w * h; p++) alphaSnap[p] = d[p * 4 + 3];
        for (let y = 2; y < hairZoneBotY - 2; y++) {
          const row = y * w;
          for (let x = 2; x < w - 2; x++) {
            if (y >= faceTopY && y <= faceBotY && x >= faceLeftX && x <= faceRightX) continue;
            const p = row + x;
            const a = alphaSnap[p];
            if (a === 0) continue;
            const idx = p * 4;
            const r = d[idx];
            const g = d[idx + 1];
            const b = d[idx + 2];
            if (!isNearWhite(r, g, b, 140, 26)) continue;
            const nearTrans =
              alphaSnap[p - 1] < 160 ||
              alphaSnap[p + 1] < 160 ||
              alphaSnap[p - w] < 160 ||
              alphaSnap[p + w] < 160 ||
              alphaSnap[p - 2] < 110 ||
              alphaSnap[p + 2] < 110 ||
              alphaSnap[p - 2 * w] < 110 ||
              alphaSnap[p + 2 * w] < 110;
            let darkR = 0;
            let darkG = 0;
            let darkB = 0;
            let darkCount = 0;
            const offsets = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1, -2, 2, -2 * w, 2 * w];
            for (const off of offsets) {
              const np = p + off;
              if (alphaSnap[np] > 195) {
                const ni = np * 4;
                const nLum = (d[ni] + d[ni + 1] + d[ni + 2]) / 3;
                if (nLum < 128) {
                  darkR += d[ni];
                  darkG += d[ni + 1];
                  darkB += d[ni + 2];
                  darkCount++;
                }
              }
            }
            const spread = Math.max(r, g, b) - Math.min(r, g, b);
            if (nearTrans && (darkCount >= 1 || Math.min(r, g, b) > 184)) {
              if (Math.min(r, g, b) > 190 || spread <= 12) {
                d[idx + 3] = 0;
              } else if (darkCount > 0) {
                d[idx] = Math.round(darkR / darkCount);
                d[idx + 1] = Math.round(darkG / darkCount);
                d[idx + 2] = Math.round(darkB / darkCount);
                d[idx + 3] = Math.round(a * 0.4);
              }
            } else if (darkCount >= 3 && Math.min(r, g, b) > 176 && spread <= 12) {
              d[idx + 3] = 0;
            }
          }
        }

        // Pass 4 (2 rounds): blend remaining 1-2px bright silhouette rim cleanly into dark outline ink
        for (let pass = 0; pass < 2; pass++) {
          for (let p = 0; p < w * h; p++) alphaSnap[p] = d[p * 4 + 3];
          for (let y = 1; y < h - 1; y++) {
            const row = y * w;
            for (let x = 1; x < w - 1; x++) {
              const inFace = y >= faceTopY && y <= faceBotY && x >= faceLeftX && x <= faceRightX;
              if (inFace) continue;
              const p = row + x;
              const a = alphaSnap[p];
              if (a === 0) continue;
              const touchesEmpty =
                alphaSnap[p - 1] < 48 ||
                alphaSnap[p + 1] < 48 ||
                alphaSnap[p - w] < 48 ||
                alphaSnap[p + w] < 48;
              if (!touchesEmpty) continue;
              const idx = p * 4;
              const lum = (d[idx] + d[idx + 1] + d[idx + 2]) / 3;
              const spread = Math.max(d[idx], d[idx + 1], d[idx + 2]) - Math.min(d[idx], d[idx + 1], d[idx + 2]);
              if (lum > 118) {
                let darkR = 0;
                let darkG = 0;
                let darkB = 0;
                let count = 0;
                const nbs = [p - 1, p + 1, p - w, p + w, p - w - 1, p - w + 1, p + w - 1, p + w + 1];
                for (const nb of nbs) {
                  if (alphaSnap[nb] > 200) {
                    const ni = nb * 4;
                    const nLum = (d[ni] + d[ni + 1] + d[ni + 2]) / 3;
                    if (nLum < 138) {
                      darkR += d[ni];
                      darkG += d[ni + 1];
                      darkB += d[ni + 2];
                      count++;
                    }
                  }
                }
                if (count > 0 && (spread <= 18 || lum > 155)) {
                  d[idx] = Math.round(darkR / count);
                  d[idx + 1] = Math.round(darkG / count);
                  d[idx + 2] = Math.round(darkB / count);
                  d[idx + 3] = Math.round(a * 0.38);
                } else if (y < hairZoneBotY && lum > 172 && spread <= 14) {
                  d[idx + 3] = 0;
                }
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const prepared: PreparedSpriteAssets = {
          bodyUrl: canvas.toDataURL('image/png'),
          leftIris,
          rightIris,
        };
        defringedSpriteCache.set(src, prepared);
        resolve(prepared);
      } catch {
        resolve({ bodyUrl: src, leftIris: null, rightIris: null });
      }
    };
    img.onerror = () => resolve({ bodyUrl: src, leftIris: null, rightIris: null });
    img.src = src;
  });
}

interface OutfitCalibration {
  id: CompanionOutfit;
  label: string;
  src: string;
  aspectRatio: number;
  leftEye: { x: number; y: number };
  rightEye: { x: number; y: number };
  mouth: { x: number; y: number; w: number; angle: number };
  skinLipHex: string;
  hasNativeSmile: boolean;
}

export const OUTFIT_CONFIG: Record<CompanionOutfit, OutfitCalibration> = {
  casual: {
    id: 'casual',
    label: '宽松服',
    src: '/assets/sprites/load_casual.png',
    aspectRatio: 1170 / 2102,
    leftEye: { x: 44.23, y: 15.7 },
    rightEye: { x: 54.66, y: 14.77 },
    mouth: { x: 50.45, y: 20.54, w: 3.45, angle: -4.5 },
    skinLipHex: '#F1EDE5',
    hasNativeSmile: false,
  },
  uniform: {
    id: 'uniform',
    label: '校服',
    src: '/assets/sprites/load_uniform.png',
    aspectRatio: 1174 / 2148,
    leftEye: { x: 44.21, y: 16.9 },
    rightEye: { x: 54.73, y: 16.01 },
    mouth: { x: 50.55, y: 21.56, w: 3.55, angle: -4.5 },
    skinLipHex: '#EFECE3',
    hasNativeSmile: false,
  },
  outing: {
    id: 'outing',
    label: '出门服',
    src: '/assets/sprites/load_outing.png',
    aspectRatio: 1180 / 2133,
    leftEye: { x: 44.07, y: 16.13 },
    rightEye: { x: 54.53, y: 15.24 },
    mouth: { x: 50.3, y: 20.6, w: 4.3, angle: -5.2 },
    skinLipHex: '#EFEBE3',
    hasNativeSmile: true,
  },
};

export const DECOR_OPTIONS: Array<{ id: CompanionDecor; label: string }> = [
  { id: 'pure_black', label: '黑白渐变' },
  { id: 'bedroom_quiet', label: '暮色卧室' },
  { id: 'rooftop_corridor', label: '长廊' },
  { id: 'sunlit_overpass', label: '天台' },
  { id: 'sunset_slope', label: '夕阳' },
];

export function normalizeCompanionDecor(decor?: CompanionDecor): CompanionDecor {
  switch (decor) {
    case 'pure_black':
    case 'home_kt1':
    case 'window_tea':
    case 'street_dusk':
    case 'night_kt1':
      return 'pure_black';
    case 'bedroom_quiet':
    case 'student_desk':
      return 'bedroom_quiet';
    case 'rooftop_corridor':
    case 'minimal':
      return 'rooftop_corridor';
    case 'sunlit_overpass':
      return 'sunlit_overpass';
    case 'sunset_slope':
      return 'sunset_slope';
    default:
      return 'pure_black';
  }
}

const DECOR_IMAGE_MAP: Record<
  'bedroom_quiet' | 'rooftop_corridor' | 'sunlit_overpass' | 'sunset_slope',
  string
> = {
  bedroom_quiet: bgSoftBedroom,
  rooftop_corridor: bgSoftCorridor,
  sunlit_overpass: bgSoftRooftop,
  sunset_slope: bgSoftSunset,
};

interface LoadLive2DStageProps {
  outfit: CompanionOutfit;
  decor: CompanionDecor;
  emotion: LoadEmotion;
  action: LoadAction;
  actionSeq: number;
  isTypingByUser: boolean;
  isCharacterSpeaking: boolean;
  characterName: string;
  cameraMonitorEnabled?: boolean;
  onCameraSnapshot?: (base64Jpeg: string) => void;
  onInteract: (zone: TouchInteractionZone) => void;
}

const DecoratedBackdrop: React.FC<{ decor: CompanionDecor }> = ({ decor }) => {
  const normalized = normalizeCompanionDecor(decor);
  if (normalized === 'pure_black') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #ffffff 0%, #f4f4f4 10%, #d2d2d2 30%, #969696 54%, #525252 78%, #1c1c1c 94%, #0d0d0d 100%)',
        }}
      />
    );
  }

  const imgSrc =
    DECOR_IMAGE_MAP[
      normalized as 'bedroom_quiet' | 'rooftop_corridor' | 'sunlit_overpass' | 'sunset_slope'
    ] || bgSoftBedroom;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-stone-100">
      <img
        src={imgSrc}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center scale-[1.02]"
      />
    </div>
  );
};

export const LoadLive2DStage: React.FC<LoadLive2DStageProps> = ({
  outfit,
  decor,
  emotion,
  action,
  actionSeq,
  isTypingByUser,
  isCharacterSpeaking,
  characterName,
  cameraMonitorEnabled = true,
  onCameraSnapshot,
  onInteract,
}) => {
  const cal = OUTFIT_CONFIG[outfit];

  const bodyRigRef = useRef<HTMLDivElement>(null);
  const headAnchorRef = useRef<HTMLDivElement>(null);
  const leftIrisRef = useRef<HTMLImageElement>(null);
  const rightIrisRef = useRef<HTMLImageElement>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });

  const [localEmotionOverride, setLocalEmotionOverride] = useState<LoadEmotion | null>(null);
  const [selfActivity, setSelfActivity] = useState<SelfActivity>('attentive');
  const [showPatWarmth, setShowPatWarmth] = useState(false);
  const [cleanSprites, setCleanSprites] = useState<Record<string, PreparedSpriteAssets>>({});

  useLayoutEffect(() => {
    if (bodyRigRef.current) {
      bodyRigRef.current.style.transform = 'translate3d(-12px, 0px, 0) rotate(0deg) scale(1)';
    }
  }, []);

  // Preload & defringe 3 clean reference sprites + extract crisp eye irises
  useEffect(() => {
    let active = true;
    (Object.values(OUTFIT_CONFIG) as OutfitCalibration[]).forEach((item) => {
      void prepareDefringedSprite(item.src, item.leftEye, item.rightEye).then((prepared) => {
        if (!active) return;
        setCleanSprites((prev) =>
          prev[item.src]?.bodyUrl === prepared.bodyUrl ? prev : { ...prev, [item.src]: prepared }
        );
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const phys = useRef({
    pointerX: 0,
    pointerY: 0,
    camGazeX: 0,
    camGazeY: 0,
    camActive: false,
    smoothGazeX: 0,
    smoothGazeY: 0,
    smoothX: 0,
    smoothY: 0,
    curX: -12,
    curY: 0,
    curTilt: 0,
    curScale: 1,
    prevTimeMs: 0,
    targetDipY: 0,
    targetTilt: 0,
    targetPushX: 0,
    lastUserActivityAt: Date.now(),
    isPetting: false,
    petZone: null as TouchInteractionZone | null,
    currentAction: 'none' as LoadAction,
    actionStartMs: 0,
    isSpeaking: false,
    activeEmotion: 'gentle_peek' as LoadEmotion,
    selfActivity: 'attentive' as SelfActivity,
    isTyping: false,
  });

  const activeEmotion: LoadEmotion = localEmotionOverride || emotion;
  phys.current.activeEmotion = activeEmotion;
  phys.current.selfActivity = selfActivity;
  phys.current.isTyping = isTypingByUser;

  const onSnapshotRef = useRef(onCameraSnapshot);
  onSnapshotRef.current = onCameraSnapshot;

  // Live Camera Sight Tracking & Optional Monitoring (ONLY active when cameraMonitorEnabled is true)
  useEffect(() => {
    if (!cameraMonitorEnabled) {
      phys.current.camActive = false;
      phys.current.camGazeX = 0;
      phys.current.camGazeY = 0;
      return;
    }

    let cancelled = false;
    let activeStream: MediaStream | null = null;
    let pollTimer: number | null = null;
    let lastSnapAt = 0;

    const startCameraTracking = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: 'user' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        activeStream = stream;
        const video = document.createElement('video');
        video.muted = true;
        video.playsInline = true;
        video.srcObject = stream;
        await video.play().catch(() => {});

        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 24;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        const snapCanvas = document.createElement('canvas');
        snapCanvas.width = 320;
        snapCanvas.height = 240;
        const snapCtx = snapCanvas.getContext('2d');

        phys.current.camActive = true;
        pollTimer = window.setInterval(() => {
          if (cancelled || video.readyState < 2) return;
          ctx.drawImage(video, 0, 0, 32, 24);
          const data = ctx.getImageData(0, 0, 32, 24).data;
          let sumX = 0;
          let sumY = 0;
          let totalW = 0;
          for (let y = 0; y < 24; y++) {
            for (let x = 0; x < 32; x++) {
              const i = (y * 32 + x) * 4;
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              const skinScore = r > g && g > b * 0.85 ? 1.5 : 1.0;
              const w = lum > 65 ? (lum / 255) * skinScore : 0;
              if (w > 0) {
                sumX += x * w;
                sumY += y * w;
                totalW += w;
              }
            }
          }
          if (totalW > 10) {
            const cx = sumX / totalW;
            const cy = sumY / totalW;
            const nx = Math.max(-1, Math.min(1, (16 - cx) / 10));
            const ny = Math.max(-1, Math.min(1, (cy - 12) / 8));
            phys.current.camGazeX = nx;
            phys.current.camGazeY = ny;
          }

          if (onSnapshotRef.current && snapCtx && Date.now() - lastSnapAt > 18000) {
            lastSnapAt = Date.now();
            snapCtx.drawImage(video, 0, 0, 320, 240);
            const dataUrl = snapCanvas.toDataURL('image/jpeg', 0.65);
            const b64 = dataUrl.split(',')[1] || '';
            if (b64) onSnapshotRef.current(b64);
          }
        }, 120);
      } catch {
        phys.current.camActive = false;
      }
    };

    void startCameraTracking();
    return () => {
      cancelled = true;
      phys.current.camActive = false;
      if (pollTimer) window.clearInterval(pollTimer);
      if (activeStream) activeStream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraMonitorEnabled]);

  useEffect(() => {
    if (isTypingByUser || isCharacterSpeaking) {
      phys.current.lastUserActivityAt = Date.now();
      setSelfActivity('attentive');
    }
  }, [isTypingByUser, isCharacterSpeaking]);

  useEffect(() => {
    phys.current.isSpeaking = isCharacterSpeaking;
  }, [isCharacterSpeaking]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const p = phys.current;
      if (p.isSpeaking || p.isTyping || p.isPetting || p.currentAction !== 'none') return;
      const idleSec = (Date.now() - p.lastUserActivityAt) / 1000;
      if (idleSec < 7) {
        setSelfActivity('attentive');
        return;
      }
      const pool: SelfActivity[] = ['reading', 'window_gaze', 'attentive'];
      setSelfActivity((prev) => {
        const candidates = pool.filter((item) => item !== prev);
        return candidates[Math.floor(Math.random() * candidates.length)];
      });
    }, 7600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!action || action === 'none') return;
    phys.current.currentAction = action;
    phys.current.actionStartMs = performance.now();
    if (action === 'read_notes') setSelfActivity('reading');
    else if (action === 'window_gaze') setSelfActivity('window_gaze');
    else setSelfActivity('attentive');

    if (action === 'pat_head') {
      setShowPatWarmth(true);
    }
    const duration =
      action === 'stretch' ? 3200 : action === 'pat_head' ? 2600 : action === 'read_notes' ? 3000 : 2400;
    const t = window.setTimeout(() => {
      if (phys.current.currentAction === action) {
        phys.current.currentAction = 'none';
      }
      setShowPatWarmth(false);
    }, duration);
    return () => clearTimeout(t);
  }, [action, actionSeq]);

  // Smooth 60fps damped Live2D body sway + camera/pointer pupil gaze (ZERO blinking & ZERO mouth-flapping)
  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();
    phys.current.prevTimeMs = startTime;

    const tick = (now: number) => {
      const p = phys.current;
      const frameDt = Math.max(0.004, Math.min(0.045, (now - p.prevTimeMs) / 1000));
      p.prevTimeMs = now;
      const t = (now - startTime) / 1000;

      const pointerLerp = 1 - Math.exp(-5.0 * frameDt);
      p.smoothX += (p.pointerX - p.smoothX) * pointerLerp;
      p.smoothY += (p.pointerY - p.smoothY) * pointerLerp;

      const rawGazeX = p.camActive ? p.camGazeX * 0.72 + p.smoothX * 0.28 : p.smoothX;
      const rawGazeY = p.camActive ? p.camGazeY * 0.72 + p.smoothY * 0.28 : p.smoothY;
      const gazeLerp = 1 - Math.exp(-7.5 * frameDt);
      p.smoothGazeX += (rawGazeX - p.smoothGazeX) * gazeLerp;
      p.smoothGazeY += (rawGazeY - p.smoothGazeY) * gazeLerp;

      // Keep body near-still while eyeballs smoothly look left & right
      const idleBreathY = Math.sin(t * 1.05) * 0.14;
      let targetX = -12 + p.targetPushX * 0.05;
      let targetY = idleBreathY + p.targetDipY * 0.06;
      let targetTilt = p.targetTilt * 0.04;
      let targetScale = 1;

      if (p.currentAction !== 'none') {
        const dt = (now - p.actionStartMs) / 1000;
        if (p.currentAction === 'stretch') {
          const env = Math.sin(Math.min(1, dt / 3.2) * Math.PI);
          targetY += -0.35 * env;
        } else if (p.currentAction === 'pat_head') {
          const env = Math.sin(Math.min(1, dt / 2.6) * Math.PI);
          targetY += -0.25 * env;
        } else if (p.currentAction === 'lean_in') {
          const env = Math.sin(Math.min(1, dt / 2.4) * Math.PI);
          targetScale += 0.002 * env;
        } else if (p.currentAction === 'head_tilt') {
          const env = Math.sin(Math.min(1, dt / 2.4) * Math.PI);
          targetTilt += 0.16 * env;
        }
      }

      const bodyEase = 1 - Math.exp(-6.0 * frameDt);
      p.curX += (targetX - p.curX) * bodyEase;
      p.curY += (targetY - p.curY) * bodyEase;
      p.curTilt += (targetTilt - p.curTilt) * bodyEase;
      p.curScale += (targetScale - p.curScale) * bodyEase;

      if (bodyRigRef.current) {
        bodyRigRef.current.style.transform = `translate3d(${p.curX.toFixed(2)}px, ${p.curY.toFixed(
          2
        )}px, 0) rotate(${p.curTilt.toFixed(3)}deg) scale(${p.curScale.toFixed(4)})`;
      }

      // Smooth horizontal-only left-right motion of the iris tucked firmly beneath the upper eyelid
      const autoEyeScanX =
        p.selfActivity === 'window_gaze'
          ? Math.sin(t * 0.85) * 1.15 + 0.35
          : Math.sin(t * 0.92) * 1.05 + Math.sin(t * 0.41) * 0.35 + 0.15;
      const eyeDx = Math.max(-1.45, Math.min(1.65, p.smoothGazeX * 1.2 + autoEyeScanX));
      const irisTx = `translate3d(${eyeDx.toFixed(2)}px, 0px, 0)`;
      if (leftIrisRef.current) leftIrisRef.current.style.transform = irisTx;
      if (rightIrisRef.current) rightIrisRef.current.style.transform = irisTx;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const classifyTouchZone = (clientY: number): TouchInteractionZone => {
    const rect = headAnchorRef.current?.getBoundingClientRect();
    if (!rect) return 'touch_outfit';
    const relY = (clientY - rect.top) / rect.height;
    if (relY < 0.16) return 'pet_head';
    if (relY < 0.265) {
      return activeEmotion === 'gentle_peek' || activeEmotion === 'peek'
        ? 'caught_peek'
        : 'poke_cheek';
    }
    return 'touch_outfit';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = headAnchorRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const hitHead = relX >= 0.3 && relX <= 0.7 && relY >= 0.02 && relY <= 0.28;
    const hitTorso = relX >= 0.22 && relX <= 0.78 && relY > 0.28 && relY <= 0.74;
    if (!hitHead && !hitTorso) {
      return;
    }

    // Require double-click / double-tap within 380ms to trigger touch interaction
    const nowMs = Date.now();
    const prevTap = lastTapRef.current;
    const isDoubleTap =
      nowMs - prevTap.time <= 380 && Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) <= 44;
    if (!isDoubleTap) {
      lastTapRef.current = { time: nowMs, x: e.clientX, y: e.clientY };
      return;
    }
    lastTapRef.current = { time: 0, x: 0, y: 0 };

    const p = phys.current;
    p.lastUserActivityAt = nowMs;
    setSelfActivity('attentive');
    p.isPetting = true;

    const zone = classifyTouchZone(e.clientY);
    p.petZone = zone;

    if (zone === 'pet_head') {
      p.targetDipY = 3.2;
      p.targetPushX = 2.4;
      p.targetTilt = 2.6;
      setLocalEmotionOverride('blush');
      setShowPatWarmth(true);
    } else if (zone === 'caught_peek') {
      p.targetDipY = -1.8;
      p.targetPushX = -4.2;
      p.targetTilt = -1.8;
      setLocalEmotionOverride('peek');
    } else if (zone === 'poke_cheek') {
      p.targetPushX = -4.0;
      p.targetDipY = 1.0;
      p.targetTilt = 1.8;
      setLocalEmotionOverride('blush');
    } else {
      p.targetDipY = -1.0;
      p.targetPushX = -3.4;
      p.targetTilt = -1.2;
      setLocalEmotionOverride('neutral');
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const p = phys.current;
    p.pointerX = Math.max(-1, Math.min(1, nx));
    p.pointerY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerUp = () => {
    const p = phys.current;
    if (!p.isPetting) return;
    const zone = p.petZone || 'pet_head';
    p.isPetting = false;
    p.petZone = null;
    p.lastUserActivityAt = Date.now();

    p.targetDipY = 0;
    p.targetTilt = 0;
    p.targetPushX = 0;

    if (zone === 'pet_head') {
      window.setTimeout(() => setShowPatWarmth(false), 1600);
    }

    window.setTimeout(() => {
      setLocalEmotionOverride(null);
    }, 2000);

    onInteract(zone);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        phys.current.pointerX = 0;
        phys.current.pointerY = 0;
        if (phys.current.isPetting) handlePointerUp();
      }}
      className="relative w-full h-full flex items-start justify-center overflow-hidden touch-none cursor-grab active:cursor-grabbing"
    >
      <DecoratedBackdrop decor={decor} />

      {showPatWarmth && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[6%] left-[24%] right-[24%] z-20 flex justify-center"
        >
          <div
            className="w-28 h-12 rounded-full blur-xl opacity-85 animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(245,194,142,0.6) 0%, rgba(244,174,146,0.26) 60%, transparent 100%)',
            }}
          />
        </div>
      )}

      {/* Full Half-Body VN Sprite Stage (Direct Facial Expression Projections, Camera Eye Tracking) */}
      <div className="relative h-[160%] pt-[3%] flex items-start justify-center pointer-events-none">
        <div
          ref={bodyRigRef}
          style={{ aspectRatio: String(cal.aspectRatio) }}
          className="relative h-full max-w-none origin-top will-change-transform pointer-events-auto"
        >
          <div ref={headAnchorRef} className="relative w-full h-full">
            {/* Layer 0 (BEHIND bodyUrl): Sclera base + smoothly moving purple iris */}
            {cleanSprites[cal.src]?.leftIris && (
              <div
                style={{
                  left: `${cleanSprites[cal.src].leftIris!.leftPct}%`,
                  top: `${cleanSprites[cal.src].leftIris!.topPct}%`,
                  width: `${cleanSprites[cal.src].leftIris!.widthPct}%`,
                  height: `${cleanSprites[cal.src].leftIris!.heightPct}%`,
                }}
                className="pointer-events-none absolute z-0"
              >
                <img
                  src={cleanSprites[cal.src].leftIris!.scleraUrl}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full max-w-none select-none"
                />
                <img
                  ref={leftIrisRef}
                  src={cleanSprites[cal.src].leftIris!.irisUrl}
                  alt=""
                  draggable={false}
                  style={{ transform: 'translate3d(0px, 0px, 0)' }}
                  className="absolute inset-0 w-full h-full max-w-none select-none will-change-transform"
                />
              </div>
            )}
            {cleanSprites[cal.src]?.rightIris && (
              <div
                style={{
                  left: `${cleanSprites[cal.src].rightIris!.leftPct}%`,
                  top: `${cleanSprites[cal.src].rightIris!.topPct}%`,
                  width: `${cleanSprites[cal.src].rightIris!.widthPct}%`,
                  height: `${cleanSprites[cal.src].rightIris!.heightPct}%`,
                }}
                className="pointer-events-none absolute z-0"
              >
                <img
                  src={cleanSprites[cal.src].rightIris!.scleraUrl}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full max-w-none select-none"
                />
                <img
                  ref={rightIrisRef}
                  src={cleanSprites[cal.src].rightIris!.irisUrl}
                  alt=""
                  draggable={false}
                  style={{ transform: 'translate3d(0px, 0px, 0)' }}
                  className="absolute inset-0 w-full h-full max-w-none select-none will-change-transform"
                />
              </div>
            )}
            {/* Layer 1 (IN FRONT): Body sprite with eye-socket windows punched transparent */}
            <img
              src={cleanSprites[cal.src]?.bodyUrl || cal.src}
              alt={characterName}
              draggable={false}
              referrerPolicy="no-referrer"
              className="relative z-10 w-full h-full object-contain select-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
