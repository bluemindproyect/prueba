import type { M4, Malla, V3 } from './contrato';
import { aplicar, identidad, mirar, multiplicar, ortografica, perspectiva, trasladar, unidad } from './matematicas';

/**
 * Pinta el mundo en 3D dentro de un <canvas>, sin librerías: figuras de pocas caras, sombras
 * del sol y texturas hechas por cuenta (pasto, teja, ladrillo…) según el material de cada vértice.
 */

export interface Camara { ojo: V3; objetivo: V3; /** radianes */ fov: number }
export interface Luz { /** hacia dónde está el sol */ sol: V3; colorSol: V3; cielo: V3; suelo: V3; fondo: V3; /** 0 día, 1 noche: prende ventanas y faroles */ noche: number }
export interface MallaLista { vao: WebGLVertexArrayObject; vertices: number }
export interface Cosa { malla: MallaLista; m?: M4; /** 1 sólida; menos de 1 se ve punteada y deja ver detrás */ visible?: number; /** sin sombra propia */ sinSombra?: boolean }
export interface Motor {
  subir(malla: Malla): MallaLista;
  dibujar(camara: Camara, luz: Luz, cosas: Cosa[], centroSombra: V3): void;
  /** píxeles CSS del canvas donde cae un punto del mundo; `atras` si queda detrás de la cámara */
  enPantalla(p: V3): { x: number; y: number; atras: boolean };
  ajustar(): void;
  /** cuántos píxeles por punto como mucho: menos es más rápido en teléfonos lentos */
  calidad(tope: number): void;
  soltar(): void;
}

const VS = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in float aM;
uniform mat4 uVP,uM,uS;out vec3 vP;out vec3 vN;out vec3 vC;out vec4 vS;flat out int vMat;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vC=aC;vMat=int(aM+.5);vS=uS*vec4(w.xyz+normalize(vN)*.06,1.);gl_Position=uVP*w;}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vP;in vec3 vN;in vec3 vC;in vec4 vS;flat in int vMat;out vec4 o;
uniform vec3 uSol,uCS,uCielo,uSuelo,uFondo,uOjo;uniform float uNoche,uVis,uLejos;uniform sampler2DShadow uMapa;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float sombra(){vec3 s=vS.xyz/vS.w*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;float t=0.,k=1./2048.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)t+=texture(uMapa,vec3(s.xy+vec2(i,j)*k*1.3,s.z-.0008));return t/9.;}
void main(){
 if(uVis<.99){vec2 q=mod(gl_FragCoord.xy,4.);float b=mod(q.x+q.y*2.,4.)*.25+mod(floor(q.y*.5)+q.x,2.)*.125;if(b>=uVis)discard;}
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC;float d=distance(vP,uOjo),fin=clamp(1.-d/70.,0.,1.);float emite=0.;
 vec2 lado=abs(n.x)>abs(n.z)?vec2(vP.z,vP.y):vec2(vP.x,vP.y);
 if(vMat==1){float a=ru(vP.xz*.35),b=ru(vP.xz*14.),e=ru(vP.xz*vec2(34.,28.));c*=.82+a*.22+(b-.5)*.22*fin+(e-.5)*.3*fin;c.r+=(a-.5)*.03;}
 else if(vMat==2){float f=vP.y*5.5;float fila=floor(f);float an=(abs(n.x)>abs(n.z)?vP.z:vP.x)*3.2+mod(fila,2.)*.5;float t=h2(vec2(floor(an),fila));c*=.8+t*.42;c*=mix(1.,smoothstep(0.,.2,fract(f))*.3+.7,fin);c*=mix(1.,smoothstep(0.,.09,fract(an))*.25+.75,fin);}
 else if(vMat==3){c*=.88+ru(vP.xz*22.)*.22*fin+ru(vP.xz*.6)*.1;}
 else if(vMat==4){c*=.92+ru(vP.xz*9.)*.1*fin+ru(vP.xz*.8)*.07;}
 else if(vMat==5){float f=lado.y*7.;float an=lado.x*3.4+mod(floor(f),2.)*.5;float t=h2(vec2(floor(an),floor(f)));float j=step(.12,fract(f))*step(.07,fract(an));c=mix(c*1.35+.08,c*(.8+t*.35),mix(.9,j,fin));}
 else if(vMat==6){float an=(abs(n.y)>.6?vP.x:lado.y)*6.;c*=.82+h2(vec2(floor(an),3.))*.22;c*=mix(1.,smoothstep(0.,.1,fract(an))*.2+.8,fin);}
 else if(vMat==7){float br=pow(max(0.,1.-abs(dot(n,normalize(uOjo-vP)))),2.);c=mix(c,uCielo*1.1,.25+br*.4);emite=uNoche;}
 else if(vMat==8){c*=.86+ru(vP.xz*3.+vP.y*2.)*.26;}
 else if(vMat==9){emite=uNoche*1.6;}
 float dl=max(0.,dot(n,uSol));float s=dl>0.?sombra():0.;
 vec3 luz=mix(uSuelo,uCielo,n.y*.5+.5)+uCS*dl*s;vec3 r=c*luz;
 if(emite>0.)r=mix(r,vec3(1.,.82,.5)*(.55+.45*c.b+.2),min(emite,1.)*.9);
 float ni=smoothstep(uLejos*.6,uLejos,d);r=mix(r,uFondo,ni);
 o=vec4(pow(r,vec3(.92)),1.);}`;
const VS2 = `#version 300 es
layout(location=0) in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`;
const FS2 = `#version 300 es
precision mediump float;void main(){}`;

function programa(gl: WebGL2RenderingContext, v: string, f: string): WebGLProgram {
  const p = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
    const s = gl.createShader(t);
    if (!s) throw new Error('No se pudo preparar el dibujo');
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'Error al dibujar');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'Error al dibujar');
  return p;
}

const LADO_SOMBRA = 2048, MITAD_SOMBRA = 26;

/** null si el teléfono no puede pintar en 3D. */
export function crearMotor(canvas: HTMLCanvasElement): Motor | null {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const pr = programa(gl, VS, FS), ps = programa(gl, VS2, FS2);
  const u = (p: WebGLProgram, n: string): WebGLUniformLocation | null => gl.getUniformLocation(p, n);
  const U = { VP: u(pr, 'uVP'), M: u(pr, 'uM'), S: u(pr, 'uS'), Sol: u(pr, 'uSol'), CS: u(pr, 'uCS'), Cielo: u(pr, 'uCielo'), Suelo: u(pr, 'uSuelo'), Fondo: u(pr, 'uFondo'), Ojo: u(pr, 'uOjo'), Noche: u(pr, 'uNoche'), Vis: u(pr, 'uVis'), Lejos: u(pr, 'uLejos'), Mapa: u(pr, 'uMapa') };
  const W = { VP: u(ps, 'uVP'), M: u(ps, 'uM') };

  const mapa = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, mapa);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, LADO_SOMBRA, LADO_SOMBRA);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const marco = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, marco);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const uno = identidad(), guardadas: { v: WebGLVertexArrayObject; b: WebGLBuffer }[] = [];
  let vp = identidad();

  let tope = 2;
  const ajustar = (): void => {
    const k = Math.min(window.devicePixelRatio || 1, tope), w = Math.max(1, Math.round(canvas.clientWidth * k)), h = Math.max(1, Math.round(canvas.clientHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };

  return {
    ajustar,
    calidad(k) { tope = k; },
    subir(malla) {
      const v = gl.createVertexArray(), b = gl.createBuffer();
      gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, malla.datos, gl.STATIC_DRAW);
      for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 1, 36]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }
      gl.bindVertexArray(null); guardadas.push({ v, b });
      return { vao: v, vertices: malla.vertices };
    },
    dibujar(cam, luz, cosas, centro) {
      ajustar();
      const sol = unidad(luz.sol), paso = (MITAD_SOMBRA * 2) / LADO_SOMBRA;
      // La sombra se mueve de píxel en píxel para que no tiemble al caminar.
      const giro = mirar(sol, [0, 0, 0]), c = aplicar(giro, centro);
      const luzVP = multiplicar(ortografica(MITAD_SOMBRA, -70, 70), multiplicar(trasladar(-Math.round(c[0] / paso) * paso, -Math.round(c[1] / paso) * paso, -c[2]), giro));
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, marco); gl.viewport(0, 0, LADO_SOMBRA, LADO_SOMBRA); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      gl.useProgram(ps); gl.uniformMatrix4fv(W.VP, false, luzVP);
      for (const k of cosas) { if (k.sinSombra) continue; gl.uniformMatrix4fv(W.M, false, k.m ?? uno); gl.bindVertexArray(k.malla.vao); gl.drawArrays(gl.TRIANGLES, 0, k.malla.vertices); }
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(luz.fondo[0], luz.fondo[1], luz.fondo[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const lejos = 130;
      vp = multiplicar(perspectiva(cam.fov, canvas.width / canvas.height, 0.5, lejos + 20), mirar(cam.ojo, cam.objetivo));
      gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mapa); gl.uniform1i(U.Mapa, 0);
      gl.uniformMatrix4fv(U.VP, false, vp); gl.uniformMatrix4fv(U.S, false, luzVP);
      gl.uniform3fv(U.Sol, sol); gl.uniform3fv(U.CS, luz.colorSol); gl.uniform3fv(U.Cielo, luz.cielo); gl.uniform3fv(U.Suelo, luz.suelo); gl.uniform3fv(U.Fondo, luz.fondo); gl.uniform3fv(U.Ojo, cam.ojo);
      gl.uniform1f(U.Noche, luz.noche); gl.uniform1f(U.Lejos, lejos);
      for (const k of cosas) { gl.uniform1f(U.Vis, k.visible ?? 1); gl.uniformMatrix4fv(U.M, false, k.m ?? uno); gl.bindVertexArray(k.malla.vao); gl.drawArrays(gl.TRIANGLES, 0, k.malla.vertices); }
      gl.bindVertexArray(null);
    },
    enPantalla(p) {
      const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15], q = aplicar(vp, p);
      return { x: ((q[0] / w) * 0.5 + 0.5) * canvas.clientWidth, y: (0.5 - (q[1] / w) * 0.5) * canvas.clientHeight, atras: w <= 0 };
    },
    soltar() { for (const { v, b } of guardadas) { gl.deleteVertexArray(v); gl.deleteBuffer(b); } gl.deleteTexture(mapa); gl.deleteFramebuffer(marco); gl.deleteProgram(pr); gl.deleteProgram(ps); },
  };
}
