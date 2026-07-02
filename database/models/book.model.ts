import mongoose, { Schema, models, model } from "mongoose";
import { IBook } from "@/types";

const BookSchema = new Schema<IBook>(
  {
    clerkId: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
    },

    author: {
      type: String,
      required: true,
    },

    persona: {
      type: String,
      default: "",
    },

    fileURL: {
      type: String,
      required: true,
    },

    fileBlobKey: {
      type: String,
      required: true,
    },

    coverURL: {
      type: String,
      required: true,
    },

    coverBlobKey: {
      type: String,
      default: "",
    },

    fileSize: {
      type: Number,
      required: true,
    },

    totalSegments: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Book =
  models.Book || model<IBook>("Book", BookSchema);

export default Book;