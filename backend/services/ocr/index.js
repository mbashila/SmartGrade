const { preprocess } = require('../opencv/preprocess');
const tesseractProvider = require('./providers/tesseractProvider');
const ocrSpaceProvider = require('./providers/ocrSpaceProvider');
const googleVisionProvider = require('./providers/googleVisionProvider');

async function extractText(imgBuffer, lang = 'eng') {
  const useCv = (process.env.OCR_PREPROCESS || '').toLowerCase() === 'opencv';
  const bufferToUse = useCv ? await preprocess(imgBuffer) : imgBuffer;

  let provider = process.env.OCR_PROVIDER;
  // Recommended default: if OCRSPACE_API_KEY is present and no explicit provider, use ocrspace
  if (!provider && process.env.OCRSPACE_API_KEY) provider = 'ocrspace';
  provider = (provider || 'tesseract').toLowerCase();
  switch (provider) {
    case 'ocrspace':
      return await ocrSpaceProvider.extractText(bufferToUse, lang);
    case 'google':
    case 'vision':
      return await googleVisionProvider.extractText(bufferToUse, lang);
    case 'tesseract':
    default:
      return await tesseractProvider.extractText(bufferToUse, lang);
  }
}

module.exports = { extractText };
