import * as THREE from 'three';

/**
 * Adds sculptural vertical fluting to a LatheGeometry and welds seam normals
 * so cylindrical ceramic vessels show zero vertical seam artifacts.
 */
export function applyFluting(geometry, flutes, amp, yMin, yMax, radialSegments = 96) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y >= yMin && y <= yMax) {
      const r = Math.hypot(x, z);
      if (r > 0.35) {
        const theta = Math.atan2(z, x);
        const edge = Math.min(
          THREE.MathUtils.smoothstep(y, yMin, yMin + 0.14),
          1 - THREE.MathUtils.smoothstep(y, yMax - 0.14, yMax)
        );
        const wave = Math.cos(theta * flutes) * amp * edge;
        const scale = (r + wave) / r;
        pos.setX(i, x * scale);
        pos.setZ(i, z * scale);
      }
    }
  }
  geometry.computeVertexNormals();

  const norm = geometry.attributes.normal;
  const cols = radialSegments + 1;
  const rows = Math.floor(pos.count / cols);
  if (rows * cols === pos.count) {
    for (let r = 0; r < rows; r++) {
      const a = r;
      const b = radialSegments * rows + r;
      const nx = norm.getX(a) + norm.getX(b);
      const ny = norm.getY(a) + norm.getY(b);
      const nz = norm.getZ(a) + norm.getZ(b);
      const len = Math.hypot(nx, ny, nz) || 1;
      norm.setXYZ(a, nx / len, ny / len, nz / len);
      norm.setXYZ(b, nx / len, ny / len, nz / len);
    }
    norm.needsUpdate = true;
  }
  return geometry;
}

/**
 * Builds a curved gallery infinity-cove cyclorama (floor sweeping seamlessly into back wall).
 */
export function buildCycloramaGeometry() {
  const width = 34;
  const segsX = 2;
  const profile = [];
  const floorY = -1.04;
  const coveRadius = 1.35;
  const wallZ = -2.45;
  const coveStartZ = wallZ + coveRadius;

  profile.push([floorY, 7.5]);
  profile.push([floorY, 3.0]);
  profile.push([floorY, coveStartZ]);

  const arcSteps = 22;
  for (let i = 1; i <= arcSteps; i++) {
    const a = (i / arcSteps) * (Math.PI * 0.5);
    const z = coveStartZ - Math.sin(a) * coveRadius;
    const y = floorY + coveRadius - Math.cos(a) * coveRadius;
    profile.push([y, z]);
  }

  profile.push([floorY + coveRadius + 3.5, wallZ]);
  profile.push([floorY + coveRadius + 10.0, wallZ]);

  const rows = profile.length;
  const cols = segsX + 1;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r < rows; r++) {
    const [y, z] = profile[r];
    const v = r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const u = c / segsX;
      const x = (u - 0.5) * width;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < segsX; c++) {
      const i0 = r * cols + c;
      const i1 = i0 + 1;
      const i2 = (r + 1) * cols + c;
      const i3 = i2 + 1;
      indices.push(i0, i1, i2);
      indices.push(i1, i3, i2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
