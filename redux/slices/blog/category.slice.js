import { getBlogByCategory } from "@actions/blog/get/getBlogByCategory";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Only the filters the server understands go into the cache key
export const getCategoryQueryKey = (category, filters = {}) =>
  JSON.stringify({
    category,
    text: (filters.text || "").trim(),
    from: filters.from || "all",
    date: filters.date || "all",
    sort: filters.sort || "date-desc",
    rating: Number(filters.rating) || 0,
  });

const pickFilters = (filters = {}) => ({
  text: (filters.text || "").trim(),
  from: filters.from || "all",
  date: filters.date || "all",
  sort: filters.sort || "date-desc",
  rating: Number(filters.rating) || 0,
});

export const fetchCategoryBlogs = createAsyncThunk(
  "categoryBlogs/fetchCategoryBlogs",
  async ({ category, page, limit, filters }, { rejectWithValue }) => {
    try {
      const result = await getBlogByCategory({
        category,
        page,
        limit,
        ...pickFilters(filters),
      });

      if (!result.success) {
        return rejectWithValue(result.msg || "Failed to load category blogs.");
      }

      return {
        key: getCategoryQueryKey(category, filters),
        page,
        blogs: result.data || [],
        total: result.total || 0,
        totalPages: result.totalPages || 0,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
  {
    // Skip if this page is already cached or already being fetched
    condition: ({ category, page, filters }, { getState }) => {
      const entry = getState().categoryBlogs.queries[getCategoryQueryKey(category, filters)];
      return !(entry?.pages?.[page] || entry?.loadingPages?.[page]);
    },
  }
);

const categoryBlogsSlice = createSlice({
  name: "categoryBlogs",
  initialState: {
    queries: {},
  },
  reducers: {
    // Clears every cached search/filter combination of one category
    clearCategoryCache(state, action) {
      const category = action.payload;
      Object.keys(state.queries).forEach((key) => {
        if (state.queries[key].category === category) delete state.queries[key];
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategoryBlogs.pending, (state, action) => {
        const { category, page, filters } = action.meta.arg;
        const key = getCategoryQueryKey(category, filters);

        if (!state.queries[key]) {
          state.queries[key] = {
            category,
            pages: {},
            loadingPages: {},
            total: 0,
            totalPages: 0,
            error: null,
          };
        }

        state.queries[key].loadingPages[page] = true;
        state.queries[key].error = null;
      })

      .addCase(fetchCategoryBlogs.fulfilled, (state, action) => {
        const { key, page, blogs, total, totalPages } = action.payload;
        const entry = state.queries[key];
        if (!entry) return; // cache was cleared while the request was running

        entry.pages[page] = blogs;
        entry.total = total;
        entry.totalPages = totalPages;
        delete entry.loadingPages[page];
      })

      .addCase(fetchCategoryBlogs.rejected, (state, action) => {
        const { category, page, filters } = action.meta.arg;
        const entry = state.queries[getCategoryQueryKey(category, filters)];
        if (!entry) return;

        delete entry.loadingPages[page];
        entry.error = action.payload || "Failed to load blogs.";
      });
  },
});

export const { clearCategoryCache } = categoryBlogsSlice.actions;

export default categoryBlogsSlice.reducer;