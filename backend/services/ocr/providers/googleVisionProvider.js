async function extractText(imgBuffer, lang = 'eng') {
  try {
    // Lazy import: keep optional
    const vision = require('@google-cloud/vision');
    const client = new vision.ImageAnnotatorClient();
    const [result] = await client.documentTextDetection({ image: { content: imgBuffer } });
    const text = result.fullTextAnnotation?.text || result.textAnnotations?.[0]?.description || '';
    return text || '';
  } catch (e) {
    throw new Error("Google Vision not configured. Install '@google-cloud/vision', set credentials, or switch OCR_PROVIDER.");
  }
}

module.exports = { extractText };
