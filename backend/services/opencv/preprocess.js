const fs = require('fs');
const path = require('path');

function debugWrite(name, matOrBuffer) {
  if (process.env.OCR_DEBUG !== '1') return;
  const outDir = path.join(process.cwd(), 'tmp', 'ocr-debug');
  try { fs.mkdirSync(outDir, { recursive: true }); } catch (_) {}
  const p = path.join(outDir, name);
  if (Buffer.isBuffer(matOrBuffer)) {
    fs.writeFileSync(p, matOrBuffer);
    return;
  }
  try {
    const cv = require('opencv4nodejs');
    const buf = cv.imencode('.jpg', matOrBuffer);
    fs.writeFileSync(p, Buffer.from(buf));
  } catch (_) {
    // ignore
  }
}

async function preprocess(imgBuffer, opts = {}) {
  let cv;
  try {
    cv = require('opencv4nodejs');
  } catch (e) {
    console.warn('[OCR] OpenCV not available, skipping preprocessing');
    return imgBuffer;
  }

  try {
    let mat = cv.imdecode(imgBuffer);
    debugWrite('00_input.jpg', mat);

    // Convert to grayscale
    let gray = mat.cvtColor(cv.COLOR_BGR2GRAY);
    debugWrite('01_gray.jpg', gray);

    // Denoise (Gaussian blur)
    try {
      gray = gray.gaussianBlur(new cv.Size(3, 3), 0);
      debugWrite('02_blur.jpg', gray);
    } catch (_) {}

    // Global threshold (OTSU)
    let bin = gray.threshold(0, 255, cv.THRESH_BINARY + cv.THRESH_OTSU);
    debugWrite('03_thresh.jpg', bin);

    // Optional morphological opening to remove small noise
    try {
      const kernel = cv.getStructuringElement(cv.MORPH_RECT, new cv.Size(3, 3));
      bin = bin.morphologyEx(kernel, cv.MORPH_OPEN, new cv.Point(-1, -1), 1);
      debugWrite('04_open.jpg', bin);
    } catch (_) {}

    // TODO: Deskew/perspective correction could be added here if needed

    const processed = cv.imencode('.jpg', bin);
    debugWrite('05_output.jpg', processed);
    return Buffer.from(processed);
  } catch (e) {
    console.warn('[OCR] Preprocess failed:', e?.message || e);
    return imgBuffer;
  }
}

module.exports = { preprocess };
