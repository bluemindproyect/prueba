import { MATERIAL } from './contrato';
import type { M4, Malla, Material, V3 } from './contrato';
import { aplicar, cruz, resta, unidad } from './matematicas';

/** Hace figuras de pocas caras: cajas, cilindros, bolas, techos. Se suman a una sola malla. */

export const color = (hex: string): V3 => { const h = hex.length === 4 ? hex.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : hex; const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

export class Forma {
  private d: number[] = [];

  /** Triángulo con los puntos en contra del reloj visto desde afuera. */
  tri(a: V3, b: V3, c: V3, hex: string | V3, mat: Material = 'liso', m?: M4): this {
    const [p, q, r] = m ? [aplicar(m, a), aplicar(m, b), aplicar(m, c)] : [a, b, c];
    const n = unidad(cruz(resta(q, p), resta(r, p)));
    const col = typeof hex === 'string' ? color(hex) : hex;
    for (const v of [p, q, r]) this.d.push(v[0], v[1], v[2], n[0], n[1], n[2], col[0], col[1], col[2], MATERIAL[mat]);
    return this;
  }

  /** Cuatro puntos en contra del reloj visto desde afuera. */
  cuad(a: V3, b: V3, c: V3, d: V3, hex: string | V3, mat: Material = 'liso', m?: M4): this { return this.tri(a, b, c, hex, mat, m).tri(a, c, d, hex, mat, m); }

  /** Caja con el centro de su base en (x, y, z). */
  caja(x: number, y: number, z: number, ancho: number, alto: number, fondo: number, hex: string | V3, mat: Material = 'liso', m?: M4): this {
    const a = x - ancho / 2, b = x + ancho / 2, c = y, d = y + alto, e = z - fondo / 2, f = z + fondo / 2;
    this.cuad([a, c, f], [b, c, f], [b, d, f], [a, d, f], hex, mat, m).cuad([b, c, e], [a, c, e], [a, d, e], [b, d, e], hex, mat, m);
    this.cuad([b, c, f], [b, c, e], [b, d, e], [b, d, f], hex, mat, m).cuad([a, c, e], [a, c, f], [a, d, f], [a, d, e], hex, mat, m);
    return this.cuad([a, d, f], [b, d, f], [b, d, e], [a, d, e], hex, mat, m).cuad([a, c, e], [b, c, e], [b, c, f], [a, c, f], hex, mat, m);
  }

  /** Cilindro o cono parado: base en y, con radio abajo y arriba. */
  tubo(x: number, y: number, z: number, r0: number, r1: number, alto: number, lados: number, hex: string | V3, mat: Material = 'liso', m?: M4): this {
    for (let i = 0; i < lados; i++) {
      const a = (i / lados) * Math.PI * 2, b = ((i + 1) / lados) * Math.PI * 2;
      const p = (ang: number, r: number, h: number): V3 => [x + Math.sin(ang) * r, h, z + Math.cos(ang) * r];
      this.cuad(p(a, r0, y), p(b, r0, y), p(b, r1, y + alto), p(a, r1, y + alto), hex, mat, m);
      if (r1 > 0) this.tri([x, y + alto, z], p(a, r1, y + alto), p(b, r1, y + alto), hex, mat, m);
      if (r0 > 0) this.tri([x, y, z], p(b, r0, y), p(a, r0, y), hex, mat, m);
    }
    return this;
  }

  /** Bola (o huevo) de pocas caras, con centro en (x, y, z). `chueca` la hace irregular, como una copa de árbol. */
  bola(x: number, y: number, z: number, rx: number, ry: number, rz: number, hex: string | V3, mat: Material = 'liso', o: { gajos?: number; aros?: number; chueca?: number; rng?: () => number; m?: M4 } = {}): this {
    const { gajos = 8, aros = 5, chueca = 0, rng = () => 0.5, m } = o;
    const fila: V3[][] = [];
    for (let j = 0; j <= aros; j++) {
      const f = (j / aros) * Math.PI, puntos: V3[] = [];
      const polo = j === 0 || j === aros, kp = 1 + (rng() - 0.5) * 2 * chueca;
      for (let i = 0; i < gajos; i++) {
        const a = (i / gajos) * Math.PI * 2, k = polo ? kp : 1 + (rng() - 0.5) * 2 * chueca;
        puntos.push([x + Math.sin(f) * Math.sin(a) * rx * k, y + Math.cos(f) * ry * k, z + Math.sin(f) * Math.cos(a) * rz * k]);
      }
      fila.push(puntos);
    }
    for (let j = 0; j < aros; j++) for (let i = 0; i < gajos; i++) {
      const s = (i + 1) % gajos, A = fila[j], B = fila[j + 1];
      if (j < aros - 1) this.tri(A[i], B[i], B[s], hex, mat, m);
      else this.tri(A[i], B[0], A[s], hex, mat, m);
      if (j > 0 && j < aros - 1) this.tri(A[i], B[s], A[s], hex, mat, m);
    }
    return this;
  }

  /** Suma otra malla ya hecha, movida con `m` si se da. */
  agregar(o: Malla, m?: M4): this {
    const s = o.datos;
    for (let i = 0; i < s.length; i += 10) {
      const p: V3 = m ? aplicar(m, [s[i], s[i + 1], s[i + 2]]) : [s[i], s[i + 1], s[i + 2]];
      const n: V3 = m ? unidad([m[0] * s[i + 3] + m[4] * s[i + 4] + m[8] * s[i + 5], m[1] * s[i + 3] + m[5] * s[i + 4] + m[9] * s[i + 5], m[2] * s[i + 3] + m[6] * s[i + 4] + m[10] * s[i + 5]]) : [s[i + 3], s[i + 4], s[i + 5]];
      this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], s[i + 6], s[i + 7], s[i + 8], s[i + 9]);
    }
    return this;
  }

  hacer(): Malla { return { datos: new Float32Array(this.d), vertices: this.d.length / 10 }; }
}
