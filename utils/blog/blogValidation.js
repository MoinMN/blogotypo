const LIMITS = {
  titleMin: 10,
  titleMax: 180,
  contentMin: 100,
  contentMax: 300000,
  categoriesMin: 1,
  categoriesMax: 8,
  categoryMin: 2,
  categoryMax: 30,
  categoryTotalMax: 200,
};

const CATEGORY_PATTERN = /^[\p{L}\p{M} ]+$/u;

// Normalize title and category whitespace.
export const normalizeText = (value = "") =>
  String(value)
    .normalize("NFC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Preserve rich-text formatting in HTML content.
export const normalizeContent = (value = "") =>
  String(value)
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim();

// Extract visible text from HTML for content validation.
export const getVisibleText = (content = "") =>
  String(content)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

export const validateBlogData = ({
  title,
  content,
  categories,
}) => {
  const errors = [];
  const warnings = [];

  const cleanTitle = normalizeText(title);
  const cleanContent = normalizeContent(content);

  const cleanCategories = [
    ...new Map(
      (categories || [])
        .map(normalizeText)
        .filter(Boolean)
        .map((category) => [
          category.toLowerCase(),
          category,
        ])
    ).values(),
  ];

  // TITLE VALIDATION
  if (cleanTitle.length < LIMITS.titleMin) {
    errors.push(
      `Title must contain at least ${LIMITS.titleMin} characters.`
    );
  }

  if (cleanTitle.length > LIMITS.titleMax) {
    errors.push(
      `Title cannot exceed ${LIMITS.titleMax} characters.`
    );
  }

  if (!/[\p{L}]/u.test(cleanTitle)) {
    errors.push("Title must contain at least one letter.");
  }

  if (/^(.)\1{7,}$/u.test(cleanTitle.replace(/\s/g, ""))) {
    errors.push("Title contains excessive repeated characters.");
  }

  // CONTENT VALIDATION
  const visibleContent = getVisibleText(cleanContent);

  if (visibleContent.length < LIMITS.contentMin) {
    errors.push(
      `Blog content must contain at least ${LIMITS.contentMin} readable characters.`
    );
  }

  if (cleanContent.length > LIMITS.contentMax) {
    errors.push(
      `Blog content cannot exceed ${LIMITS.contentMax.toLocaleString()} characters.`
    );
  }

  // CATEGORY VALIDATION
  if (cleanCategories.length < LIMITS.categoriesMin) {
    errors.push("At least one category is required.");
  }

  if (cleanCategories.length > LIMITS.categoriesMax) {
    errors.push(
      `Maximum ${LIMITS.categoriesMax} categories are allowed.`
    );
  }

  const invalidCategories = cleanCategories.filter(
    (category) => !CATEGORY_PATTERN.test(category)
  );

  if (invalidCategories.length > 0) {
    errors.push(
      `Categories can contain only letters and spaces, with no numbers or special characters: ${invalidCategories
        .slice(0, 3)
        .join(", ")}`
    );
  }

  if (
    cleanCategories.some(
      (category) =>
        category.length < LIMITS.categoryMin ||
        category.length > LIMITS.categoryMax ||
        !/[\p{L}]/u.test(category)
    )
  ) {
    errors.push(
      "Each category must contain 2–30 characters and at least one letter."
    );
  }

  const totalCategoryLength = cleanCategories.join(",").length;

  if (totalCategoryLength > LIMITS.categoryTotalMax) {
    errors.push("Total category text cannot exceed 200 characters.");
  }

  // REPEATED WORD DETECTION
  const words = visibleContent
    .toLowerCase()
    .match(/[\p{L}\p{N}]{3,}/gu) || [];

  const wordCounts = new Map();

  words.forEach((word) => {
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  });

  const repeatedWords = [...wordCounts.entries()]
    .filter(([word, count]) => {
      return count >= 12 && count / Math.max(words.length, 1) > 0.03;
    })
    .map(([word]) => word);

  if (repeatedWords.length > 0) {
    warnings.push(
      `Repeated keywords detected: ${repeatedWords.slice(0, 5).join(", ")}`
    );
  }

  // SUSPICIOUS URL DETECTION
  const urls = cleanContent.match(
    /https?:\/\/[^\s<>"']+/gi
  ) || [];

  const suspiciousDomains = [
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "cutt.ly",
    "rb.gy",
    "is.gd",
  ];

  const suspiciousLinks = urls.filter((url) => {
    try {
      const hostname = new URL(url).hostname.toLowerCase();

      return suspiciousDomains.some(
        (domain) =>
          hostname === domain ||
          hostname.endsWith("." + domain)
      );
    } catch {
      return false;
    }
  });

  if (suspiciousLinks.length > 0) {
    warnings.push(
      "Shortened URLs detected. Please verify your external links."
    );
  }

  if (urls.length > 10) {
    warnings.push(
      "Your blog contains many external links. Please review them."
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    cleanTitle,
    cleanContent,
    cleanCategories,
  };
};
