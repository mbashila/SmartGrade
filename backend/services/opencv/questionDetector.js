const path = require('path');
const fs = require('fs');

function debugWrite(name, buf) {
  if (process.env.OCR_DEBUG !== '1') return;
  const outDir = path.join(process.cwd(), 'tmp', 'ocr-debug');
  try { fs.mkdirSync(outDir, { recursive: true }); } catch (_) {}
  fs.writeFileSync(path.join(outDir, name), buf);
}

async function detectQuestionNumbers(imgBuffer, lang = 'eng') {
  let cv;
  try {
    cv = require('opencv4nodejs');
  } catch (e) {
    console.warn('[OCR] OpenCV not available, skipping question number detection');
    return [];
  }

  const { extractText } = require('../ocr');

  try {
    const mat = cv.imdecode(imgBuffer);
    const h = mat.rows, w = mat.cols;

    // Preprocess: grayscale -> threshold (OTSU)
    let gray = mat.cvtColor(cv.COLOR_BGR2GRAY);
    let bin = gray.threshold(0, 255, cv.THRESH_BINARY + cv.THRESH_OTSU);

    // Focus on the left margin where numbers usually appear (left 25%)
    const roi = new cv.Rect(0, 0, Math.floor(w * 0.28), h);
    let left = bin.getRegion(roi);

    // Find contours in left region
    const contours = left.findContours(cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    // Select candidate boxes with reasonable size
    const candidates = contours
      .map((c) => c.boundingRect())
      .filter((r) => {
        const area = r.width * r.height;
        // Heuristics for typical number glyphs
        const minH = Math.max(14, Math.floor(h * 0.015));
        const maxH = Math.max(26, Math.floor(h * 0.08));
        return area > 60 && r.height >= minH && r.height <= maxH && r.width <= Math.floor(w * 0.18);
      })
      .sort((a, b) => a.y - b.y);

    // Merge overlapping/nearby boxes vertically to avoid duplicates
    const merged = [];
    const tol = Math.floor(h * 0.015) + 6;
    for (const r of candidates) {
      if (merged.length === 0) { merged.push(r); continue; }
      const last = merged[merged.length - 1];
      if (Math.abs((r.y + r.height / 2) - (last.y + last.height / 2)) < tol) {
        // merge
        const x = Math.min(last.x, r.x);
        const y = Math.min(last.y, r.y);
        const x2 = Math.max(last.x + last.width, r.x + r.width);
        const y2 = Math.max(last.y + last.height, r.y + r.height);
        merged[merged.length - 1] = new cv.Rect(x, y, x2 - x, y2 - y);
      } else {
        merged.push(r);
      }
    }

    // OCR each merged candidate to extract numbers
    const detections = [];
    for (let i = 0; i < merged.length; i++) {
      const r = merged[i];
      const roiMat = left.getRegion(r);
      const buf = Buffer.from(cv.imencode('.jpg', roiMat));
      debugWrite(`num_roi_${i}.jpg`, buf);
      const raw = await extractText(buf, lang);
      const m = (raw || '').replace(/\s+/g, '').match(/(\d{1,3})/);
      if (!m) continue;
      const num = parseInt(m[1], 10);
      if (!Number.isFinite(num)) continue;
      detections.push({ number: num, y: r.y, box: { x: r.x, y: r.y, width: r.width, height: r.height } });
    }

    // Deduplicate by number, keep top-most instance
    const seen = new Set();
    const out = [];
    for (const d of detections.sort((a, b) => a.y - b.y)) {
      if (seen.has(d.number)) continue;
      seen.add(d.number);
      out.push({ number: d.number, y: d.y, box: d.box });
    }

    return out;
  } catch (e) {
    console.warn('[OCR] questionDetector failed:', e?.message || e);
    return [];
  }
}

module.exports = { detectQuestionNumbers };
