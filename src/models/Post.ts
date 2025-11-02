import mongoose, { Schema, model, models } from "mongoose";

const PostSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    author: {
      type: String,
      default: "Admin",
    },
    category: {
      type: String,
      default: "General",
    },
  },
  { timestamps: true } // Auto adds createdAt and updatedAt
);

const Post = models.Post || model("Post", PostSchema);
export default Post;
