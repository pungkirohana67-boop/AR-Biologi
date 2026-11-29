import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

/**
 * Generates a valid binary glTF 2.0 (.glb) anatomical human heart model
 * at public/model_biologi.glb for <model-viewer> and WebXR/AR.
 *
 * Proportioned and centered near (0, 0.04, 0) so the heart body fills
 * 65-75% of the <model-viewer> viewport cleanly without oversized vessel stubs.
 */

const materials = [
  {
    name: 'Myocardium_Left',
    pbrMetallicRoughness: {
      baseColorFactor: [0.75, 0.16, 0.18, 1.0],
      metallicFactor: 0.04,
      roughnessFactor: 0.44,
    },
  },
  {
    name: 'Myocardium_Right',
    pbrMetallicRoughness: {
      baseColorFactor: [0.58, 0.14, 0.22, 1.0],
      metallicFactor: 0.04,
      roughnessFactor: 0.46,
    },
  },
  {
    name: 'Artery_Oxygenated',
    pbrMetallicRoughness: {
      baseColorFactor: [0.86, 0.14, 0.16, 1.0],
      metallicFactor: 0.05,
      roughnessFactor: 0.36,
    },
  },
  {
    name: 'Vessel_Deoxygenated',
    pbrMetallicRoughness: {
      baseColorFactor: [0.15, 0.36, 0.72, 1.0],
      metallicFactor: 0.05,
      roughnessFactor: 0.38,
    },
  },
  {
    name: 'Epicardial_Tissue',
    pbrMetallicRoughness: {
      baseColorFactor: [0.88, 0.72, 0.42, 1.0],
      metallicFactor: 0.02,
      roughnessFactor: 0.56,
    },
  },
  {
    name: 'Coronary_Artery',
    pbrMetallicRoughness: {
      baseColorFactor: [0.90, 0.18, 0.20, 1.0],
      metallicFactor: 0.06,
      roughnessFactor: 0.32,
    },
  },
  {
    name: 'Coronary_Vein',
    pbrMetallicRoughness: {
      baseColorFactor: [0.18, 0.40, 0.76, 1.0],
      metallicFactor: 0.06,
      roughnessFactor: 0.34,
    },
  },
];

const meshes = [];

function addMesh(name, geometry, materialIndex) {
  if (!geometry.attributes.normal) {
    geometry.computeVertexNormals();
  }
  meshes.push({ name, geometry, materialIndex });
}

function createDeformedSphere(rx, ry, rz, deformFn, segW = 42, segH = 30) {
  const geo = new THREE.SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * rx;
    let y = pos.getY(i) * ry;
    let z = pos.getZ(i) * rz;
    if (deformFn) {
      const res = deformFn(x, y, z);
      x = res[0];
      y = res[1];
      z = res[2];
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTube(points, radius, tubularSegments = 36, radialSegments = 18, closedCap = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);

  if (closedCap) {
    return geo;
  }

  const endPoint = curve.getPoint(1);
  const tangent = curve.getTangent(1).normalize();
  const lipGeo = new THREE.TorusGeometry(radius * 0.96, radius * 0.14, 10, radialSegments);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
  const mat = new THREE.Matrix4().compose(endPoint, quat, new THREE.Vector3(1, 1, 1));
  lipGeo.applyMatrix4(mat);

  return { tube: geo, lip: lipGeo };
}

function addTubePart(
  name,
  points,
  radius,
  materialIndex,
  tubularSegments = 36,
  radialSegments = 18,
  withLip = true
) {
  const result = createTube(points, radius, tubularSegments, radialSegments, !withLip);
  if (withLip) {
    addMesh(name, result.tube, materialIndex);
    addMesh(`${name}_Lip`, result.lip, materialIndex);
  } else {
    addMesh(name, result, materialIndex);
  }
}

// 1. Bilik Kiri (Left Ventricle - thick conical wall forming cardiac apex)
const leftVentricle = createDeformedSphere(0.47, 0.63, 0.45, (x, y, z) => {
  const t = Math.max(0, Math.min(1, (-y + 0.63) / 1.26));
  const taper = 1.0 - 0.50 * Math.pow(t, 1.45);
  const apexShiftX = 0.24 * Math.pow(t, 1.25);
  const apexShiftZ = 0.08 * Math.pow(t, 1.2);
  const ripple = 0.014 * Math.sin(y * 7.5 + x * 4.0);
  return [x * taper + 0.14 + apexShiftX + ripple, y - 0.22, z * taper + 0.08 + apexShiftZ];
});
addMesh('Bilik_Kiri', leftVentricle, 0);

// 2. Bilik Kanan (Right Ventricle - crescent anterior-right chamber)
const rightVentricle = createDeformedSphere(0.43, 0.54, 0.41, (x, y, z) => {
  const t = Math.max(0, Math.min(1, (-y + 0.54) / 1.08));
  const taper = 1.0 - 0.42 * Math.pow(t, 1.4);
  const shiftX = -0.18 + 0.14 * Math.pow(t, 1.2);
  const ripple = 0.012 * Math.cos(y * 8.0 - x * 3.0);
  return [x * taper + shiftX + ripple, y - 0.18, z * taper + 0.15];
});
addMesh('Bilik_Kanan', rightVentricle, 1);

// 3. Serambi Kanan (Right Atrium - viewer's left upper chamber)
const rightAtrium = createDeformedSphere(0.31, 0.28, 0.28, (x, y, z) => {
  const ridge = 0.013 * Math.sin(x * 16.0 + y * 10.0);
  return [x - 0.42 + ridge, y + 0.25, z + 0.08];
});
addMesh('Serambi_Kanan', rightAtrium, 1);

const rightAuricle = createDeformedSphere(0.16, 0.14, 0.14, (x, y, z) => {
  return [x - 0.30, y + 0.31, z + 0.25];
});
addMesh('Aurikula_Kanan', rightAuricle, 1);

// 4. Serambi Kiri (Left Atrium - viewer's right upper-posterior chamber)
const leftAtrium = createDeformedSphere(0.29, 0.26, 0.26, (x, y, z) => {
  const ridge = 0.012 * Math.cos(x * 14.0 + y * 10.0);
  return [x + 0.36 + ridge, y + 0.27, z - 0.11];
});
addMesh('Serambi_Kiri', leftAtrium, 0);

const leftAuricle = createDeformedSphere(0.16, 0.14, 0.15, (x, y, z) => {
  return [x + 0.40, y + 0.26, z + 0.14];
});
addMesh('Aurikula_Kiri', leftAuricle, 0);

// 5. Aorta (Balanced compact arch + 3 superior branches)
addTubePart(
  'Aorta_Lengkung',
  [
    [0.08, 0.15, 0.06],
    [0.04, 0.48, 0.08],
    [-0.07, 0.76, 0.04],
    [0.06, 0.86, -0.06],
    [0.20, 0.68, -0.20],
    [0.16, 0.22, -0.30],
    [0.10, -0.42, -0.28],
    [0.08, -0.76, -0.25],
  ],
  0.145,
  2,
  48,
  20,
  true
);

addTubePart(
  'Aorta_Cabang_1',
  [
    [-0.05, 0.78, 0.03],
    [-0.12, 0.96, 0.04],
    [-0.15, 1.07, 0.03],
  ],
  0.054,
  2,
  16,
  14,
  true
);
addTubePart(
  'Aorta_Cabang_2',
  [
    [0.03, 0.84, -0.02],
    [0.04, 1.01, -0.02],
    [0.05, 1.11, -0.03],
  ],
  0.046,
  2,
  16,
  14,
  true
);
addTubePart(
  'Aorta_Cabang_3',
  [
    [0.14, 0.80, -0.10],
    [0.19, 0.96, -0.11],
    [0.23, 1.06, -0.12],
  ],
  0.046,
  2,
  16,
  14,
  true
);

// 6. Arteri Pulmonalis
addTubePart(
  'Arteri_Pulmonalis_Batang',
  [
    [-0.14, 0.08, 0.30],
    [-0.04, 0.31, 0.30],
    [0.05, 0.50, 0.18],
    [0.08, 0.56, 0.04],
  ],
  0.125,
  3,
  28,
  18,
  false
);
addTubePart(
  'Arteri_Pulmonalis_Kiri',
  [
    [0.06, 0.54, 0.06],
    [0.28, 0.55, 0.02],
    [0.52, 0.53, -0.04],
  ],
  0.095,
  3,
  22,
  16,
  true
);
addTubePart(
  'Arteri_Pulmonalis_Kanan',
  [
    [0.04, 0.53, 0.04],
    [-0.24, 0.50, -0.04],
    [-0.52, 0.48, -0.08],
  ],
  0.092,
  3,
  22,
  16,
  true
);

// 7. Vena Kava Superior & Inferior
addTubePart(
  'Vena_Kava_Superior',
  [
    [-0.42, 0.28, 0.04],
    [-0.43, 0.58, 0.03],
    [-0.44, 0.84, 0.02],
    [-0.45, 0.98, 0.02],
  ],
  0.12,
  3,
  24,
  18,
  true
);
addTubePart(
  'Vena_Brakiosefalika',
  [
    [-0.43, 0.82, 0.02],
    [-0.31, 0.94, 0.03],
    [-0.24, 1.02, 0.04],
  ],
  0.072,
  3,
  16,
  14,
  true
);
addTubePart(
  'Vena_Kava_Inferior',
  [
    [-0.40, 0.16, -0.04],
    [-0.39, -0.32, -0.10],
    [-0.38, -0.72, -0.14],
  ],
  0.125,
  3,
  24,
  18,
  true
);

// 8. Vena Pulmonalis (4 branches entering Left Atrium)
addTubePart(
  'Vena_Pulmonalis_Kiri_Atas',
  [
    [0.38, 0.33, -0.12],
    [0.54, 0.36, -0.13],
    [0.68, 0.38, -0.14],
  ],
  0.062,
  2,
  18,
  14,
  true
);
addTubePart(
  'Vena_Pulmonalis_Kiri_Bawah',
  [
    [0.38, 0.21, -0.13],
    [0.54, 0.20, -0.14],
    [0.67, 0.19, -0.15],
  ],
  0.060,
  2,
  18,
  14,
  true
);
addTubePart(
  'Vena_Pulmonalis_Kanan_Atas',
  [
    [0.18, 0.31, -0.18],
    [-0.20, 0.32, -0.22],
    [-0.58, 0.33, -0.18],
  ],
  0.058,
  2,
  22,
  14,
  true
);
addTubePart(
  'Vena_Pulmonalis_Kanan_Bawah',
  [
    [0.18, 0.20, -0.20],
    [-0.20, 0.19, -0.24],
    [-0.57, 0.17, -0.20],
  ],
  0.056,
  2,
  22,
  14,
  true
);

// 9. Epicardial Sulcus & Coronary Vessels
addTubePart(
  'Sulkus_Koronaria',
  [
    [-0.44, 0.08, 0.16],
    [-0.18, 0.09, 0.37],
    [0.12, 0.11, 0.39],
    [0.42, 0.10, 0.18],
  ],
  0.050,
  4,
  28,
  12,
  false
);
addTubePart(
  'Arteri_Koroner_LAD',
  [
    [0.06, 0.14, 0.40],
    [0.05, -0.08, 0.46],
    [0.12, -0.34, 0.44],
    [0.24, -0.58, 0.36],
    [0.34, -0.76, 0.24],
  ],
  0.022,
  5,
  28,
  10,
  false
);
addTubePart(
  'Arteri_Koroner_Diagonal',
  [
    [0.08, -0.18, 0.46],
    [0.24, -0.32, 0.42],
    [0.40, -0.46, 0.32],
  ],
  0.015,
  5,
  18,
  8,
  false
);
addTubePart(
  'Arteri_Koroner_Kanan',
  [
    [-0.18, 0.09, 0.39],
    [-0.36, -0.08, 0.36],
    [-0.42, -0.30, 0.26],
    [-0.34, -0.50, 0.18],
  ],
  0.018,
  5,
  22,
  8,
  false
);
addTubePart(
  'Vena_Kardiaka_Besar',
  [
    [0.09, 0.13, 0.41],
    [0.10, -0.10, 0.46],
    [0.18, -0.35, 0.43],
    [0.30, -0.56, 0.34],
  ],
  0.017,
  6,
  24,
  8,
  false
);

// ---- Serialize to glTF 2.0 Binary (.glb) ----
function align4(n) {
  return (n + 3) & ~3;
}

const bufferChunks = [];
let byteOffset = 0;

const gltf = {
  asset: {
    version: '2.0',
    generator: 'BioHeart AR Procedural Anatomy Builder',
  },
  scene: 0,
  scenes: [{ nodes: [] }],
  nodes: [],
  meshes: [],
  materials,
  buffers: [{ byteLength: 0 }],
  bufferViews: [],
  accessors: [],
};

for (let mIdx = 0; mIdx < meshes.length; mIdx++) {
  const { name, geometry, materialIndex } = meshes[mIdx];
  const posAttr = geometry.attributes.position;
  const normAttr = geometry.attributes.normal;
  const indexAttr = geometry.index;

  const posArray = new Float32Array(posAttr.array.length);
  posArray.set(posAttr.array);

  const normArray = new Float32Array(normAttr.array.length);
  normArray.set(normAttr.array);

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < posArray.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      if (posArray[i + k] < min[k]) min[k] = posArray[i + k];
      if (posArray[i + k] > max[k]) max[k] = posArray[i + k];
    }
  }

  const posBytes = Buffer.from(posArray.buffer);
  const posViewIdx = gltf.bufferViews.length;
  gltf.bufferViews.push({
    buffer: 0,
    byteOffset,
    byteLength: posBytes.byteLength,
    target: 34962,
  });
  bufferChunks.push(posBytes);
  byteOffset += posBytes.byteLength;
  const posPad = align4(byteOffset) - byteOffset;
  if (posPad) {
    bufferChunks.push(Buffer.alloc(posPad));
    byteOffset += posPad;
  }

  const posAccessorIdx = gltf.accessors.length;
  gltf.accessors.push({
    bufferView: posViewIdx,
    componentType: 5126,
    count: posAttr.count,
    type: 'VEC3',
    min,
    max,
  });

  const normBytes = Buffer.from(normArray.buffer);
  const normViewIdx = gltf.bufferViews.length;
  gltf.bufferViews.push({
    buffer: 0,
    byteOffset,
    byteLength: normBytes.byteLength,
    target: 34962,
  });
  bufferChunks.push(normBytes);
  byteOffset += normBytes.byteLength;
  const normPad = align4(byteOffset) - byteOffset;
  if (normPad) {
    bufferChunks.push(Buffer.alloc(normPad));
    byteOffset += normPad;
  }

  const normAccessorIdx = gltf.accessors.length;
  gltf.accessors.push({
    bufferView: normViewIdx,
    componentType: 5126,
    count: normAttr.count,
    type: 'VEC3',
  });

  let indicesAccessorIdx = undefined;
  if (indexAttr) {
    const useUint32 = posAttr.count > 65535;
    const idxArray = useUint32 ? new Uint32Array(indexAttr.array) : new Uint16Array(indexAttr.array);
    const idxBytes = Buffer.from(idxArray.buffer);
    const idxViewIdx = gltf.bufferViews.length;
    gltf.bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: idxBytes.byteLength,
      target: 34963,
    });
    bufferChunks.push(idxBytes);
    byteOffset += idxBytes.byteLength;
    const idxPad = align4(byteOffset) - byteOffset;
    if (idxPad) {
      bufferChunks.push(Buffer.alloc(idxPad));
      byteOffset += idxPad;
    }

    indicesAccessorIdx = gltf.accessors.length;
    gltf.accessors.push({
      bufferView: idxViewIdx,
      componentType: useUint32 ? 5125 : 5123,
      count: indexAttr.count,
      type: 'SCALAR',
    });
  }

  const primitive = {
    attributes: {
      POSITION: posAccessorIdx,
      NORMAL: normAccessorIdx,
    },
    material: materialIndex,
    mode: 4,
  };
  if (indicesAccessorIdx !== undefined) {
    primitive.indices = indicesAccessorIdx;
  }

  gltf.meshes.push({ name, primitives: [primitive] });
  gltf.nodes.push({ name, mesh: mIdx });
  gltf.scenes[0].nodes.push(mIdx);
}

gltf.buffers[0].byteLength = byteOffset;

const jsonString = JSON.stringify(gltf);
const jsonRaw = Buffer.from(jsonString, 'utf8');
const jsonPadLen = align4(jsonRaw.byteLength) - jsonRaw.byteLength;
const jsonBuffer = jsonPadLen > 0 ? Buffer.concat([jsonRaw, Buffer.alloc(jsonPadLen, 0x20)]) : jsonRaw;

const binBuffer = Buffer.concat(bufferChunks);
const totalLength = 12 + 8 + jsonBuffer.byteLength + 8 + binBuffer.byteLength;

const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(totalLength, 8);

const jsonChunkHeader = Buffer.alloc(8);
jsonChunkHeader.writeUInt32LE(jsonBuffer.byteLength, 0);
jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4);

const binChunkHeader = Buffer.alloc(8);
binChunkHeader.writeUInt32LE(binBuffer.byteLength, 0);
binChunkHeader.writeUInt32LE(0x004e4942, 4);

const glbBuffer = Buffer.concat([header, jsonChunkHeader, jsonBuffer, binChunkHeader, binBuffer]);

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'model_biologi.glb');
fs.writeFileSync(outFile, glbBuffer);
console.log(`Generated ${outFile} (${(glbBuffer.byteLength / 1024).toFixed(1)} KB, ${meshes.length} parts)`);
