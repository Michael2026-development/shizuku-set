import * as THREE from 'three';
import { createOrbitRingTexture } from './textures.js';

/**
 * 3D 360° cylindrical orbiting typography ribbon with front/back gl_FrontFacing
 * attenuation and sequential lap unroll synced to scroll progress.
 */
export function createOrbitTextRing() {
  const tex = createOrbitRingTexture();
  const ringGeo = new THREE.CylinderGeometry(2.55, 2.55, 1.602, 128, 1, true);

  const uniforms = {
    uMap: { value: tex },
    uOpacity: { value: 0.0 },
    uLap: { value: 0.0 },
    uSlot: { value: 0.12 },
  };

  const ringMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      void main() {
        vUv = uv;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uLap;
      uniform float uSlot;
      varying vec2 vUv;
      varying vec3 vNormalV;

      const float RING_SOFT = 0.06;
      const float RING_FADE = 0.10;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.01) discard;

        float facing = abs(vNormalV.z);
        float past = fract(uSlot - vUv.x);
        float there = smoothstep(0.0, RING_SOFT, uLap - past);
        float out_ = mix(smoothstep(0.0, RING_FADE, past), 1.0, smoothstep(0.7, 1.0, uLap));
        float gone = max(0.0, uLap - 1.0);
        float kept = uLap > 1.0 ? smoothstep(0.0, RING_SOFT, past - gone) : 1.0;
        float in_ = 1.0 - smoothstep(1.0 - RING_FADE, 1.0, past);
        float going = kept * mix(1.0, in_, smoothstep(0.7, 1.0, uLap));

        float f = gl_FrontFacing
          ? mix(0.14, 1.0, pow(facing, 1.25))
          : 0.22 * smoothstep(0.0, 0.42, facing);

        float alpha = tex.a * there * out_ * going * f * uOpacity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(tex.rgb, alpha);
      }
    `,
  });

  const mesh = new THREE.Mesh(ringGeo, ringMat);
  mesh.position.set(0, 0.34, 0);
  mesh.renderOrder = 10;
  mesh.visible = false;

  return { mesh, uniforms };
}
