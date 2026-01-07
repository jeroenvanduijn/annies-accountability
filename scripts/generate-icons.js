// This script generates PNG icons from SVG
// Run with: node scripts/generate-icons.js
// Requires: npm install sharp

const fs = require('fs');
const path = require('path');

// SVG template for the icon
const createSvg = (size, maskable = false) => {
  const padding = maskable ? size * 0.1 : 0;
  const innerSize = size - (padding * 2);
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = innerSize / 2;
  const fontSize = innerSize * 0.45;
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="${maskable ? '#E34234' : 'transparent'}"/>
  <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="#E34234"/>
  <text 
    x="${centerX}" 
    y="${centerY}" 
    font-family="Inter, system-ui, sans-serif" 
    font-size="${fontSize}" 
    font-weight="600" 
    fill="white" 
    text-anchor="middle" 
    dominant-baseline="central"
  >A</text>
</svg>`;
};

// Create icons directory if it doesn't exist
const publicDir = path.join(__dirname, '..', 'public');

// Write SVG files (can be converted to PNG with tools like sharp or Inkscape)
const sizes = [
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-maskable-192.png', size: 192, maskable: true },
  { name: 'icon-maskable-512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180, maskable: false },
  { name: 'favicon.svg', size: 32, maskable: false },
];

// For development, create SVG versions
sizes.forEach(({ name, size, maskable }) => {
  const svgName = name.replace('.png', '.svg');
  const svg = createSvg(size, maskable);
  fs.writeFileSync(path.join(publicDir, svgName), svg);
  console.log(`Created ${svgName}`);
});

console.log('\\nSVG icons created. To convert to PNG:');
console.log('1. Use an online converter like cloudconvert.com');
console.log('2. Or install sharp: npm install sharp');
console.log('3. Then update this script to use sharp for conversion');
