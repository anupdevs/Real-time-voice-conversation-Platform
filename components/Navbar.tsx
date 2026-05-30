"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "./ui/button"
import { SignInButton, Show, UserButton, useUser } from '@clerk/nextjs'

const navItems = [
  { Label: "Library", href: "/" },
  { Label: "Add new", href: "/books/new" },
]

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();

  // Hide the navbar on sign-in and sign-up pages
  if (pathname?.startsWith("/sign-in") || pathname?.startsWith("/sign-up")) {
    return null;
  }

  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b">

      {/* Logo */}
      <h1 className="text-2xl font-bold">
        Voxera
      </h1>

      {/* Nav Links */}
      <div className="flex items-center gap-5">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="hover:text-orange-800 transition"
          >
            {item.Label}
          </Link>
        ))}

        <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
          <Show when="signed-out">
            <SignInButton>
              <Button className="bg-stone-600 hover:bg-stone-700 text-stone-100 cursor-pointer">
                Sign In
              </Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <div className="flex items-center gap-3">
              <UserButton />
              <p className="text-sm font-medium">
                {user?.firstName && (
                  <Link
                    href="/subscription"
                    className="text-sm font-medium hover:text-stone-500 transition"
                  >
                    {user.firstName}
                  </Link>
                )}
              </p>
            </div>
          </Show>
        </div>
      </div>

    </nav>
  )
}