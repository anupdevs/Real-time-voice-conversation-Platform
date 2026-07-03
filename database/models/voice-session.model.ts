import mongoose, { Schema, models, model } from "mongoose";
import { IVoiceSession } from "@/types";

const VoiceSessionSchema = new Schema<IVoiceSession>(
  {
    clerkId: {
      type: String,
      required: true,
      index: true,
    },

    bookId: {
      type: Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },

    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    endedAt: {
      type: Date,
      default: Date.now,
    },

    durationSeconds: {
      type: Number,
      required: true,
      default: 0,
    },

  },
  {
    timestamps: true,
  }
);

const VoiceSession =
  models.VoiceSession || model<IVoiceSession>("VoiceSession", VoiceSessionSchema);

export default VoiceSession;
