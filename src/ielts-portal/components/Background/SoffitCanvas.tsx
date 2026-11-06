'use client';

import React, { useEffect, useRef } from 'react';

const CONFIG = {
  bgColor: '#08153a',
  colorA: '#2b4be8',
  colorB: '#5f8fff',
  colorC: '#c8d8ff',
  colorD: '#ffffff',
  scale: 1,
  speed: 0.33,
  tilt: 1.87,
  rock: 0.12,
  horizon: 0.36,
  breathe: 0.29,
  spread: 0.41,
  curve: 3.32,
  direct: 0.97,
  bounce: 0.38,
  bounceCurve: 4.25,
  spillCentre: 0.3,
  spillWidth: 2.18,
  spillFloor: 0.26,
  amount: 0.2,
  warp: 2.58,
  warpScale: 0.78,
  flow: 0.475,
  roughness: 0.29,
  lacunarity: 1.99,
  motes: 0.074,
  moteScale: 7,
  ambient: 0.24,
  contrast: 2.45,
  midpoint: 0.57,
  sink: 0.24,
  glow: 0.38,
  grain: 0,
  grainAnim: 0,
  dither: 0.58,
  vignette: 0.21,
  steer: -0.13,
  lift: 0.11,
  sweep: 0.5,
  cursor: 1,
  parallax: 0.0137,
  maxDpr: 1,
};

const VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;

uniform vec2  iResolution;
uniform float iTime;
uniform vec2  iMouse;          // aspect-corrected units, same space as uv
uniform float uScale;          // zoom of the whole picture  -  uv and the pointer together

uniform vec3  uBg, uColorA, uColorB, uColorC, uColorD;
uniform float uSpeed, uTilt, uRock, uHorizon, uBreathe, uSpread, uCurve, uDirect;
uniform float uBounce, uBounceCurve;
uniform float uSpillCentre, uSpillWidth, uSpillFloor;
uniform float uAmount, uWarp, uWarpScale, uFlow, uRoughness, uLacunarity, uMotes, uMoteScale;
uniform float uAmbient, uContrast, uMidpoint, uSink, uGlow;
uniform float uGrain, uDither, uVignette;
uniform float uSteer, uLift, uSweep, uParallax;

#define OCTAVES 4

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float snoise(vec2 p) {
  const float K1 = 0.366025404, K2 = 0.211324865;
  vec2 i = floor(p + (p.x + p.y) * K1);
  vec2 a = p - i + (i.x + i.y) * K2;
  float m = step(a.y, a.x);
  vec2 o = vec2(m, 1.0 - m);
  vec2 b = a - o + K2;
  vec2 c = a - 1.0 + 2.0 * K2;
  vec3 h = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
  vec3 n = h * h * h * h * vec3(dot(a, hash2(i)), dot(b, hash2(i + o)), dot(c, hash2(i + 1.0)));
  return dot(n, vec3(70.0));
}

float fbm(vec2 p) {
  float v = 0.0, amp = 0.5;
  for (int i = 0; i < OCTAVES; i++) {
    v += amp * snoise(p);
    p *= uLacunarity;
    amp *= uRoughness;
  }
  return v;
}

vec3 ramp4(float t) {
  vec3 c = mix(uColorA, uColorB, smoothstep(0.00, 0.36, t));
  c = mix(c, uColorC, smoothstep(0.32, 0.70, t));
  c = mix(c, uColorD, smoothstep(0.66, 1.00, t));
  return c;
}

float triDither(vec2 fc) {
  float a = fract(sin(dot(fc, vec2(12.9898, 78.233))) * 43758.5453);
  float b = fract(sin(dot(fc + 17.0, vec2(12.9898, 78.233))) * 43758.5453);
  return (a + b - 1.0) / 255.0;
}

uniform float uGrainAnim;
float houseGrain(vec2 fc) {
  uvec2 q = uvec2(fc) * uvec2(1597334677u, 3812015801u)
          + uint(floor(iTime * 24.0 * uGrainAnim)) * 2654435769u;
  uint n = q.x ^ q.y; n = n * 1664525u + 1013904223u; n ^= n >> 16u; n *= 2246822519u; n ^= n >> 13u;
  float a = float(n & 0xffffu) / 65535.0;
  n *= 3266489917u; n ^= n >> 16u;
  float b = float(n & 0xffffu) / 65535.0;
  return a + b - 1.0;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * iResolution) / iResolution.y;
  uv *= uScale;
  vec2 iM = iMouse * uScale;
  float t = iTime * uSpeed;

  vec2 p = uv - iM * uParallax;

  float tilt = uTilt + sin(t * 0.13) * uRock + iM.x * uSteer;
  vec2 dir = vec2(cos(tilt), sin(tilt));
  float axis = dot(p, dir);
  float across = dot(p, vec2(-dir.y, dir.x));

  vec2 q = vec2(fbm(p * uWarpScale + vec2(0.0, t * uFlow)),
                fbm(p * uWarpScale + vec2(5.2, 1.3) - t * uFlow * 0.7));
  float air = fbm(p + uWarp * q + vec2(t * 0.12, -t * 0.09)) * 0.5 + 0.5;

  float horizon = uHorizon + sin(t * 0.09 + 2.1) * uBreathe - iM.y * uLift;
  float alt = clamp(0.5 + (axis - horizon) * uSpread + (air - 0.5) * uAmount, 0.0, 1.0);

  float ac = (across - uSpillCentre - iM.x * uSweep) / max(0.05, uSpillWidth);
  float spill = mix(uSpillFloor, 1.0, exp(-ac * ac));

  float direct = pow(alt, max(0.05, uCurve)) * uDirect * spill;

  float bounce = uBounce * pow(1.0 - alt, max(0.05, uBounceCurve));

  float f = uAmbient + direct + bounce;
  f += uMotes * snoise(p * uMoteScale + vec2(-t * 0.5, t * 0.35)) * 0.5 * alt;

  f = clamp((f - uMidpoint) * uContrast + 0.5, 0.0, 1.0);

  vec3 col = ramp4(f);
  col += uColorD * uGlow * pow(f, 4.0);
  col = mix(uBg, col, smoothstep(0.0, max(0.01, uSink), f) * 0.90 + 0.10);

  col *= 1.0 - uVignette * dot(uv, uv);
  {
    float hgL = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    col += houseGrain(gl_FragCoord.xy) * uGrain * mix(1.0, 4.0 * hgL * (1.0 - hgL), 0.6);
  }
  col += triDither(gl_FragCoord.xy) * uDither;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [
    ((num >> 16) & 255) / 255.0,
    ((num >> 8) & 255) / 255.0,
    (num & 255) / 255.0,
  ];
}

export const SoffitCanvas: React.FC<{ className?: string }> = ({ className }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      console.warn('WebGL2 not supported');
      return;
    }
    const glCtx: WebGL2RenderingContext = gl;

    function compile(type: number, src: string): WebGLShader {
      const sh = glCtx.createShader(type);
      if (!sh) throw new Error('createShader failed');
      glCtx.shaderSource(sh, src);
      glCtx.compileShader(sh);
      if (!glCtx.getShaderParameter(sh, glCtx.COMPILE_STATUS)) {
        const info = glCtx.getShaderInfoLog(sh);
        glCtx.deleteShader(sh);
        throw new Error(info || 'Compile error');
      }
      return sh;
    }

    let program: WebGLProgram;
    try {
      program = glCtx.createProgram()!;
      glCtx.attachShader(program, compile(glCtx.VERTEX_SHADER, VERT));
      glCtx.attachShader(program, compile(glCtx.FRAGMENT_SHADER, FRAG));
      glCtx.linkProgram(program);
      if (!glCtx.getProgramParameter(program, glCtx.LINK_STATUS)) {
        throw new Error(glCtx.getProgramInfoLog(program) || 'Link error');
      }
      glCtx.useProgram(program);
      glCtx.bindVertexArray(glCtx.createVertexArray());
    } catch (e) {
      console.error('Shader compilation error:', e);
      return;
    }

    const LOC: Record<string, WebGLUniformLocation | null> = {};
    const loc = (n: string) => (n in LOC ? LOC[n] : (LOC[n] = glCtx.getUniformLocation(program, n)));
    const u1f = (n: string, v: number) => glCtx.uniform1f(loc(n), v);
    const u2f = (n: string, x: number, y: number) => glCtx.uniform2f(loc(n), x, y);
    const u3c = (n: string, hex: string) => {
      const c = hexToVec3(hex);
      glCtx.uniform3f(loc(n), c[0], c[1], c[2]);
    };

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      glCtx.viewport(0, 0, w, h);
      glCtx.useProgram(program);
      u2f('iResolution', w, h);
    }

    function applyConfig() {
      glCtx.useProgram(program);
      u3c('uBg', CONFIG.bgColor);
      u3c('uColorA', CONFIG.colorA);
      u3c('uColorB', CONFIG.colorB);
      u3c('uColorC', CONFIG.colorC);
      u3c('uColorD', CONFIG.colorD);
      u1f('uScale', CONFIG.scale);
      u1f('uSpeed', CONFIG.speed);
      u1f('uTilt', CONFIG.tilt);
      u1f('uRock', CONFIG.rock);
      u1f('uHorizon', CONFIG.horizon);
      u1f('uBreathe', CONFIG.breathe);
      u1f('uSpread', CONFIG.spread);
      u1f('uCurve', CONFIG.curve);
      u1f('uDirect', CONFIG.direct);
      u1f('uBounce', CONFIG.bounce);
      u1f('uBounceCurve', CONFIG.bounceCurve);
      u1f('uSpillCentre', CONFIG.spillCentre);
      u1f('uSpillWidth', CONFIG.spillWidth);
      u1f('uSpillFloor', CONFIG.spillFloor);
      u1f('uAmount', CONFIG.amount);
      u1f('uWarp', CONFIG.warp);
      u1f('uWarpScale', CONFIG.warpScale);
      u1f('uFlow', CONFIG.flow);
      u1f('uRoughness', CONFIG.roughness);
      u1f('uLacunarity', CONFIG.lacunarity);
      u1f('uMotes', CONFIG.motes);
      u1f('uMoteScale', CONFIG.moteScale);
      u1f('uAmbient', CONFIG.ambient);
      u1f('uContrast', CONFIG.contrast);
      u1f('uMidpoint', CONFIG.midpoint);
      u1f('uSink', CONFIG.sink);
      u1f('uGlow', CONFIG.glow);
      u1f('uGrain', CONFIG.grain);
      u1f('uGrainAnim', CONFIG.grainAnim);
      u1f('uDither', CONFIG.dither);
      u1f('uVignette', CONFIG.vignette);
      u1f('uSteer', CONFIG.steer);
      u1f('uLift', CONFIG.lift);
      u1f('uSweep', CONFIG.sweep);
      u1f('uParallax', CONFIG.parallax);
      resize();
    }

    let resizeQueued = false;
    const onResize = () => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resizeQueued = false;
        resize();
      });
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Pointer lerping
    const mouse = { x: 0, y: 0, ax: 0, ay: 0, tx: 0, ty: 0, rest: { x: 0, y: 0 } };
    const aim = (e: MouseEvent | TouchEvent) => {
      const a = window.innerWidth / window.innerHeight;
      const clientX = 'touches' in e && e.touches[0] ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e && e.touches[0] ? e.touches[0].clientY : (e as MouseEvent).clientY;
      mouse.tx = (clientX / window.innerWidth - 0.5) * a;
      mouse.ty = 0.5 - clientY / window.innerHeight;
    };
    window.addEventListener('pointermove', aim as EventListener, { passive: true });
    window.addEventListener('pointerdown', aim as EventListener, { passive: true });

    let visible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) visible = entries[0].isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    let animationFrameId: number;
    let prevT = performance.now();
    let clock = 0;

    applyConfig();
    glCtx.drawArrays(glCtx.TRIANGLES, 0, 3); // initial draw

    function frame(now: number) {
      animationFrameId = requestAnimationFrame(frame);
      const raw = now - prevT;
      prevT = now;
      if (!visible || document.hidden) return;

      const ms = raw > 50 ? 50 : raw < 4.167 ? 4.167 : raw;
      const s = ms > 36.7 ? 2.2 : ms * 0.06;
      clock += ms * 0.001;

      const kLead = 0.105 * s;
      const kBody = 0.043 * s;
      mouse.ax += (mouse.tx - mouse.ax) * kLead;
      mouse.ay += (mouse.ty - mouse.ay) * kLead;
      mouse.x += (mouse.ax - mouse.x) * kBody;
      mouse.y += (mouse.ay - mouse.y) * kBody;

      glCtx.useProgram(program);
      u1f('iTime', clock);
      if (!CONFIG.cursor) {
        mouse.tx = mouse.rest.x;
        mouse.ty = mouse.rest.y;
      }
      u2f('iMouse', mouse.x, mouse.y);
      glCtx.drawArrays(glCtx.TRIANGLES, 0, 3);
    }

    animationFrameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', aim as EventListener);
      window.removeEventListener('pointerdown', aim as EventListener);
      observer.disconnect();
      try {
        glCtx.deleteProgram(program);
      } catch {}
    };
  }, []);

  return (
    <canvas
      id="gl"
      ref={canvasRef}
      className={className || 'fixed inset-0 w-full h-full pointer-events-none z-0'}
      style={{ display: 'block', width: '100vw', height: '100vh', background: '#08153a' }}
    />
  );
};
