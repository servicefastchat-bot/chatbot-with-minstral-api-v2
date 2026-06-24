"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { ImageIcon, X, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"

export interface ImageFile {
  id: string
  file: File
  preview: string
}

interface ImageUploadProps {
  images: ImageFile[]
  onImagesChange: (images: ImageFile[]) => void
  maxImages?: number
  className?: string
}

export function ImageUpload({
  images,
  onImagesChange,
  maxImages = 5,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"))
      const remaining = maxImages - images.length
      const toAdd = imageFiles.slice(0, remaining)

      const newImages: ImageFile[] = toAdd.map((file) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
      }))

      onImagesChange([...images, ...newImages])
    },
    [images, onImagesChange, maxImages]
  )

  const removeImage = useCallback(
    (id: string) => {
      const image = images.find((i) => i.id === id)
      if (image) {
        URL.revokeObjectURL(image.preview)
      }
      onImagesChange(images.filter((i) => i.id !== id))
    },
    [images, onImagesChange]
  )

  const imagesRef = useRef(images)
  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.preview))
    }
  }, [])

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      handleFiles(e.dataTransfer.files)
    },
    [handleFiles]
  )

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative group rounded-lg overflow-hidden border border-border/60 shadow-sm"
            >
              <img
                src={img.preview}
                alt="Preview"
                className="h-16 w-16 object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={cn(
            "flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-xs font-medium text-muted-foreground transition-all",
            "hover:border-primary hover:text-primary hover:bg-primary/5",
            isDragging && "border-primary bg-primary/10 text-primary scale-105"
          )}
        >
          <Paperclip className="size-3.5" />
          <span>Photo</span>
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  )
}
