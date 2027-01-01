// 길의 규칙: 신호등, 앞차 따라가기, 사람 앞에서 멈추기. 화면과 무관하다
import { P, road } from './city.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, W = 9 * P;
// 신호: 0 초록 1 노랑 2 빨강. ax 0은 남북으로 가는 차, 1은 동서로 가는 차
export const sig = (ax, i, j, t) => { const u = (((t + (((i + j) % 2 + 2) % 2) * 18 + (ax ? 18 : 0)) % 36) + 36) % 36; return u < 13 ? 0 : u < 15.4 ? 1 : 2; };
// 사람이 건너기 시작해도 되는 때. ax는 걷는 방향
export const walk = (ax, i, j, t) => { const u = (((t + (((i + j) % 2 + 2) % 2) * 18 + (ax ? 18 : 0)) % 36) + 36) % 36; return u < 5.5; };
export const crossing = (i, j) => road(0, i, j) && road(1, j, i);
// all: 차와 버스. ZN: 막힌 곳, ped: 길 위의 사람 [x, z]. 차마다 지금 빠르기 cv를 갖고, 늦은 만큼 hd에 쌓는다
export function traffic(all, t, dT, x, z, ZN, ped) {
  const wrap = (v, c) => v - Math.round((v - c) / W) * W, lane = {};
  for (const c of all) {
    c.cv ??= c.v; const pa = c.ax ? x : z, pl = c.ax ? z : x, al = wrap(c.o + (c.v * t - (c.hd || 0)) * c.dir, pa), st = wrap(c.st * P, pl), s = st + (c.ax ? c.lane : -c.lane) * c.dir; c.al = al; c.ls = s; c.q = al * c.dir; c.vt = c.v; c.hb = 0;
    if (Math.abs(al - pa) > 230 || Math.abs(s - pl) > 130 || c.gone > t || !road(c.ax ? 1 : 0, Math.round(st / P), Math.floor(al / P))) { if (c.jam > t) c.hd = (c.hd || 0) + c.v * dT; else c.cv = c.v; continue; }
    const h = c.d ? c.d[1] : 5.3, f = c.q + h; if (c.jam > t) { c.vt = 0; c.hb = 1; }
    for (const Y of ZN) { const da = (c.ax ? Y.x : Y.z) * c.dir - c.q, ds = Math.abs(s - (c.ax ? Y.z : Y.x)); if (ds < (Y.w || 13) && da > 0 && da < Y.r + 6) { c.vt = 0; c.hb = 1; } else if (ds < (Y.w || 13) && da > 0 && da < Y.r + 24) c.vt = Math.min(c.vt, Math.sqrt(8 * (da - Y.r - 5))); }
    const k = Math.ceil((f + 12.4) / P), ds = k * P - 13.6 - f; if (ds < 50) { const a = k * c.dir, b = Math.round(st / P), i = c.ax ? a : b, j = c.ax ? b : a; if (crossing(i, j)) { const g = sig(c.ax ? 1 : 0, i, j, t); if (g === 2 || g === 1 && ds > c.cv * c.cv / 10) c.vt = Math.min(c.vt, ds < .4 ? 0 : Math.sqrt(8 * (ds - .2))); } }
    for (const q of ped) { const da = (c.ax ? q[0] : q[1]) * c.dir - f; if (da < -1.5 || da > 24 || Math.abs((c.ax ? q[1] : q[0]) - s) > 1.55) continue; const v = da < 2.4 ? 0 : Math.sqrt(10 * (da - 2.4)); if (v < c.vt) { c.vt = v; if (da < 7) c.hk = (c.hk || 0) + dT; } }
    (lane[(c.ax ? 'x' : 'z') + Math.round(s * 2) + (c.dir > 0 ? '+' : '-')] ||= []).push(c);
  }
  for (const k in lane) { const L = lane[k].sort((a, b) => b.q - a.q); for (let i = 0; i < L.length; i++) {
    const c = L[i], a = L[i - 1]; if (a) { const g = a.q - (a.d ? a.d[1] : 5.3) - c.q - (c.d ? c.d[1] : 5.3); if (g < 40) c.vt = Math.min(c.vt, g < 1.4 ? 0 : a.cv + Math.sqrt(7 * (g - 1.4)) * .8); }
    const v0 = c.cv; c.cv += clamp(c.vt - c.cv, -(c.hb ? 22 : 10) * dT, 3.4 * dT); if (c.cv < .03 && c.vt < .05) c.cv = 0; c.br = c.cv < v0 - .01 || c.cv < .1 ? 1 : 0; if (c.cv > 2) c.hk = 0; c.hd = (c.hd || 0) + (c.v - c.cv) * dT;
  } }
}
