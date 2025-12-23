async function extractText(imgBuffer, lang = 'eng') {
  if (!process.env.OCRSPACE_API_KEY) {
    throw new Error('OCRSPACE_API_KEY is not configured');
  }
  if (typeof fetch !== 'function') {
    throw new Error("Global fetch is not available. Use Node 18+ or switch OCR_PROVIDER to 'tesseract'.");
  }

  const base64 = imgBuffer.toString('base64');
  const dataUrl = `data:image/jpeg;base64,${base64}`;
  const params = new URLSearchParams();
  params.append('apikey', process.env.OCRSPACE_API_KEY);
  params.append('language', lang || 'eng');
  params.append('OCREngine', '2');
  params.append('isOverlayRequired', 'false');
  params.append('base64Image', dataUrl);

  const res = await fetch('https://api.ocr.space/parse/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  const data = await res.json();
  if (!res.ok || !data || data.IsErroredOnProcessing) {
    const msg = data?.ErrorMessage || data?.ErrorDetails || data?.statusText || 'OCR.space request failed';
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }

  const text = data.ParsedResults?.[0]?.ParsedText || '';
  return text;
}

module.exports = { extractText };
