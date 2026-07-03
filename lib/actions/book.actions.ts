'use server'

import { connectToDatabase } from "@/database/mongoose";
import { CreateBook } from "@/types"
import { generateSlug, serializeData } from "@/lib/utils";
import BookSegment from "@/database/models/book-segment.model";
import Book from "@/database/models/book.model";
import { TextSegment } from "@/types";
import { exists } from "fs";
import { success } from "zod";
import { revalidatePath } from "next/cache";

export const getAllBooks = async (clerkId: string, query?: string) => {
   try {
     await connectToDatabase();
     
     let filter: any = { clerkId };
     if (query && query.trim() !== "") {
       const escapedQuery = query.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
       filter = {
         clerkId,
         $or: [
           { title: { $regex: escapedQuery, $options: "i" } },
           { author: { $regex: escapedQuery, $options: "i" } }
         ]
       };
     }

     const books = await Book.find(filter).sort({createdAt: -1}).lean();
     return {
      success: true,
      data: serializeData(books)
     }

   } catch(e) {
     console.log('Error connecting to the database', e);
     return {
       success: false, error: e
     }
   }
}

export const checkBookExists = async (title: string, clerkId: string) => {
  try {
    await connectToDatabase();
    const escapedTitle = title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingBook = await Book.findOne({
      title: { $regex: new RegExp(`^${escapedTitle}$`, 'i') },
      clerkId
    }).lean();

    if (existingBook) {
      return {
        exists: true,
        data: serializeData(existingBook)
      }
    }
    return {
      exists: false
    }
  }
  catch (e) {
    console.error("Error checking if book exists", e);
    return {
      exists: false,
      error: e,
    }
  }
}

export const createBook = async (data: CreateBook) => {
  try {
    await connectToDatabase();

    const escapedTitle = data.title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingBook = await Book.findOne({
      title: { $regex: new RegExp(`^${escapedTitle}$`, 'i') },
      clerkId: data.clerkId
    }).lean();

    if (existingBook) {
      return {
        success: false,
        data: serializeData(existingBook),
        alreadyExists: true,
      }
    }

    const baseSlug = generateSlug(data.title);
    let slug = baseSlug;

    // Ensure slug uniqueness globally in database:
    let slugExists = await Book.findOne({ slug }).lean();
    while (slugExists) {
      const suffix = Math.random().toString(36).substring(2, 6);
      slug = `${baseSlug}-${suffix}`;
      slugExists = await Book.findOne({ slug }).lean();
    }

    const book = await Book.create({ ...data, slug, totalSegments: 0 });

    return {
      success: true,
      data: serializeData(book),
    }

  }
  catch (err) {
    console.log(err);
    return {
      success: false,
      error: err,
    }
  }
}

export const saveBookSegments = async (bookId: string, clerkId: string, segments: TextSegment[]) => {
  try {
    await connectToDatabase();
    console.log("Saving book segments");

    const segmentsToInsert = segments.map(
      ({ text, segmentIndex, pageNumber, wordCount }) => ({
      clerkId, 
      bookId, 
      content: text, 
      segmentIndex, 
      pageNumber, 
      wordCount
    }));

    await BookSegment.insertMany(segmentsToInsert);
    await Book.findByIdAndUpdate(bookId, { totalSegments: segments.length });

    console.log('Book segment saved successfully');
    revalidatePath('/');
    return { success: true };
  }
  catch (e) {
    console.error("Error saving the book", e);

    await BookSegment.deleteMany({ bookId });
    await Book.findByIdAndDelete(bookId);

    console.log('Deleted book segments and book due to failure to save segment');
    return { success: false, error: e };
  }
}

export const getBookBySlug = async (slug: string, clerkId: string) => {
  try {
    await connectToDatabase();
    const book = await Book.findOne({ slug, clerkId }).lean();
    if (!book) {
      return {
        success: false,
        error: "Book not found",
      };
    }
    return {
      success: true,
      data: serializeData(book),
    };
  } catch (e) {
    console.error("Error fetching book by slug", e);
    return {
      success: false,
      error: e,
    };
  }
};

export const searchBookSegments = async (bookId: string, query: string, limit: number = 3) => {
  try {
    await connectToDatabase();
    
    // Attempt full-text search first using the text index on content
    let segments = await BookSegment.find(
      { bookId, $text: { $search: query } },
      { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .limit(limit)
    .lean();

    // Fallback to simple regex matching if no results found or text search fails
    if (!segments || segments.length === 0) {
      segments = await BookSegment.find({
        bookId,
        content: { $regex: query, $options: "i" }
      })
      .limit(limit)
      .lean();
    }

    return {
      success: true,
      data: serializeData(segments),
    };
  } catch (e) {
    console.error("Error searching book segments:", e);
    return {
      success: false,
      error: e,
      data: [],
    };
  }
};