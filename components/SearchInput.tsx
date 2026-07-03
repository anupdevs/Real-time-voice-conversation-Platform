'use client';

import React, { useTransition, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Loader2 } from "lucide-react";

export default function SearchInput() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const initialQuery = searchParams.get("query") || "";
  const [value, setValue] = useState(initialQuery);

  // Sync internal state with URL query (e.g., if query is cleared from outside or initial load)
  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  const handleSearch = (term: string) => {
    setValue(term);

    const params = new URLSearchParams(searchParams.toString());
    if (term.trim()) {
      params.set("query", term);
    } else {
      params.delete("query");
    }

    startTransition(() => {
      router.replace(`/?${params.toString()}`);
    });
  };

  const handleClear = () => {
    setValue("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("query");
    startTransition(() => {
      router.replace(`/?${params.toString()}`);
    });
  };

  return (
    <div className="relative w-full sm:w-80 group">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        {isPending ? (
          <Loader2 className="h-4 w-4 text-[#212a3b] animate-spin" />
        ) : (
          <Search className="h-4 w-4 text-stone-400 group-focus-within:text-[#212a3b] transition-colors duration-200" />
        )}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search title or author..."
        className="w-full pl-9 pr-8 py-2 bg-white/80 backdrop-blur-sm border border-stone-200 rounded-xl text-sm font-medium text-stone-800 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#212a3b] focus:ring-4 focus:ring-[#212a3b]/5 shadow-sm hover:border-stone-300 transition-all duration-300"
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700 active:scale-95 transition-all duration-200"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
