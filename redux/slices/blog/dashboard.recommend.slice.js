import { getBlogsByCategory } from "@actions/blog/recommend/getBlogsByCategory";
import { getLatestBlogs } from "@actions/blog/recommend/getLatestBlogs";
import { getPopularBlogs } from "@actions/blog/recommend/getPopularBlogs";
import { getTopCreatorBlogs } from "@actions/blog/recommend/getTopCreatorBlogs";
import { getTopRatedBlogs } from "@actions/blog/recommend/getTopRatedBlogs";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// One thunk for all 5 API calls
export const fetchDashboardRecommendBlog = createAsyncThunk(
  "dashboardRecommendBlog/fetchAll",
  async (argBlogLimit, { rejectWithValue }) => {
    try {
      const blogLimit =
        Number(argBlogLimit) ||
        Number(process.env.NEXT_PUBLIC_BLOG_LIMIT) ||
        10;

      const blogCategoryLimit = 5;

      const [
        trendingResponse,
        topRatedResponse,
        latestResponse,
        topCreatorResponse,
        categoryResponse,
      ] = await Promise.all([
        getPopularBlogs({ blogLimit }),
        getTopRatedBlogs({ blogLimit }),
        getLatestBlogs({ blogLimit }),
        getTopCreatorBlogs({ blogLimit }),
        getBlogsByCategory({ blogLimit, blogCategoryLimit }),
      ]);

      // Check whether all Server Actions succeeded
      const responses = [
        trendingResponse,
        topRatedResponse,
        latestResponse,
        topCreatorResponse,
        categoryResponse,
      ];

      const failedResponse = responses.find(
        (response) => !response?.success
      );

      if (failedResponse) {
        console.error("Recommendation error:", failedResponse);

        return rejectWithValue(
          failedResponse.msg || "Failed to load recommended blogs."
        );
      }

      return {
        trendingBlogs: trendingResponse.data || [],
        topRatedBlogs: topRatedResponse.data || [],
        latestBlogs: latestResponse.data || [],
        topCreatorBlogs: topCreatorResponse.data || [],
        categoryBlogs: categoryResponse.data || [],
      };
    } catch (error) {
      console.error("Dashboard recommendation error:", error);

      return rejectWithValue(
        error.message || "Failed to load recommended blogs."
      );
    }
  }
);

const dashboardRecommendSlice = createSlice({
  name: "dashboardRecommendBlog",
  initialState: {
    trendingBlogs: [],
    topRatedBlogs: [],
    latestBlogs: [],
    topCreatorBlogs: [],
    categoryBlogs: [],
    dashboardRecommendBlogLoading: true,
    dashboardRecommendBlogError: null,
    dashboardRecommendBlogCacheLoaded: false,
  },
  reducers: {
    clearDashboardRecommendBlog(state) {
      state.trendingBlogs = [];
      state.topRatedBlogs = [];
      state.latestBlogs = [];
      state.topCreatorBlogs = [];
      state.categoryBlogs = [];
      state.dashboardRecommendBlogLoading = false;
      state.dashboardRecommendBlogError = null;
      // Reset cache
      state.dashboardRecommendBlogCacheLoaded = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardRecommendBlog.pending, (state) => {
        state.dashboardRecommendBlogLoading = true;
        state.dashboardRecommendBlogError = null;
        state.dashboardRecommendBlogCacheLoaded = false;
      })
      .addCase(fetchDashboardRecommendBlog.fulfilled, (state, action) => {
        state.dashboardRecommendBlogLoading = false;

        // Stores ALL 5 responses
        state.trendingBlogs = action.payload.trendingBlogs;
        state.topRatedBlogs = action.payload.topRatedBlogs;
        state.latestBlogs = action.payload.latestBlogs;
        state.topCreatorBlogs = action.payload.topCreatorBlogs;
        state.categoryBlogs = action.payload.categoryBlogs;
        state.dashboardRecommendBlogCacheLoaded = true;
      })
      .addCase(fetchDashboardRecommendBlog.rejected, (state, action) => {
        state.dashboardRecommendBlogLoading = false;
        state.dashboardRecommendBlogError = action.payload || "Something went wrong.";
        state.dashboardRecommendBlogCacheLoaded = false;
      });
  },
});

export const { clearDashboardRecommendBlog } = dashboardRecommendSlice.actions;
export default dashboardRecommendSlice.reducer;