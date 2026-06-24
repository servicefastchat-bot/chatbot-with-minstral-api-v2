"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { CanvasPreview } from "./canvas-preview"
import { Copy, Check, Play } from "lucide-react"
import { cn } from "@/lib/utils"

interface EnhancedCodeBlockProps {
  code: string
  language?: string
  className?: string
}

export function EnhancedCodeBlock({ code, language = "text", className }: EnhancedCodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [code])

  const isPreviewable =
    language === "html" ||
    language === "css" ||
    language === "javascript" ||
    language === "js" ||
    code.includes("<html") ||
    code.includes("<!DOCTYPE") ||
    (code.includes("{") && !code.includes("<")) ||
    code.includes("document.") ||
    code.includes("function")

  return (
    <div className={cn("group relative rounded-xl border border-border/60 overflow-hidden my-3", className)}>
      <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-border/40">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
            {language}
          </span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isPreviewable && <CanvasPreview code={code} language={language} />}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 text-xs"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-green-500" />
                <span className="text-green-500">Copié</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>Copier</span>
              </>
            )}
          </Button>
        </div>
      </div>
      <div className="relative bg-zinc-950 dark:bg-zinc-950 overflow-x-auto">
        <pre className="p-4 text-xs font-mono leading-relaxed text-zinc-300">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  )
}
