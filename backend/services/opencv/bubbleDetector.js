const path = require('path');
const fs = require('fs');

function debugOut(name, buf) {
  if (process.env.OCR_DEBUG !== '1') return;
  const outDir = path.join(process.cwd(), 'tmp', 'ocr-debug');
  try { fs.mkdirSync(outDir, { recursive: true }); } catch (_) {}
  fs.writeFileSync(path.join(outDir, name), buf);
}

function circularity(cnt) {
  const peri = cnt.arcLength(true);
  const area = cnt.area;
  if (!area || !peri) return 0;
  // 4πA/P^2 close to 1 for circles
  return (4 * Math.PI * area) / (peri * peri);
}

// Detect selected options using OpenCV (no OCR here). OCR will map numbers/options elsewhere.
async function detectSelections(imgBuffer, qNumbers = [], optionsPerRow = 5) {
  let cv;
  try { cv = require('opencv4nodejs'); } catch (e) {
    console.warn('[OCR] OpenCV not available, skipping bubble detection');
    return {};
  }

  try {
    const mat = cv.imdecode(imgBuffer);
    const gray = mat.cvtColor(cv.COLOR_BGR2GRAY);

    // Clean & binarize
    const blurred = gray.gaussianBlur(new cv.Size(5, 5), 0);
    let bin = blurred.adaptiveThreshold(255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY_INV, 31, 10);

    // Morph open to remove noise
    const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(3, 3));
    bin = bin.morphologyEx(kernel, cv.MORPH_OPEN, new cv.Point(-1, -1), 1);

    debugOut('bubbles_bin.jpg', Buffer.from(cv.imencode('.jpg', bin)));

    // Find contours
    const contours = bin.findContours(cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    // Filter by size and circularity
    const h = mat.rows, w = mat.cols;
    const minArea = (w * h) * 0.00003; // heuristic
    const maxArea = (w * h) * 0.01;

    const bubbles = contours.map(c => ({ rect: c.boundingRect(), cnt: c, circ: circularity(c) }))
      .filter(({ rect, cnt, circ }) => {
        const area = rect.width * rect.height;
        return area > minArea && area < maxArea && circ > 0.55; // roughly circular
      })
      .map(({ rect, cnt, circ }) => {
        const mask = new cv.Mat.zeros(h, w, cv.CV_8UC1);
        cnt.drawContours(mask, -1, new cv.Vec(255, 255, 255), -1);
        const roi = gray.bitwiseAnd(gray, mask);
        // compute mean intensity inside
        const mean = roi.mean()[0];
        const cx = rect.x + rect.width / 2;
        const cy = rect.y + rect.height / 2;
        return { x: cx, y: cy, rect, circ, fill: 255 - mean }; // higher => darker
      });

    // If no qNumbers provided, try to cluster by Y rows
    let rows = [];
    if (!qNumbers || qNumbers.length === 0) {
      const ys = bubbles.map(b => b.y).sort((a, b) => a - b);
      const tol = (h * 0.012) + 6;
      for (const b of bubbles.sort((a, b) => a.y - b.y)) {
        const r = rows.find(row => Math.abs(row.y - b.y) < tol);
        if (r) { r.items.push(b); r.y = (r.y * r.items.length + b.y) / (r.items.length + 1); }
        else { rows.push({ y: b.y, items: [b] }); }
      }
      // Map rows to sequential numbers 1..N
      rows.sort((a, b) => a.y - b.y);
      const selections = {};
      rows.forEach((row, i) => {
        const items = row.items.sort((a, b) => a.x - b.x);
        if (items.length === 0) return;
        // pick darkest as selected
        const chosen = items.reduce((m, p) => (p.fill > m.fill ? p : m), items[0]);
        const idx = items.indexOf(chosen);
        const letter = String.fromCharCode('A'.charCodeAt(0) + Math.min(idx, optionsPerRow - 1));
        selections[i + 1] = letter;
      });
      return selections;
    }

    // If question numbers provided, map bubbles to nearest Y
    const selections = {};
    const tolY = (h * 0.012) + 8;
    for (const q of [...qNumbers].sort((a, b) => a.y - b.y)) {
      const candidates = bubbles.filter(b => Math.abs(b.y - q.y) < tolY).sort((a, b) => a.x - b.x);
      if (candidates.length === 0) continue;
      const chosen = candidates.reduce((m, p) => (p.fill > m.fill ? p : m), candidates[0]);
      const idx = candidates.indexOf(chosen);
      const letter = String.fromCharCode('A'.charCodeAt(0) + Math.min(idx, optionsPerRow - 1));
      selections[q.number] = letter;
    }

    return selections;
  } catch (e) {
    console.warn('[OCR] bubbleDetector failed:', e?.message || e);
    return {};
  }
}

module.exports = { detectSelections };
