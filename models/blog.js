import { Schema, model, models } from "mongoose";
import getISTTime from "@utils/time-ist";

const BlogSchema = new Schema(
  {
    creator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
    },

    categories: {
      type: [String],
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    thumbnail_image: {
      type: String,
      default: "",
    },

    date: {
      type: Date,
      default: getISTTime,
    },

    // Account-level ban visibility
    creatorBanned: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Individual blog quarantine / ban
    isBanned: {
      type: Boolean,
      default: false,
      index: true,
    },

    banReason: {
      type: String,
      default: null,
      maxlength: 500,
    },

    // Spam detection
    spamScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    spamReasons: {
      type: [String],
      default: [],
    },

    spamDetectedAt: {
      type: Date,
      default: null,
    },

    spamStrikeApplied: {
      type: Boolean,
      default: false,
    },

    // Blog moderation workflow
    moderationStatus: {
      type: String,
      enum: ["published", "reviewing", "banned"],
      default: "published",
      index: true,
    },

    // Reviews
    reviews: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        review: {
          type: String,
          required: [true, "Comment is required!"],
        },

        rating: {
          type: Number,
          required: true,
          enum: [0, 1, 2, 3, 4, 5],
        },

        date: {
          type: Date,
          default: () =>
            new Date().toLocaleString("en-US", {
              timeZone: "Asia/Kolkata",
            }),
        },
      },
    ],

    // Blog views
    viewedBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
BlogSchema.index({ date: -1 });
BlogSchema.index({ categories: 1 });
BlogSchema.index({ creator: 1 });

BlogSchema.index({
  moderationStatus: 1,
  date: -1,
});

BlogSchema.index({
  isBanned: 1,
  creatorBanned: 1,
});

const Blog = models.Blog || model("Blog", BlogSchema);

export default Blog;
