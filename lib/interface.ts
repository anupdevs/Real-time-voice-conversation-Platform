import { Document } from "mongoose";

export interface IBook extends Document {
  clerkId: string;
  title: string;
  slug: string;
  author: string;
  persona?: string;
  fileURL: string;
  fileBlobKey: string;
  coverURL: string;
  coverBlobKey?: string;
  fileSize: number;
  totalSegments?: number;
  createdAt?: Date;
  updatedAt?: Date;
}
