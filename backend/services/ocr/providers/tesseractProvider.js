const { createWorker } = require('tesseract.js');

async function extractText(imgBuffer, lang = 'eng') {
  const worker = await createWorker(lang || 'eng');
  const { data: { text } } = await worker.recognize(imgBuffer);
  await worker.terminate();
  return text || '';
}

module.exports = { extractText };
