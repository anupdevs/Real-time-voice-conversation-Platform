"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "./ui/button"
import { SignInButton, Show, UserButton, useUser } from '@clerk/nextjs'
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import Logo from "./Logo"


const navItems = [
  { Label: "Library", href: "/" },
  { Label: "Add new", href: "/books/new" },
]

export default function Navbar() {
  const pathname = usePathname();
  const { user } = useUser();
  const [isOpen, setIsOpen] = useState(false);

  // Hide the navbar on sign-in and sign-up pages
  if (pathname?.startsWith("/sign-in") || pathname?.startsWith("/sign-up")) {
    return null;
  }

  return (
    <nav className="flex items-center justify-between px-4 sm:px-8 py-4 border-b bg-white relative z-50">

      {/* Logo */}
      <Link href="/">
        <Logo />
      </Link>


      {/* Desktop Nav Links */}
      <div className="hidden md:flex items-center gap-5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors duration-200 font-medium hover:text-[#663820]",
                isActive ? "text-[#663820] font-semibold" : "text-[#3d485e]"
              )}
            >
              {item.Label}
            </Link>
          )
        })}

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
              {user?.firstName && (
                <span className="text-sm font-medium text-stone-700">
                  Hi, {user.firstName}
                </span>
              )}
            </div>
          </Show>
        </div>
      </div>

      {/* Hamburger Toggle */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex md:hidden p-2 text-stone-700 hover:text-stone-900 transition-colors focus:outline-none cursor-pointer"
        aria-label="Open navigation menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Drawer Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-[280px] bg-[#f8f4e9] shadow-soft-lg p-6 flex flex-col gap-6 md:hidden transition-transform duration-300 ease-in-out border-l border-stone-200",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b pb-4 border-stone-200">
          <Link href="/" onClick={() => setIsOpen(false)}>
            <Logo textSize="text-lg" iconSize="w-10 h-10" />
          </Link>

          <button
            onClick={() => setIsOpen(false)}
            className="p-1 text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <div className="flex flex-col gap-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "py-2 text-lg font-medium transition-colors duration-200 border-b border-transparent hover:text-[#663820]",
                  isActive ? "text-[#663820] font-semibold" : "text-[#3d485e]"
                )}
              >
                {item.Label}
              </Link>
            )
          })}
        </div>

        {/* Drawer Footer/Auth Actions */}
        <div className="mt-auto border-t pt-6 border-stone-200">
          <Show when="signed-out">
            <SignInButton>
              <Button 
                onClick={() => setIsOpen(false)}
                className="w-full bg-stone-600 hover:bg-stone-700 text-stone-100 cursor-pointer py-6 text-base"
              >
                Sign In
              </Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <UserButton />
                {user?.firstName && (
                  <span className="text-base font-semibold text-stone-800">
                    Hi, {user.firstName}
                  </span>
                )}
              </div>
            </div>
          </Show>
        </div>
      </div>

    </nav>
  )
}