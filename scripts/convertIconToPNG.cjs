const fs = require('fs');
const path = require('path');

// Simple SVG to PNG converter using built-in Canvas API
// This requires 'sharp' library which you can install with: npm install sharp

const sharp = require('sharp');

async function convertSvgToPng() {
  try {
    const svgPath = path.join(__dirname, '../public/icon.svg');
    const pngPath = path.join(__dirname, '../public/icon-1024.png');
    
    console.log('Converting SVG to PNG...');
    console.log(`Input: ${svgPath}`);
    console.log(`Output: ${pngPath}`);
    
    // Read SVG file
    const svgBuffer = fs.readFileSync(svgPath);
    
    // Convert SVG to PNG at 1024x1024
    await sharp(svgBuffer, { density: 300 })
      .png()
      .resize(1024, 1024, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .toFile(pngPath);
    
    // Also create smaller sizes for favicon
    const sizes = [
      { size: 192, name: 'icon-192.png' },
      { size: 256, name: 'icon-256.png' },
      { size: 512, name: 'icon-512.png' }
    ];
    
    for (const { size, name } of sizes) {
      await sharp(svgBuffer, { density: 300 })
        .png()
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .toFile(path.join(__dirname, '../public', name));
      
      console.log(`✓ Created ${name} (${size}x${size})`);
    }
    
    console.log(`✓ Successfully created icon-1024.png (1024x1024)`);
    console.log('\nFiles created:');
    console.log('  - public/icon-1024.png (1024x1024) - Main app icon');
    console.log('  - public/icon-512.png (512x512) - Large icon');
    console.log('  - public/icon-256.png (256x256) - Medium icon');
    console.log('  - public/icon-192.png (192x192) - Small icon');
    
  } catch (error) {
    console.error('Error converting SVG to PNG:', error.message);
    console.error('\nTo fix this, install sharp:');
    console.error('npm install sharp');
    process.exit(1);
  }
}

convertSvgToPng();
