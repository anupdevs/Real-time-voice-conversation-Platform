import mongoose, { Schema, models, model } from "mongoose";
import { IBookSegment } from "@/types";

const BookSegmentSchema = new Schema<IBookSegment>(
  {
    clerkId: {
      type: String,
      required: true,
    },

    bookId: {
      type: Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },

    content: {
      type: String,
      required: true,
    },

    segmentIndex: {
      type: Number,
      required: true,
      index: true,

    },
    pageNumber: {
      type: Number,
    },

    wordCount: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensures each segmentIndex is unique within the same book
BookSegmentSchema.index({ bookId: 1, segmentIndex: 1 }, { unique: true });

// Improves searching/filtering segments by bookId and pageNumber
BookSegmentSchema.index({ bookId: 1, pageNumber: 1 });

// Creates a text index for searching words inside content of a book
BookSegmentSchema.index({ bookId: 1, content: 'text' });

const BookSegment =
  models.BookSegment || model<IBookSegment>("BookSegment", BookSegmentSchema);

export default BookSegment;
