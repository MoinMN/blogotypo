import { getBlogSeoData } from "@actions/blog/get/getBlogSeoData";

async function getBlogBySlug(slug) {
  return await getBlogSeoData(slug);
}

export default getBlogBySlug;