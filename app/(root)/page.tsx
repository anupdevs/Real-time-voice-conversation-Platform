import HeroSection from "@/components/HeroSection";
import BookCard from "@/components/BookCard";
import { getAllBooks } from "@/lib/actions/book.actions";

export default async function Home() {
  const bookResults = await getAllBooks();
  const books = bookResults.success ? bookResults.data ?? [] : [];

  return (
    <main className="flex-1 flex flex-col py-6 px-4 sm:py-10 sm:px-8 max-w-[1700px] mx-auto w-full gap-6 sm:gap-10">
      <HeroSection />
      <div className="w-full">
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
      </div>
    </main>
  );
}