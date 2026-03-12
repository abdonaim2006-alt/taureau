"use client"

import { Package } from "lucide-react"

interface ProductImageProps {
  src?: string
  alt: string
  className?: string
}

export default function ProductImage({ src, alt, className }: ProductImageProps) {
  if (!src) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        <Package className="h-8 w-8 text-gray-400" />
      </div>
    )
  }

  return (
    <img
      src={src || "/placeholder.svg"}
      alt={alt}
      className={className}
      onError={(e) => {
        const target = e.currentTarget
        target.style.display = "none"
        const parent = target.parentElement
        if (parent) {
          parent.innerHTML = `
            <div class="w-full h-full bg-gray-100 flex items-center justify-center">
              <svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
              </svg>
            </div>
          `
        }
      }}
    />
  )
}
