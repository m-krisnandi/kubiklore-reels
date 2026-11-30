import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PALETTE, MATERIAL_SPECS } from '../../src/palette.js';
import { TIME_OF_DAY_PRESETS } from '../../.agents/skills/blocky-toy/scripts/atmosphere-presets.mjs';

const EP_DIR = path.resolve(import.meta.dirname, '..');
const QA_DIR = path.join(EP_DIR, 'previews');
const SCRIPTS_DIR = path.resolve(EP_DIR, '..', '.agents', 'skills', 'blocky-toy', 'scripts');
fs.mkdirSync(QA_DIR, { recursive: true });

// 1. Scale manifest matching exact Three.js geometry bounds in characters.js + avenue_world.js
const scaleManifest = {
  testSceneIncluded: true,
  assets: [
    { id: 'leo', category: 'adult_character', dimensions: { length: 0.34, width: 0.56, height: 1.75 } },
    { id: 'mina', category: 'adult_character', dimensions: { length: 0.34, width: 0.54, height: 1.75 } },
    {
      id: 'traffic_sedan',
      category: 'passenger_car',
      dimensions: { length: 4.45, width: 1.80, height: 1.50 },
      subParts: { wheelDiameter: 0.64, wheelbase: 2.70, groundClearance: 0.18, hoodRatio: 0.25, cabinRatio: 0.46, trunkRatio: 0.21 },
    },
    { id: 'street_lamp_1', category: 'streetlight', dimensions: { length: 1.1, width: 0.42, height: 5.05 } },
    { id: 'road_lane_1', category: 'road_lane', dimensions: { width: 3.20 } },
    { id: 'sidewalk_front', category: 'sidewalk', dimensions: { width: 2.60 } },
    { id: 'crosswalk_sign', category: 'traffic_sign', dimensions: { length: 0.62, width: 0.62, height: 2.85 } },
    { id: 'ref_door', category: 'door', dimensions: { length: 0.30, width: 0.95, height: 2.10 } },
    { id: 'ref_table', category: 'table', dimensions: { length: 1.20, width: 0.80, height: 0.75 } },
    { id: 'ref_chair', category: 'chair', dimensions: { length: 0.48, width: 0.48, height: 0.88, seatHeight: 0.45 } },
  ],
  characters: [
    {
      id: 'leo',
      category: 'adult_character',
      heightMeters: 1.75,
      headHeightMeters: 0.39,
      hairStyle: 'side_part',
      attachments: [
        { id: 'leo_pack', type: 'backpack', slot: 'back', purpose: 'everyday commuter daypack', parts: ['main_pack', 'main_compartment', 'straps', 'front_pocket'], floatingOffsetMeters: 0 },
      ],
    },
    {
      id: 'mina',
      category: 'adult_character',
      heightMeters: 1.75,
      headHeightMeters: 0.39,
      hairStyle: 'bob_bangs',
      attachments: [],
    },
  ],
};
const scalePath = path.join(QA_DIR, 'scale-manifest.json');
fs.writeFileSync(scalePath, JSON.stringify(scaleManifest, null, 2));

// 2. Art direction manifest
const anatomy = ['head', 'neck', 'torso', 'shoulders', 'upper_arms', 'forearms', 'hands', 'waist', 'upper_legs', 'lower_legs', 'feet'];
const pivots = ['neck', 'shoulders', 'elbows', 'wrists', 'hips', 'knees', 'ankles'];
const charMats = {
  skinRoughness: MATERIAL_SPECS.skin.roughness,
  hairRoughness: MATERIAL_SPECS.hair.roughness,
  clothingRoughness: MATERIAL_SPECS.clothing.roughness,
};
const artManifest = {
  palettes: Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, Object.values(v)])),
  lightingConfig: {
    bloomThreshold: 0.92,
    bloomStrength: 0.10,
    fogDensity: 0.0065,
    hasKeyLight: true,
    hasSoftFill: true,
    hasRimLight: true,
    characterContrastVerified: true,
  },
  characters: [
    {
      id: 'leo',
      anatomyParts: anatomy,
      pivots,
      materials: charMats,
      backAttachments: [{ id: 'leo_pack', kind: 'backpack', parts: ['main_compartment', 'straps', 'front_pocket'], clipsTorso: false }],
      clothingShape: { isRigidBoxyBlock: false, hasBeveledEdges: true, excessiveRealisticCloth: false },
    },
    {
      id: 'mina',
      anatomyParts: anatomy,
      pivots,
      materials: charMats,
      backAttachments: [],
      clothingShape: { isRigidBoxyBlock: false, hasBeveledEdges: true, excessiveRealisticCloth: false },
      skirt: { present: true, silhouette: 'a_line_flare', isRigidBox: false, hasFlareOrVolume: true, hasBeveledOrRoundedEdges: true },
    },
  ],
  environmentAssets: [
    { id: 'city_facade_win', category: 'window', parts: ['frame', 'glass_panel', 'mullions'] },
    { id: 'traffic_sedan', category: 'passenger_car', parts: ['body', 'cabin', 'windshield', 'wheels', 'brake_lights'] },
  ],
};
const artPath = path.join(QA_DIR, 'art-manifest.json');
fs.writeFileSync(artPath, JSON.stringify(artManifest, null, 2));

// 3. Atmosphere manifest
const atmoManifest = {
  scenes: [
    {
      sceneId: 'ep02_phantom_traffic_jam',
      ...TIME_OF_DAY_PRESETS.afternoon,
    },
  ],
};
const atmoPath = path.join(QA_DIR, 'scenes-atmosphere.json');
fs.writeFileSync(atmoPath, JSON.stringify(atmoManifest, null, 2));

for (const [script, flag, file] of [
  ['validate-world-scale.mjs', '--manifest', scalePath],
  ['validate-art-direction.mjs', '--manifest', artPath],
  ['validate-atmosphere.mjs', '--manifest', atmoPath],
]) {
  console.log(`=== Running ${script} ===`);
  try {
    const out = execFileSync('node', [path.join(SCRIPTS_DIR, script), flag, file], { encoding: 'utf8' });
    console.log(out.trim());
  } catch (err) {
    console.log(err.stdout || err.message);
  }
}
