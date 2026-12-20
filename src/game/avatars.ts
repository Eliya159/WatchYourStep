import { AvatarDef, AvatarId } from './types';

export const AVATARS: AvatarDef[] = [
  {
    id: 'nova',
    nameHe: 'נוֹבָה',
    gender: 'boy',
    species: 'red_panda',
    hairStyle: 'short',
    skinHex: 0x4d2213,
    hairHex: 0xd9581b,
    eyeHex: 0x5b2814,
    shirtHex: 0x8fd0ea,
    collarHex: 0x73b9d8,
    shortsHex: 0x3d434c,
    shoeHex: 0x4d2213,
    capHex: 0xd9581b,
    backpackHex: 0x2c486b,
    accentCss: '#ea580c',
  },
  {
    id: 'ilai',
    nameHe: 'עִילַאי',
    gender: 'boy',
    species: 'human',
    hairStyle: 'short',
    skinHex: 0xf4bd96,
    hairHex: 0x3b2314,
    eyeHex: 0x2563eb,
    shirtHex: 0x0284c7,
    collarHex: 0xfacc15,
    shortsHex: 0x1e293b,
    shoeHex: 0xef4444,
    capHex: 0x2563eb,
    backpackHex: 0xf97316,
    accentCss: '#0284c7',
  },
  {
    id: 'shoham',
    nameHe: 'שֹׁהַם',
    gender: 'girl',
    species: 'human',
    hairStyle: 'ponytail',
    skinHex: 0xfdcba6,
    hairHex: 0x6b3a1e,
    eyeHex: 0x15803d,
    shirtHex: 0xec4899,
    collarHex: 0x67e8f9,
    shortsHex: 0x312e81,
    shoeHex: 0xa855f7,
    capHex: 0xfacc15,
    backpackHex: 0x14b8a6,
    accentCss: '#ec4899',
  },
];

export function normalizeAvatarId(id: string | null | undefined): AvatarId {
  if (id === 'shoham' || id === 'noa' || id === 'maya') return 'shoham';
  if (id === 'ilai' || id === 'ori') return 'ilai';
  return 'nova';
}

export function getAvatarDef(id: string | null | undefined): AvatarDef {
  const cleanId = normalizeAvatarId(id);
  return AVATARS.find((a) => a.id === cleanId) ?? AVATARS[0];
}
