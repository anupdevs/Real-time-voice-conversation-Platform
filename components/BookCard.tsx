import React from "react";
import { BookCardProps } from "@/types";
import Link from "next/link";

const BookCard = ({
  title,
  author,
  slug,
  coverURL,
}: BookCardProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:scale-105 transition duration-300">
      
      <div className="h-56 sm:h-72 w-full bg-stone-50 flex items-center justify-center p-3">
        <img
          src={coverURL}
          alt={title}
          className="h-full w-full object-contain shadow-sm"
        />
      </div>

      <div className="p-4">
        <h2 className="text-lg font-bold text-gray-800 line-clamp-1">
          {title}
        </h2>

        <p className="text-sm text-gray-600 mt-1">
          {author}
        </p>

        <p className="text-xs text-blue-500 mt-2">
          {slug}
        </p>

        <Link href={`/books/${slug}`}>
          <button className="mt-4 w-full bg-[#212a3b] text-white py-2 rounded-lg hover:bg-[#3d485e] transition cursor-pointer">
            View Book
          </button>
        </Link>
      </div>
    </div>
  );
};

export default BookCard;