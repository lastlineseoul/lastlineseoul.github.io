// 흑화로 가는 길: 악명이 끝까지 차면 구해 준 사람들이 차례로 등을 돌린다
import * as THREE from 'three';
import { boxesIn, spotAt } from './city.js';
import { HOSP } from './mission.js';
import { addFront } from './insdat.js';
import { COP } from './crime.js';
import { SC2 } from './scenes2.js';
const MK = { x: 34, z: 131 };
export class Fall {
  constructor(o) { Object.assign(this, o); this.run = null; this.cd = 0; this.D.CF.cop1 = COP.goon; this.D.CF.cop2 = COP.shield; }
  // 병원 문: 밝은 유리문과 빨간 응급실 글자
  door() {
    const r = spotAt(...HOSP), b = boxesIn(r.x - .4, r.z - .4, r.x + .4, r.z + .4).filter(q => q.y0 < 1 && q.x1 - q.x0 > 10).sort((a, b) => b.y1 - a.y1)[0], z = b.z1; let x = (b.x0 + b.x1) / 2, bs = 1e9; for (let X = b.x0 + 4; X < b.x1 - 4; X += .8) { let bad = Math.abs(X - (b.x0 + b.x1) / 2) * .04; for (const [q, w] of [[0, 1.1], [0, 2.4], [0, 3.6], [-1, 3], [1, 3], [0, 5]]) if (!this.hap.folk.free(X + q, z + w, 0) || boxesIn(X + q - .4, z + w - .4, X + q + .4, z + w + .4).some(o => o.y1 > .2 && o.y0 < 2)) bad += 1; for (const o of this.hap.world.spots) if (Math.hypot(o.x - X, o.z - z - 2.5) < 3) bad += .7; if (bad < bs) { bs = bad; x = X; } } if (!this.dr) { const g = this.dr = new THREE.Group(), M = (w, h, d, c, X, Y, Z, e) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), e ? new THREE.MeshBasicMaterial({ color: new THREE.Color(...e) }) : new THREE.MeshStandardMaterial({ color: c, roughness: .5, metalness: .4 })); m.position.set(X, Y, Z); g.add(m); }; M(5.4, 3.5, .16, '#6f7883', 0, 1.75, .02); for (const s of [-1, 1]) M(1.9, 2.5, .05, 0, s * .98, 1.28, .12, [.40, .47, .50]); M(.07, 2.6, .10, '#59616c', 0, 1.3, .14); for (const s of [-1, 1]) { M(.07, 2.6, .10, '#59616c', s * 1.96, 1.3, .14); M(.04, .7, .08, '#aeb6c0', s * .16, 1.2, .20); } M(4.0, .08, .10, '#59616c', 0, 2.6, .14); M(5.8, .12, 1.7, '#8b949e', 0, 3.55, .9); const c = document.createElement('canvas'); c.width = 384; c.height = 96; const q = c.getContext('2d'); q.fillStyle = '#c4161c'; q.fillRect(0, 0, 384, 96); q.fillStyle = '#fff'; q.font = '900 62px "Noto Sans KR",sans-serif'; q.textAlign = 'center'; q.fillText('응 급 실', 192, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshBasicMaterial({ map: t, color: '#c8c8c8' })); s.position.set(0, 3.03, .16); g.add(s); g.position.set(x, 0, z + .02); this.scene.add(g); } this.dr.visible = true; return { x, z };
  }
  // 악명이 다 차면 그동안 구해 준 사람들이 등을 돌리는 장면이 이어지고, 그 끝에 흑화한다
  steps() {
    const P = this.P, p = { ...P.p }, y0 = this.hero.yaw, D = this.D, at = (x, y, z, yaw = 0) => { P.reset(x, y + .1, z, yaw); this.hero.yaw = yaw; if (this.look) { this.look.yaw = yaw; this.look.pitch = -.05; } }, d = this.door(), m = D.main, A = this.place(), g = p.y < 3 && !this.in() ? { x: p.x, y: p.y, z: p.z } : A ? { x: (A.x0 + A.x1) / 2, y: A.y, z: (A.z0 + A.z1) / 2 } : { x: MK.x, y: 0, z: MK.z };
    addFront(d.x, d.z + 3, 4.2, 4.5); SC2.bad2.cast[0].abs = [d.x + .3, 0, d.z + 1.1]; const w = m > 11 && m < 22 ? '제비' : m < 2 ? '순자 사장님' : '유진'; for (const s of SC2.bad4.L) if (s.yj) s.say[0] = w;
    return [{ scene: 'bad1', pre: () => at(g.x, g.y, g.z, y0) }, { scene: 'bad2', pre: () => { this.dr.visible = true; at(d.x, 0, d.z + 3.6, Math.PI); } }, { scene: 'bad3', pre: () => at(MK.x, 0, MK.z) }, { scene: 'bad4', pre: () => at(g.x, g.y, g.z, y0) }, { scene: 'fear' }];
  }
  update(dt, play) {
    if (this.D.cur && this.D.cur.sc && this.D.cur.sc.id === 'bad2' && this.D.cur.sc.t < .1) this.hero.yaw = Math.PI;
    if (this.dr && this.dr.visible && Math.hypot(this.dr.position.x - this.P.p.x, this.dr.position.z - this.P.p.z) > 140) this.dr.visible = false;
  }
}
