import * as THREE from 'three';
import { buildCycloramaGeometry } from './geometry.js';

/**
 * Continuous shadow-receiving curved studio cyclorama with a 2-pane architectural
 * window-mullion daylight gobo and smooth dark (#2F342C) <-> light (#B4B8A9) transition.
 */
export function createStudioCyclorama(sunDirection) {
  const geo = buildCycloramaGeometry();

  const uniforms = {
    uWinStrength: { value: 0.78 },
    uLightMix: { value: 0.0 },
    uWinShiftX: { value: 1.15 },
    uSunDir: { value: sunDirection.clone().normalize() },
  };

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2f342c'),
    roughness: 0.96,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWinStrength = uniforms.uWinStrength;
    shader.uniforms.uLightMix = uniforms.uLightMix;
    shader.uniforms.uWinShiftX = uniforms.uWinShiftX;
    shader.uniforms.uSunDir = uniforms.uSunDir;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vCycloWorldPos;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vCycloWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uWinStrength;
         uniform float uLightMix;
         uniform float uWinShiftX;
         uniform vec3 uSunDir;
         varying vec3 vCycloWorldPos;`
      )
      .replace(
        '#include <dithering_fragment>',
        `
        vec3 sDir = normalize(uSunDir);
        vec3 sRight = normalize(cross(vec3(0.0, 1.0, 0.0), sDir));
        vec3 sUp = normalize(cross(sDir, sRight));

        vec3 rel = vCycloWorldPos - vec3(uWinShiftX, 0.25, -0.75);
        float wx = dot(rel, sRight);
        float wy = dot(rel, sUp);

        float soft = 0.075;
        float inX = smoothstep(-2.48 - soft, -2.48 + soft, wx) * (1.0 - smoothstep(2.48 - soft, 2.48 + soft, wx));
        float inY = smoothstep(-2.40 - soft, -2.40 + soft, wy) * (1.0 - smoothstep(1.90 - soft, 1.90 + soft, wy));
        float mullion = smoothstep(0.06, 0.115, abs(wx - 0.12));

        float lit = smoothstep(0.004, 0.032, dot(reflectedLight.directDiffuse, vec3(0.333)));

        vec3 darkBase = vec3(0.1843, 0.2039, 0.1725);
        vec3 darkShadow = vec3(0.094, 0.106, 0.088);
        vec3 darkPane = vec3(0.68, 0.705, 0.645);

        vec3 lightBase = vec3(0.690, 0.706, 0.648);
        vec3 lightShadow = vec3(0.495, 0.515, 0.465);
        vec3 lightPane = vec3(0.845, 0.855, 0.808);

        vec3 baseWall = mix(darkBase, lightBase, uLightMix);
        vec3 shadowCol = mix(darkShadow, lightShadow, uLightMix);
        vec3 paneCol = mix(darkPane, lightPane, uLightMix);

        float beam = inX * inY * mullion * uWinStrength;

        vec3 ambientWall = mix(shadowCol, baseWall, 0.78 + 0.22 * lit);
        vec3 sunlitPane = mix(shadowCol * 1.12, paneCol, lit);
        gl_FragColor.rgb = mix(ambientWall, sunlitPane, beam * 0.88);
        gl_FragColor.a = 1.0;
        #include <dithering_fragment>
        `
      );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.renderOrder = -10;
  mesh.visible = true;

  return { mesh, uniforms };
}
