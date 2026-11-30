import { checkDuplicateContent } from "./checkDuplicate.js";
import { extractContent } from "./extractContent.js";
import { SPAM_KEYWORDS } from "./spamKeywords.js";
import { parse } from "tldts";
import { analyzeTextPatterns } from "./textAnalysis.js";
import { removeStopwords, eng } from "stopword";

const SHORTENER_DOMAINS = [
  "bit.ly",
  "tinyurl.com",
  "cutt.ly",
  "is.gd",
  "rb.gy",
];

function normalizeText(text = "") {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim();
}

function getDomain(url) {
  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return null;
    }

    return parse(parsedUrl.hostname).domain || null;
  } catch {
    return null;
  }
}

function countKeywordMatches(text, keywords) {
  return keywords.filter((keyword) =>
    text.includes(keyword.toLowerCase())
  );
}

export function analyzeSpam({
  title = "",
  content = "",
  categories = [],
  existingBlogs = [],
}) {
  const extracted = extractContent(content);

  const normalizedTitle = normalizeText(title);
  const normalizedContent = normalizeText(extracted.text);

  const combinedText = `${normalizedTitle} ${normalizedContent}`;

  let score = 0;
  const reasons = [];

  // Duplicate content detection
  const duplicateResult = checkDuplicateContent(
    content,
    existingBlogs
  );

  if (duplicateResult.isDuplicate) {
    score += 40;

    reasons.push(
      `Possible duplicate content (${duplicateResult.similarity}% similarity)`
    );
  }

  // 1. Content length
  if (normalizedContent.length < 100) {
    score += 10;
    reasons.push("Very short content");
  }

  // 2. Repeated words
  const words = normalizedContent.match(/[\p{L}\p{N}]+/gu) || [];

  // Remove common words such as "the", "and", "is", and "to".
  const meaningfulWords = removeStopwords(words, eng);

  const wordCounts = {};

  for (const word of meaningfulWords) {
    if (word.length >= 4) {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    }
  }

  const repeatedWords = Object.entries(wordCounts)
    .filter(([, count]) => count >= 8)
    .map(([word]) => word);

  if (repeatedWords.length >= 3) {
    score += 20;
    // reasons.push(`Excessive repeated keywords: ${repeatedWords.join(", ")}`);
  }

  const textAnalysis = analyzeTextPatterns(extracted.text);

  score += textAnalysis.score;
  reasons.push(...textAnalysis.reasons);

  // 3. Suspicious keyword categories
  for (const [category, keywords] of Object.entries(SPAM_KEYWORDS)) {
    const matches = countKeywordMatches(combinedText, keywords);

    if (matches.length > 0) {
      const points = Math.min(matches.length * 15, 35);

      score += points;

      reasons.push(
        `${category}: ${matches.join(", ")}`
      );
    }
  }

  // 4. Link analysis
  const links = extracted.links;

  if (links.length > 5) {
    score += 15;
    reasons.push("Excessive links");
  }

  const domains = new Set();

  let shortenerCount = 0;

  for (const link of links) {
    const domain = getDomain(link.url);

    if (!domain) continue;

    domains.add(domain);

    if (SHORTENER_DOMAINS.includes(domain)) {
      shortenerCount++;
    }
  }

  if (domains.size >= 4) {
    score += 15;
    reasons.push("Links to many different domains");
  }

  if (shortenerCount >= 2) {
    score += 15;
    reasons.push("Multiple shortened URLs");
  }

  // 5. Excessive uppercase
  const letters = extracted.text.match(/\p{L}/gu) || [];
  const uppercase = extracted.text.match(/\p{Lu}/gu) || [];

  if (
    letters.length >= 100 &&
    uppercase.length / letters.length > 0.35
  ) {
    score += 10;
    reasons.push("Excessive uppercase text");
  }

  // Keep score between 0 and 100
  score = Math.min(score, 100);

  let status = "allow";

  if (score >= 60) {
    status = "review";
  } else if (score >= 30) {
    status = "flag";
  }

  return {
    score,
    status,
    isSpam: status === "review",
    reasons,
    duplicate: duplicateResult,
    textAnalysis: textAnalysis.statistics,
    statistics: {
      contentLength: normalizedContent.length,
      wordCount: words.length,
      linkCount: links.length,
      uniqueDomains: domains.size,
      categoriesCount: categories.length,
    },
  };
}
