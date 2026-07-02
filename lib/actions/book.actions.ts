'use server'

import { connectToDatabase } from "@/database/mongoose";
import { CreateBook } from "@/types"
import { generateSlug, serializeData } from "@/lib/utils";
import BookSegment from "@/database/models/book-segment.model";
import Book from "@/database/models/book.model";
import { TextSegment } from "@/types";
import { exists } from "fs";
import { success } from "zod";

export const getAllBooks=async()=>{
   try{
     await connectToDatabase();
     const books=await Book.find().sort({createdAt: -1}).lean();
     return{
      success: true,
      data: serializeData(books)
     }

   }catch(e){
    console.log('Error connecting to the database',e);
    return{
          success: false, error: e
    }
   }
}

export const checkBookExists = async(title:string)=>{
  try{
    await connectToDatabase();
    const slug = generateSlug(title);

    const existingBook = await Book.findOne({slug}).lean();

    if(existingBook){
      return {
        exists: true,
        data: serializeData(existingBook)
      }
    }
    return{
      exists: false
    }
  }
  catch(e){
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

    const slug = generateSlug(data.title); // used to convert book title into URL friendly unique string


    const existingBook = await Book.findOne({ slug }).lean();

    if (existingBook) {
      return {
        success: false,
        data: serializeData(existingBook),
        alreadyExists: true,
      }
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