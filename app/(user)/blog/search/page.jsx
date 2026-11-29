import { createMetadata } from "@lib/metadataClient";
import SearchPage from "./_components/SearchPage";
import categories from "../category/_components/ListAllCategories";

const ITEMS_PER_PAGE = 10;

// Category names for the filter chips
const CATEGORY_NAMES = categories.map((item) => item.name);

export const metadata = createMetadata({
  title: "Search Blogs & Articles - Blogotypo",
  description:
    "Search blogs on Blogotypo by title, category, author, or content using advanced filters to quickly discover trending and relevant articles.",
  slug: "/blog/search",
});

const SearchBlogs = () => (
  <SearchPage ITEMS_PER_PAGE={ITEMS_PER_PAGE} CATEGORIES={CATEGORY_NAMES} />
);

export default SearchBlogs;