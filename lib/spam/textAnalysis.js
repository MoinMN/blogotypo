
import { removeStopwords, eng } from "stopword";

export function analyzeTextPatterns(content = "") {
  const text = content
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ");

  // Tokenize using native JavaScript
  const words = text.match(/[\p{L}\p{N}]+/gu) || [];

  if (!words.length) {
    return {
      score: 0,
      reasons: [],
      statistics: {
        wordCount: 0,
        uniqueWordCount: 0,
        repetitionRatio: 0,
      },
    };
  }

  // Remove common English words
  const meaningfulWords = removeStopwords(words, eng);

  const frequency = {};

  for (const word of meaningfulWords) {
    if (word.length < 3) continue;

    frequency[word] = (frequency[word] || 0) + 1;
  }

  const repeatedWords = Object.entries(frequency)
    .filter(([, count]) => count >= 8);

  const meaningfulCount = meaningfulWords.length;
  const uniqueCount = Object.keys(frequency).length;

  const repetitionRatio =
    meaningfulCount > 0
      ? (meaningfulCount - uniqueCount) / meaningfulCount
      : 0;

  let score = 0;
  const reasons = [];

  if (repeatedWords.length >= 5) {
    score += 20;
    reasons.push("Excessive repetition of specific words");
  }

  if (meaningfulCount >= 100 && repetitionRatio > 0.45) {
    score += 20;
    reasons.push("Unusually high word repetition");
  }

  if (meaningfulCount >= 100 && uniqueCount < 30) {
    score += 15;
    reasons.push("Very low vocabulary diversity");
  }

  return {
    score: Math.min(score, 40),
    reasons,
    statistics: {
      wordCount: words.length,
      uniqueWordCount: uniqueCount,
      repetitionRatio: Number(repetitionRatio.toFixed(2)),
    },
  };
}
