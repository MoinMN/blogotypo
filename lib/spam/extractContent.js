import * as cheerio from "cheerio";

export function extractContent(content = "") {
  const $ = cheerio.load(content);

  // Remove elements that should not contribute to text analysis
  $("script, style, noscript, iframe").remove();

  const text = $("body").text() || $.root().text();

  // Extract links
  const links = [];

  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");

    if (href) {
      links.push({
        url: href.trim(),
        text: $(element).text().trim(),
      });
    }
  });

  return {
    text: text
      .replace(/\s+/g, " ")
      .trim(),

    links,
  };
}
