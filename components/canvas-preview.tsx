"use client"

import { useState, useMemo, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Eye, Code, Play, X, Maximize2, Minimize2, Copy, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface CanvasPreviewProps {
  code: string
  language?: string
  className?: string
}

export function CanvasPreview({ code, language = "html", className }: CanvasPreviewProps) {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview")
  const [copied, setCopied] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const srcDoc = useMemo(() => {
    if (language === "html" || code.includes("<html") || code.includes("<!DOCTYPE")) {
      return code
    }
    if (language === "css" || (code.includes("{") && !code.includes("<"))) {
      return `<!DOCTYPE html>
<html><head><style>${code}</style></head><body><div class="preview-content">Aperçu CSS</div></body></html>`
    }
    if (language === "javascript" || language === "js") {
      return `<!DOCTYPE html>
<html><head><style>body{font-family:system-ui,sans-serif;padding:2rem;background:#111;color:#eee}</style></head><body><div id="output"></div><script>${code}</script></body></html>`
    }
    return code
  }, [code, language])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn("gap-1.5 text-xs", className)}
        onClick={() => setOpen(true)}
      >
        <Eye className="size-3.5" />
        <span>Canvas Preview</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className={cn(
            "max-w-4xl sm:max-w-4xl p-0 gap-0 overflow-hidden border border-border/80 bg-card/95 backdrop-blur-xl",
            isFullscreen && "max-w-[95vw] sm:max-w-[95vw] h-[90vh]"
          )}
        >
          <DialogHeader className="px-4 py-3 border-b border-border/60 flex flex-row items-center justify-between">
            <DialogTitle className="text-sm font-semibold flex items-center gap-2">
              <span className="inline-flex size-7 rounded-md bg-gradient-to-br from-purple-500 to-pink-500 items-center justify-center">
                <Play className="size-3.5 text-white fill-white" />
              </span>
              <span>Canvas Preview</span>
            </DialogTitle>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={handleCopy}
                title="Copier le code"
              >
                {copied ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => setIsFullscreen(!isFullscreen)}
                title={isFullscreen ? "Réduire" : "Agrandir"}
              >
                {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => setOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="w-full">
            <div className="px-4 border-b border-border/60 flex gap-4">
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={cn(
                  "flex items-center gap-1.5 text-xs py-2 border-b-2 transition-colors",
                  activeTab === "preview"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Eye className="size-3.5" />
                Aperçu
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("code")}
                className={cn(
                  "flex items-center gap-1.5 text-xs py-2 border-b-2 transition-colors",
                  activeTab === "code"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Code className="size-3.5" />
                Code
              </button>
            </div>

            {activeTab === "preview" ? (
              <div
                className={cn(
                  "relative bg-white dark:bg-zinc-900 rounded-none",
                  isFullscreen ? "h-[calc(90vh-7rem)]" : "h-[500px]"
                )}
              >
                <iframe
                  ref={iframeRef}
                  srcDoc={srcDoc}
                  className="w-full h-full border-0"
                  sandbox="allow-scripts allow-same-origin"
                  title="Canvas Preview"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">
                  iframe sandbox
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "relative bg-zinc-950 rounded-none overflow-auto",
                  isFullscreen ? "h-[calc(90vh-7rem)]" : "h-[500px]"
                )}
              >
                <pre className="p-4 text-xs font-mono text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  <code>{code}</code>
                </pre>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
