import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getBookBySlug } from "@/lib/actions/book.actions";
import VapiControls from "@/components/VapiControls";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function BookDetailsPage({ params }: PageProps) {
  // 1. Require auth via Clerk's auth
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  // 2. Fetch the book from the database using getBookBySlug(slug, userId)
  const { slug } = await params;
  const result = await getBookBySlug(slug, userId);

  // 3. Redirect to / if not found
  if (!result.success || !result.data) {
    redirect("/");
  }

  const book = result.data;

  return (
    <main className="book-page-container">
      {/* Floating Back Button */}
      <Link href="/" className="back-btn-floating" aria-label="Go back to home">
        <ArrowLeft className="w-5 h-5 text-gray-700" />
      </Link>

      <VapiControls book={book} />
    </main>
  );
}
