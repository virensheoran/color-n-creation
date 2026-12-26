/**
 * Rebuilds src/components/iconData.ts from the Iconify responses cached in
 * raw-assets/icons (Solar Duotone Bold, CC BY 4.0, by 480 Design; WhatsApp
 * glyph from Simple Icons, CC0).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const solar = {
  ...JSON.parse(fs.readFileSync(path.join(root, 'raw-assets/icons/solar.json'), 'utf8')),
  icons: {
    ...JSON.parse(fs.readFileSync(path.join(root, 'raw-assets/icons/solar.json'), 'utf8')).icons,
    ...JSON.parse(fs.readFileSync(path.join(root, 'raw-assets/icons/solar-extra.json'), 'utf8')).icons,
  },
};
const simple = JSON.parse(fs.readFileSync(path.join(root, 'raw-assets/icons/simple.json'), 'utf8'));

const pick = {
  whatsapp: ['simple', 'whatsapp'],
  phone: ['solar', 'phone-bold-duotone'],
  arrowUpRight: ['solar', 'arrow-right-up-bold'],
  arrowRight: ['solar', 'arrow-right-bold'],
  arrowUp: ['solar', 'arrow-up-bold'],
  arrowDown: ['solar', 'arrow-down-bold'],
  car: ['solar', 'car-bold-duotone'],
  monitor: ['solar', 'monitor-bold-duotone'],
  cup: ['solar', 'cup-bold-duotone'],
  cart: ['solar', 'cart-large-bold-duotone'],
  layers: ['solar', 'layers-bold-duotone'],
  shieldCheck: ['solar', 'shield-check-bold-duotone'],
  mapPoint: ['solar', 'map-point-bold-duotone'],
  letter: ['solar', 'letter-bold-duotone'],
  checkCircle: ['solar', 'check-circle-bold'],
  hamburger: ['solar', 'hamburger-menu-bold'],
  closeCircle: ['solar', 'close-circle-bold'],
  printer: ['solar', 'printer-bold-duotone'],
  box: ['solar', 'box-bold-duotone'],
  chat: ['solar', 'chat-round-bold-duotone'],
  document: ['solar', 'document-text-bold-duotone'],
  delivery: ['solar', 'delivery-bold-duotone'],
};

let out = `// Generated from Iconify (Solar Duotone Bold + Simple Icons WhatsApp) by scripts/build-icons.mjs. Do not edit by hand.
// Solar icons by 480 Design (CC BY 4.0); WhatsApp glyph from Simple Icons (CC0).
export type IconName = keyof typeof ICONS;

export const ICONS = {
`;

for (const [name, [src, key]] of Object.entries(pick)) {
  const set = src === 'solar' ? solar : simple;
  const icon = set.icons[key];
  if (!icon) throw new Error(`missing icon: ${key}`);
  const body = icon.body.replace(/ fill="currentColor"/g, '');
  out += `  ${name}: { width: ${icon.width || set.width || 24}, height: ${icon.height || set.height || 24}, body: ${JSON.stringify(body)} },\n`;
}
out += '} as const;\n';

fs.writeFileSync(path.join(root, 'src/components/iconData.ts'), out);
console.log(`wrote src/components/iconData.ts (${Object.keys(pick).length} icons)`);
