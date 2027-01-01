// 길에 남는 타이어 자국: 바퀴가 미끄러질 때만 이어 그린다
import * as THREE from 'three';
const N = 900, hyp = Math.hypot;
export class Skid {
  constructor(scene) {
    const g = new THREE.BufferGeometry(); this.p = new Float32Array(N * 12); this.a = new Float32Array(N * 8); const ix = []; for (let i = 0; i < N; i++) { const o = i * 4; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } const u = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) u[i] = i % 2 ? 1 : -1;
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aT', new THREE.BufferAttribute(this.a, 2)); g.setAttribute('aU', new THREE.BufferAttribute(u, 1)); g.setIndex(ix);
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 } }, vertexShader: 'attribute vec2 aT;attribute float aU;varying vec2 d;varying float u;varying vec3 w;void main(){d=aT;u=aU;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 d;varying float u;varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){float g=.72+.28*step(.34,abs(fract(u*2.)-.5)*2.);float a=d.y*smoothstep(1.,.7,abs(u))*g*(.8+.2*h(floor(w.xz*9.)))*clamp((50.-(t-d.x))*.12,0.,1.);if(a<.01)discard;gl_FragColor=vec4(vec3(.006,.006,.008),a);}' })); this.m.frustumCulled = false; this.m.renderOrder = 3; scene.add(this.m); this.i = 0; this.T = 0;
  }
  // c: 차, 바퀴마다 앞자리를 기억한다. s: 진하기 0~1, 0이면 끊는다
  trace(c, s, y) {
    const K = c.sk ||= [null, null, null, null], S = Math.sin(c.yaw), C = Math.cos(c.yaw); if (s < .05) { K.fill(null); return; }
    for (let w = 0; w < 4; w++) { const a = (w & 1 ? 1 : -1) * (c.d[0] - .14), b = (w < 2 ? -1 : 1) * c.d[1] * .62, x = c.x + S * b + C * a, z = c.z + C * b - S * a, q = K[w], al = Math.min(.95, s * (w < 2 ? 1.25 : .85)); if (!q) { K[w] = [x, z, y, null]; continue; } const dx = x - q[0], dz = z - q[1], l = hyp(dx, dz); if (l < .22) continue; if (l > 3) { K[w] = [x, z, y, null]; continue; }
      const nx = -dz / l * .13, nz = dx / l * .13, o = this.i * 12, P = this.p, A = this.a, e = q[3] || [q[0] + nx, q[1] + nz, q[0] - nx, q[1] - nz, 0]; P.set([e[0], q[2] + .035, e[1], e[2], q[2] + .035, e[3], x + nx, y + .035, z + nz, x - nx, y + .035, z - nz], o); A.set([this.T, e[4], this.T, e[4], this.T, al, this.T, al], this.i * 8); this.i = (this.i + 1) % N; this.dirty = 1; K[w] = [x, z, y, [x + nx, z + nz, x - nx, z - nz, al]]; }
  }
  update(dt) { this.T += dt; this.m.material.uniforms.t.value = this.T; if (this.dirty) { this.dirty = 0; this.m.geometry.attributes.position.needsUpdate = this.m.geometry.attributes.aT.needsUpdate = true; } }
}
