import HeroSection from "@/components/HeroSection";
import BookCard from "@/components/BookCard";
import SearchInput from "@/components/SearchInput";
import { getAllBooks } from "@/lib/actions/book.actions";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface HomeProps {
  searchParams: Promise<{ query?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.query || "";

  const bookResults = await getAllBooks(userId, query);
  const books = bookResults.success ? bookResults.data ?? [] : [];

  return (
    <main className="flex-1 flex flex-col py-6 px-4 sm:py-10 sm:px-8 max-w-[1700px] mx-auto w-full gap-6 sm:gap-10">
      <HeroSection />
      <div className="w-full flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-serif font-bold text-[#212a3b]">
            {query ? `Search Results for "${query}"` : "Recent Books"}
          </h2>
          <Suspense fallback={
            <div className="w-full sm:w-80 h-10 bg-stone-100 rounded-xl animate-pulse" />
          }>
            <SearchInput />
          </Suspense>
        </div>
        
        {books.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {books.map((book: any) => (
              <BookCard
                key={book._id}
                title={book.title}
                author={book.author}
                slug={book.slug}
                coverURL={book.coverURL}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-dashed border-stone-200 shadow-sm px-4">
            <p className="text-lg font-semibold text-stone-700">No books found</p>
            <p className="text-sm text-stone-500 mt-1">
              We couldn't find any books matching "{query}". Try checking your spelling or search for another title or author.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}