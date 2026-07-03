import React from "react"

interface LogoProps {
  iconSize?: string
  textSize?: string
  className?: string
}

export default function Logo({
  iconSize = "w-10 h-10",
  textSize = "text-lg",
  className = "",
}: LogoProps) {
  return (
    <div className={`flex items-center gap-0.5 cursor-pointer group ${className}`}>
      <img
        src="/voxera-logo1.png"
        alt="Voxera Logo Icon"
        className={`${iconSize} transition-transform duration-300 ease-out group-hover:scale-110 object-contain shrink-0`}
      />

      <span
        className={`${textSize} font-black uppercase tracking-[-0.04em] select-none`}
      >
        <span className="text-[#20242b] transition-colors duration-300 group-hover:text-[#663820]">
          VOX
        </span>
        <span className="text-[#6A3F27] transition-colors duration-300 group-hover:text-[#20242b]">
          ERA
        </span>
      </span>
    </div>
  )
}