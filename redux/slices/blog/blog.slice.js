import { getBlogBySlug } from "@actions/blog/get/getBlogBySlug";
import { getLatestBlogs } from "@actions/blog/recommend/getLatestBlogs";
import { getPopularBlogs } from "@actions/blog/recommend/getPopularBlogs";
import { getRelatedBlogs } from "@actions/blog/recommend/getRelatedBlogs";
import { getTopRatedBlogs } from "@actions/blog/recommend/getTopRatedBlogs";
import { getUserTopBlogs } from "@actions/blog/recommend/getUserTopBlogs";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch blog + recommend blogs
export const fetchFullBlogData = createAsyncThunk(
  "blogCache/fetchFullBlogData",
  async ({ slug }, { rejectWithValue }) => {
    try {
      // Fetch main blog
      const blogResponse = await getBlogBySlug(slug);

      if (!blogResponse?.success) {
        return rejectWithValue(blogResponse?.msg || "Failed to load blog data.");
      }

      const blogData = blogResponse.data;

      const blogId = blogData?._id;
      const creatorId = blogData?.creator?._id;
      const limit = 3;

      if (!blogId || !creatorId) {
        return rejectWithValue("Blog or creator data is missing.");
      }

      // Fetch recommendations in parallel
      const [
        trendingRes,
        topRatedRes,
        latestRes,
        relatedRes,
        userTopRes,
      ] = await Promise.all([
        getPopularBlogs({ blogLimit: limit }),
        getTopRatedBlogs({ blogLimit: limit }),
        getLatestBlogs({ blogLimit: limit }),
        getRelatedBlogs({ blogId, blogLimit: limit }),
        getUserTopBlogs({ blogId, userId: creatorId, blogLimit: limit }),
      ]);

      // Check Server Action responses
      const responses = [
        trendingRes,
        topRatedRes,
        latestRes,
        relatedRes,
        userTopRes,
      ];

      const failedResponse = responses.find(
        (response) => !response?.success
      );

      if (failedResponse) {
        console.error("Recommendation error:", failedResponse);

        return rejectWithValue(
          failedResponse.msg || "Failed loading recommended blogs."
        );
      }

      return {
        slug,
        blogData,
        recommended: {
          trendingBlogs: trendingRes.data || [],
          topRatedBlogs: topRatedRes.data || [],
          latestBlogs: latestRes.data || [],
          relatedBlogs: relatedRes.data || [],
          userTopBlogs: userTopRes.data || [],
        },
      };
    } catch (err) {
      console.error("Full blog fetch error:", err);

      return rejectWithValue(
        err.message || "Failed to load full blog data."
      );
    }
  }
);

const blogCacheSlice = createSlice({
  name: "blogCache",
  initialState: {
    blogs: {},      // storing multiple blogs
    blogCacheLoading: true,
    blogCacheError: null,
  },
  reducers: {
    clearBlogCache(state) {
      state.blogs = {};
      state.blogCacheLoading = false;
      state.blogCacheError = null;
    },
    // ADD NEW BLOG LOCALLY
    addNewBlogToCache(state, action) {
      const blog = action.payload;
      // Use slug from backend if available
      let slug = blog.slug;

      // Fallback if slug missing (should not happen ideally)
      if (!slug) {
        slug = blog.title
          ?.toLowerCase()
          ?.trim()
          ?.replace(/[^a-z0-9\s-]/g, "")
          ?.replace(/\s+/g, "-")
          ?.replace(/-+/g, "-");
      }

      if (!slug) return; // safety guard

      state.blogs[slug] = {
        blogData: blog,
        recommended: {},
        cached: true,
      };
    },
    // UPDATE BLOG LOCALLY
    updateBlogCache(state, action) {
      const updatedBlog = action.payload;

      if (!updatedBlog) return;

      const slug = updatedBlog.slug;

      if (!slug) return;

      // preserve old recommended data if exists
      const oldRecommended =
        state.blogs?.[slug]?.recommended || {};

      state.blogs[slug] = {
        blogData: updatedBlog,
        recommended: oldRecommended,
        cached: true,
      };
    },
    // DELETE BLOG LOCALLY
    removeBlogCache(state, action) {
      const { slug } = action.payload;
      if (state.blogs[slug]) {
        delete state.blogs[slug];
      }
    },
    // ADD REVIEW LOCALLY
    addReviewToBlog(state, action) {
      const { slug, review } = action.payload;
      if (state.blogs[slug]) {
        state.blogs[slug].blogData.reviews.unshift(review);
      }
    },
    // DELETE REVIEW LOCALLY
    removeReviewFromBlog(state, action) {
      const { slug, reviewId } = action.payload;
      if (state.blogs[slug]) {
        state.blogs[slug].blogData.reviews =
          state.blogs[slug].blogData.reviews.filter(r => r._id !== reviewId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFullBlogData.pending, (state) => {
        state.blogCacheLoading = true;
        state.blogCacheError = null;
      })
      .addCase(fetchFullBlogData.fulfilled, (state, action) => {
        state.blogCacheLoading = false;

        const { slug, blogData, recommended } = action.payload;

        // Save this blog under its title
        state.blogs[slug] = {
          blogData,
          recommended,
          cached: true,
        };
      })
      .addCase(fetchFullBlogData.rejected, (state, action) => {
        state.blogCacheLoading = false;
        state.blogCacheError = action.payload || "Failed loading data";
      });
  },
});

export const {
  clearBlogCache,
  updateBlogCache,
  removeBlogCache,
  addReviewToBlog,
  removeReviewFromBlog
} = blogCacheSlice.actions;

export default blogCacheSlice.reducer;
