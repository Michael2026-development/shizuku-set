import * as THREE from 'three';

/**
 * Thermographic camera GLSL shader for the stoneware carafe:
 * - Blazing crimson-red / hot orange (92°C) inside the cavity & upper thermal zone
 * - Smooth gradient down through warm amber into cool slate-teal / deep blue (34°C)
 *   around the lower fluted hand grip.
 */
export function createThermalMaterial() {
  const uniforms = {
    uHeat: { value: 0.0 },
    uTime: { value: 0.0 },
    uOpacity: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vLocalPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uHeat;
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vLocalPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      vec3 thermalRamp(float t) {
        vec3 c0 = vec3(0.07, 0.16, 0.30); // deep cool blue (20°C foot)
        vec3 c1 = vec3(0.16, 0.42, 0.44); // cool teal grip (34°C lower outside)
        vec3 c2 = vec3(0.84, 0.72, 0.24); // warm golden amber (58°C mid wall)
        vec3 c3 = vec3(0.96, 0.34, 0.10); // hot vermilion-orange (78°C upper wall)
        vec3 c4 = vec3(0.92, 0.09, 0.09); // blazing crimson red (92°C core & rim)
        vec3 c5 = vec3(1.00, 0.46, 0.28); // white-hot inner coffee core highlight
        if (t < 0.22) return mix(c0, c1, t / 0.22);
        if (t < 0.46) return mix(c1, c2, (t - 0.22) / 0.24);
        if (t < 0.68) return mix(c2, c3, (t - 0.46) / 0.22);
        if (t < 0.90) return mix(c3, c4, (t - 0.68) / 0.22);
        return mix(c4, c5, clamp((t - 0.90) / 0.10, 0.0, 1.0));
      }

      void main() {
        // Height normalized along carafe body (-0.96 bottom foot -> +0.78 top rim)
        float h = clamp((vLocalPos.y + 0.96) / 1.74, 0.0, 1.0);
        float r = length(vLocalPos.xz);

        // Inner cavity wall (r < 0.77) radiates intense 92°C red heat;
        // outer fluted wall stays cool blue-teal at the grip and warms to orange-red near the top rim!
        float isInner = smoothstep(0.79, 0.72, r);
        float pulse = sin(uTime * 1.6 + vLocalPos.y * 3.5) * 0.025;

        float outerTemp = mix(0.08, 0.84, pow(h, 1.25));
        float innerTemp = mix(0.82, 0.98, h);
        float baseTemp = mix(outerTemp, innerTemp, isInner);

        float temp = clamp((baseTemp + pulse) * uHeat, 0.0, 1.0);
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.0);
        vec3 col = thermalRamp(temp) + vec3(0.18, 0.04, 0.02) * fresnel * uHeat * 0.45;
        gl_FragColor = vec4(col, uOpacity * 0.96);
      }
    `,
  });

  return { material, uniforms };
}
