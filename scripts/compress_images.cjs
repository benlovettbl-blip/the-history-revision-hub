const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PATHS } = require('./config.cjs');
const sharp = require('sharp');

const imagesDir = PATHS.IMAGES;
const cachePath = path.join(imagesDir, '.image_cache.json');

let cache = {};
if (fs.existsSync(cachePath)) {
    try {
        cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
    } catch (e) {
        cache = {};
    }
}

const MAX_DIM = 2000;

function walkImages(dir, out = []) {
    if (!fs.existsSync(dir)) return out;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) {
            walkImages(full, out);
        } else if (/\.(jpg|jpeg|png)$/i.test(ent.name)) {
            out.push(full);
        }
    }
    return out;
}

(async () => {
    let compressedCount = 0;
    const files = walkImages(imagesDir);
    for (const filePath of files) {
        const relKey = path.relative(imagesDir, filePath).replace(/\\/g, '/');
        const stats = fs.statSync(filePath);
        
        // Skip small files (under 100KB)
        if (stats.size < 100 * 1024) continue;
        
        if (cache[relKey] === stats.mtimeMs || cache[path.basename(filePath)] === stats.mtimeMs) {
            continue; // Already compressed and unchanged
        }
        
        console.log(`Compressing ${relKey} (${Math.round(stats.size/1024)}KB)...`);
        
        try {
            const tmpPath = filePath + '.tmp';
            const meta = await sharp(filePath, { failOn: 'none', limitInputPixels: false }).metadata();
            let pipeline = sharp(filePath, { failOn: 'none', limitInputPixels: false }).rotate();
            if ((meta.width && meta.width > MAX_DIM) || (meta.height && meta.height > MAX_DIM)) {
                pipeline = pipeline.resize({ width: MAX_DIM, height: MAX_DIM, fit: 'inside', withoutEnlargement: true });
            }
            if (filePath.match(/\.png$/i)) {
                await pipeline.png({ quality: 85, compressionLevel: 9, palette: true }).toFile(tmpPath);
            } else {
                await pipeline.jpeg({ quality: 82, mozjpeg: true, progressive: true }).toFile(tmpPath);
            }
            
            const newStats = fs.statSync(tmpPath);
            if (newStats.size >= 5000 && newStats.size < stats.size * 0.95) {
                fs.renameSync(tmpPath, filePath);
                const finalStats = fs.statSync(filePath);
                cache[relKey] = finalStats.mtimeMs;
                compressedCount++;
                console.log(` -> Reduced to ${Math.round(finalStats.size/1024)}KB`);
            } else {
                fs.unlinkSync(tmpPath);
                cache[relKey] = stats.mtimeMs;
            }
        } catch (err) {
            if (fs.existsSync(filePath + '.tmp')) fs.unlinkSync(filePath + '.tmp');
            console.error(`Failed to compress ${relKey}:`, err.message);
        }
    }
    
    if (compressedCount > 0) {
        try {
            fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2));
        } catch (err) {
            console.warn(`⚠️ Warning: Failed to write image cache to ${cachePath}`, err.message);
        }
        console.log(`Successfully compressed ${compressedCount} images.`);
    } else {
        console.log('All images are already optimized.');
    }
})();
