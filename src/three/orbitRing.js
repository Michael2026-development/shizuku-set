import * as THREE from 'three';
import { createOrbitRingTexture } from './textures.js';

/**
 * 3D 360° cylindrical orbiting typography ribbon with front/back gl_FrontFacing
 * attenuation and seamless 360° wrapping (zero mid-word clipping at the UV seam).
 */
export function createOrbitTextRing() {
  const tex = createOrbitRingTexture();
  const ringGeo = new THREE.CylinderGeometry(2.55, 2.55, 1.602, 128, 1, true);

  const uniforms = {
    uMap: { value: tex },
    uOpacity: { value: 0.0 },
    uLap: { value: 0.0 },
    // uSlot = 0.0 lands cleanly in the blank whitespace gutter between UKEZARA and SAJI
    uSlot: { value: 0.0 },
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

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < 0.01) discard;

        // Smooth sequential unroll (uLap: 0->1) and wipe-out (uLap: 1->2)
        // When uLap == 1.0 (full orbit), wrapMask == 1.0 seamlessly across all 360 degrees!
        float past = fract(uSlot - vUv.x);
        float soft = 0.14;

        float enterMask = uLap >= 0.99
          ? 1.0
          : smoothstep(0.0, soft, (uLap * (1.0 + soft)) - past);

        float exitProgress = max(0.0, uLap - 1.0);
        float exitMask = exitProgress <= 0.01
          ? 1.0
          : smoothstep(0.0, soft, past - (exitProgress * (1.0 + soft) - soft));

        float wrapMask = enterMask * exitMask;

        // Front half: crisp bright white with smooth horizontal cylinder-edge falloff
        // Back half: naturally mirrored & softly dimmed behind the floating 3D pieces
        float facing = abs(vNormalV.z);
        float f = gl_FrontFacing
          ? mix(0.12, 1.0, pow(facing, 1.25))
          : 0.22 * smoothstep(0.0, 0.42, facing);

        float alpha = tex.a * wrapMask * f * uOpacity;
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
