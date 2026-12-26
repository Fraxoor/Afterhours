import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// GLTFExporter uses FileReader for the binary GLB path; Node has no DOM.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        this.onloadend?.();
      });
    }
  };
}

const outDir = resolve(fileURLToPath(new URL('../public/assets/models', import.meta.url)));
mkdirSync(outDir, { recursive: true });

const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a3b, roughness: 0.85 });
const darkWood = new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 0.9 });
const brass = new THREE.MeshStandardMaterial({ color: 0xe0a458, roughness: 0.45, metalness: 0.4 });
const stone = new THREE.MeshStandardMaterial({ color: 0xcfd3cf, roughness: 0.95 });
const waterMaterial = new THREE.MeshStandardMaterial({
  color: 0x5f9aa8,
  roughness: 0.2,
  metalness: 0.0,
});

function makeSign() {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.4), darkWood);
  base.position.y = 0.25;
  group.add(base);

  const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 0.45), wood);
  post.position.y = 1.95;
  group.add(post);

  const board = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.0, 0.24), wood);
  board.position.set(0, 3.1, 0.46);
  board.rotation.x = -0.06;
  group.add(board);

  const bar = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.3, 0.32), brass);
  bar.position.set(0, 4.25, 0.46);
  group.add(bar);

  return group;
}

function makeFountain() {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.4, 24), stone);
  plinth.position.y = 0.2;
  group.add(plinth);

  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.4, 1.1, 24, 1, true),
    stone,
  );
  basin.position.y = 1.0;
  group.add(basin);

  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.1, 24), waterMaterial);
  water.position.y = 1.5;
  group.add(water);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.35, 0.85, 16), stone);
  bowl.position.y = 1.95;
  group.add(bowl);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.15, 8), stone);
  spout.position.y = 1.3;
  group.add(spout);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 8, 32), brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.55;
  group.add(rim);

  return group;
}

const models = [
  ['store-sign.glb', makeSign()],
  ['fountain.glb', makeFountain()],
];

async function exportModel(filename, scene) {
  await new Promise((resolvePromise, reject) => {
    new GLTFExporter().parse(
      scene,
      (result) => {
        const write = (data) => {
          const buffer =
            data instanceof ArrayBuffer ? Buffer.from(data) : Buffer.from(data);
          writeFileSync(resolve(outDir, filename), buffer);
          resolvePromise();
        };
        if (typeof Blob !== 'undefined' && result instanceof Blob) {
          result
            .arrayBuffer()
            .then((buffer) => write(Buffer.from(buffer)))
            .catch(reject);
          return;
        }
        write(result);
      },
      (error) => reject(error),
      { binary: true },
    );
  });
  console.log(`wrote public/assets/models/${filename}`);
}

for (const [filename, scene] of models) {
  await exportModel(filename, scene);
}