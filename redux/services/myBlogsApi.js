import { createApi } from "@reduxjs/toolkit/query/react";
import { getMyBlogs } from "@actions/blog/get/getMyBlogs";
import {
  createBlog,
  updateBlog,
  deleteBlog as deleteBlogAction,
} from "@actions/blog/manageBlog";

export const myBlogsApi = createApi({
  reducerPath: "myBlogsApi",

  baseQuery: async () => ({ data: null }),

  tagTypes: ["MyBlogs"],

  endpoints: (builder) => ({
    // GET MY BLOGS
    getMyBlogs: builder.query({
      queryFn: async ({ page = 1, limit = 10 } = {}) => {
        try {
          const result = await getMyBlogs({ page, limit });

          if (!result.success) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: result.msg,
              },
            };
          }

          return { data: result };
        } catch (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }
      },

      providesTags: (result) =>
        result
          ? [
            ...result.blogs.map(({ _id }) => ({
              type: "MyBlogs",
              id: _id,
            })),
            { type: "MyBlogs", id: "LIST" },
          ]
          : [{ type: "MyBlogs", id: "LIST" }],

      keepUnusedDataFor: 60,
    }),

    // DELETE BLOG
    deleteMyBlog: builder.mutation({
      queryFn: async (id) => {
        try {
          const result = await deleteBlogAction(id);

          if (!result.success) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: result.msg,
              },
            };
          }

          return { data: result };
        } catch (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }
      },

      invalidatesTags: (result, error, id) => [
        { type: "MyBlogs", id },
        { type: "MyBlogs", id: "LIST" },
      ],
    }),

    // ADD BLOG
    addMyBlog: builder.mutation({
      queryFn: async (formData) => {
        try {
          const result = await createBlog(formData);

          if (!result.success) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: result.msg,
              },
            };
          }

          return { data: result };
        } catch (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }
      },

      invalidatesTags: [{ type: "MyBlogs", id: "LIST" }],
    }),

    // UPDATE BLOG
    updateMyBlog: builder.mutation({
      queryFn: async ({ id, formData }) => {
        try {
          const result = await updateBlog(formData);

          if (!result.success) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: result.msg,
              },
            };
          }

          return { data: result };
        } catch (error) {
          return {
            error: {
              status: "CUSTOM_ERROR",
              error: error.message,
            },
          };
        }
      },

      invalidatesTags: (result, error, { id }) => [
        { type: "MyBlogs", id },
        { type: "MyBlogs", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetMyBlogsQuery,
  useDeleteMyBlogMutation,
  useAddMyBlogMutation,
  useUpdateMyBlogMutation,
} = myBlogsApi;