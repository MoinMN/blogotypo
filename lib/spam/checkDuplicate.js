import { distance } from "fastest-levenshtein";
import { extractContent } from "./extractContent.js";

function normalizeForComparison(content = "") {
  return extractContent(content)
    .text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function calculateSimilarity(textA, textB) {
  if (!textA || !textB) return 0;

  const maxLength = Math.max(textA.length, textB.length);
  const difference = distance(textA, textB);

  return Math.round((1 - difference / maxLength) * 100);
}

export function checkDuplicateContent(newContent, existingBlogs = []) {
  const normalizedNew = normalizeForComparison(newContent);

  if (normalizedNew.length < 100) {
    return {
      isDuplicate: false,
      similarity: 0,
      matchedBlogId: null,
    };
  }

  let bestMatch = {
    isDuplicate: false,
    similarity: 0,
    matchedBlogId: null,
  };

  for (const blog of existingBlogs) {
    const normalizedExisting = normalizeForComparison(blog.content);

    if (normalizedExisting.length < 100) continue;

    const similarity = calculateSimilarity(
      normalizedNew,
      normalizedExisting
    );

    if (similarity > bestMatch.similarity) {
      bestMatch = {
        isDuplicate: similarity >= 90,
        similarity,
        matchedBlogId: blog._id,
      };
    }
  }

  return bestMatch;
}