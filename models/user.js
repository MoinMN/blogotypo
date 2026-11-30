
import { Schema, model, models } from "mongoose";
import getISTTime from "@utils/time-ist";

const UserSchema = new Schema(
  {
    email: {
      type: String,
      unique: true,
      required: true,
    },

    password: {
      type: String,
    },

    name: {
      type: String,
    },

    provider: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default:
        process.env.NEXT_PUBLIC_NEXTAUTH_URL +
        "/profiles/default/default_avatar.jpg",
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      required: true,
    },

    top_creator: {
      type: Boolean,
      default: false,
    },

    createdAt: {
      type: Date,
      default: getISTTime,
    },

    otp: {
      type: Number,
    },

    isBanned: {
      type: Boolean,
      default: false,
      index: true,
    },

    spamStrikes: {
      type: Number,
      default: 0,
      min: 0,
    },

    bannedAt: {
      type: Date,
      default: null,
    },

    banReason: {
      type: String,
      default: null,
      maxlength: 500,
    },

    bannedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ spamStrikes: 1 });

const User = models.User || model("User", UserSchema);

export default User;
