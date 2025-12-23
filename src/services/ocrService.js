import authService from "./authService";
import { API_ENDPOINTS } from "../config/api";

// Extract MCQs from an image (base64 data URL or raw base64)
export async function extractMCQs(imageBase64, lang = "eng") {
  await authService.initialize();
  const payload = {
    image: imageBase64,
    lang,
  };
  const res = await authService.apiRequest("/ocr/mcq", {
    method: "POST",
    body: payload,
  });
  return res;
}

// Extract MCQ answers from an image (base64 data URL or raw base64)
export async function extractMCQAnswers(imageBase64, lang = "eng", answerKey) {
  await authService.initialize();
  const payload = { image: imageBase64, lang };
  if (answerKey) payload.answerKey = answerKey;
  const res = await authService.apiRequest("/ocr/mcq-answers", {
    method: "POST",
    body: payload,
  });
  return res;
}

export async function extractEssay(imageBase64, lang = "eng") {
  await authService.initialize();
  const payload = { image: imageBase64, lang };
  const res = await authService.apiRequest("/ocr/essay", {
    method: "POST",
    body: payload,
  });
  return res;
}

export async function extractPhrases(imageBase64, lang = "eng") {
  await authService.initialize();
  const payload = { image: imageBase64, lang };
  const res = await authService.apiRequest("/ocr/phrase", {
    method: "POST",
    body: payload,
  });
  return res;
}
