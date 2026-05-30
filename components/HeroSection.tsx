import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Plus } from 'lucide-react'


const HeroSection = () => {
  return (
       <main className="flex-1 flex flex-col py-10 px-8 max-w-[1700px] mx-auto w-full">
      {/* Hero Banner Section */}
      <section className="library-hero-card w-full shadow-soft rounded-[14px] bg-[#f3e4c7]">
        <div className="library-hero-content w-full flex flex-col lg:flex-row items-center justify-between gap-8 py-2">

          {/* Left Text and CTA */}
          <div className="library-hero-text flex-1 flex flex-col gap-6 items-center lg:items-start text-center lg:text-left">
            <h1 className="library-hero-title text-4xl md:text-5xl font-bold tracking-tight text-[#212a3b] font-serif">
              Your Library
            </h1>
            <p className="library-hero-description text-lg max-w-md text-[#3d485e]">
              Convert your books into interactive AI conversations. Listen, learn, and discuss your favorite reads.
            </p>
            <Link href="/books/new" className="library-cta-primary flex items-center justify-center gap-2 bg-white text-[#212a3b] px-6 py-3.5 rounded-[10px] font-bold text-base md:text-lg transition-transform hover:-translate-y-0.5 shadow-soft duration-200">
              <Plus className="w-5 h-5 mr-1" />
              Add new book
            </Link>
          </div>

          {/* Center Illustration */}
          <div className="flex-1 flex justify-center items-center max-w-[400px]">
            <Image
              src="/library-illustration1.png"
              alt="Vintage library sketch"
              width={400}
              height={220}
              className="object-contain max-h-[220px]"
            />
          </div>

          {/* Right Steps Card */}
          <div className="library-steps-card flex flex-col gap-5 shadow-soft-sm max-w-xs w-full bg-white p-6 rounded-[14px] border border-stone-100">
            <div className="library-step-item flex items-start gap-4">
              <div className="library-step-number shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-[#f8f4e9] text-[#212a3b] font-semibold text-sm border border-[#212a3b]">
                1
              </div>
              <div className="flex flex-col">
                <h3 className="library-step-title font-semibold text-base text-[#222c37] leading-6">Upload PDF</h3>
                <p className="library-step-description font-normal text-sm text-[#222c37] leading-5">Add your book file</p>
              </div>
            </div>

            <div className="library-step-item flex items-start gap-4">
              <div className="library-step-number shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-[#f8f4e9] text-[#212a3b] font-semibold text-sm border border-[#212a3b]">
                2
              </div>
              <div className="flex flex-col">
                <h3 className="library-step-title font-semibold text-base text-[#222c37] leading-6">AI Processing</h3>
                <p className="library-step-description font-normal text-sm text-[#222c37] leading-5">We analyze the content</p>
              </div>
            </div>

            <div className="library-step-item flex items-start gap-4">
              <div className="library-step-number shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-[#f8f4e9] text-[#212a3b] font-semibold text-sm border border-[#212a3b]">
                3
              </div>
              <div className="flex flex-col">
                <h3 className="library-step-title font-semibold text-base text-[#222c37] leading-6">Voice Chat</h3>
                <p className="library-step-description font-normal text-sm text-[#222c37] leading-5">Discuss with AI</p>
              </div>
            </div>
          </div>

        </div>
      </section>
    
    </main>
  )
}

export default HeroSection