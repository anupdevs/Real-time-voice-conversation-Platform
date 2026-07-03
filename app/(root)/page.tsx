import HeroSection from "@/components/HeroSection";
import BookCard from "@/components/BookCard";
import { getAllBooks } from "@/lib/actions/book.actions";

export default async function Home() {
  const bookResults = await getAllBooks();
  const books = bookResults.success ? bookResults.data ?? [] : [];

  return (
    <>
      <HeroSection />
      <div className="mx-auto px-6 py-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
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
    </>
  );
}