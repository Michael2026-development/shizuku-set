import * as THREE from 'three';

export function createThermalMaterial() {
  const uniforms = {
    uHeat: { value: 0.0 },
    uTime: { value: 0.0 },
    uOpacity: { value: 0.0 },
  };

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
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
        vec3 c0 = vec3(0.08, 0.14, 0.24);
        vec3 c1 = vec3(0.18, 0.34, 0.30);
        vec3 c2 = vec3(0.71, 0.78, 0.48);
        vec3 c3 = vec3(0.88, 0.52, 0.18);
        vec3 c4 = vec3(0.95, 0.24, 0.14);
        if (t < 0.25) return mix(c0, c1, t / 0.25);
        if (t < 0.52) return mix(c1, c2, (t - 0.25) / 0.27);
        if (t < 0.78) return mix(c2, c3, (t - 0.52) / 0.26);
        return mix(c3, c4, clamp((t - 0.78) / 0.22, 0.0, 1.0));
      }

      void main() {
        float h = clamp((vLocalPos.y + 0.95) / 1.75, 0.0, 1.0);
        float r = length(vLocalPos.xz);
        float innerBias = smoothstep(0.82, 0.45, r);
        float pulse = sin(uTime * 1.4 + vLocalPos.y * 3.0) * 0.03;
        float temp = clamp((0.16 + h * 0.42 + innerBias * 0.48 + pulse) * uHeat, 0.0, 1.0);
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.8);
        vec3 col = thermalRamp(temp) + vec3(0.12, 0.16, 0.08) * fresnel * 0.45;
        gl_FragColor = vec4(col, uOpacity * 0.94);
      }
    `,
  });

  return { material, uniforms };
}
