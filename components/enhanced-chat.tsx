"use client"

import { useState, useCallback } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
  PromptInputSubmit,
  PromptInputSelect,
  PromptInputSelectTrigger,
  PromptInputSelectContent,
  PromptInputSelectItem,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import { ImageUpload, type ImageFile } from "@/components/image-upload"
import { EnhancedCodeBlock } from "@/components/enhanced-code-block"
import { AnimatedBackground } from "@/components/animated-background"
import { Zap, Sparkles, ImageIcon, Trash2, Wand2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Provider = "mistral" | "openrouter" | "groq"

type Model = {
  id: string
  name: string
  hint: string
  provider: Provider
  group: string
}

const MODELS: Model[] = [
  { id: "mistral-large-latest", name: "Mistral Large", hint: "Le plus puissant", provider: "mistral", group: "Mistral" },
  { id: "mistral-medium-latest", name: "Mistral Medium", hint: "Équilibré", provider: "mistral", group: "Mistral" },
  { id: "mistral-small-latest", name: "Mistral Small", hint: "Rapide", provider: "mistral", group: "Mistral" },
  { id: "ministral-8b-latest", name: "Ministral 8B", hint: "Léger & efficace", provider: "mistral", group: "Mistral" },
  { id: "pixtral-large-latest", name: "Pixtral Large", hint: "Vision", provider: "mistral", group: "Mistral" },
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", hint: "Polyvalent", provider: "groq", group: "Groq" },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B", hint: "Instantané", provider: "groq", group: "Groq" },
  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B", hint: "Open source", provider: "groq", group: "Groq" },
  { id: "openai/gpt-4o-mini", name: "GPT-4o mini", hint: "OpenAI", provider: "openrouter", group: "OpenRouter" },
  { id: "anthropic/claude-3.5-sonnet", name: "Claude 3.5 Sonnet", hint: "Anthropic", provider: "openrouter", group: "OpenRouter" },
  { id: "google/gemini-flash-1.5", name: "Gemini Flash 1.5", hint: "Google", provider: "openrouter", group: "OpenRouter" },
  { id: "meta-llama/llama-3.3-70b-instruct", name: "Llama 3.3 70B", hint: "Meta", provider: "openrouter", group: "OpenRouter" },
]

const GROUPS = ["Mistral", "Groq", "OpenRouter"] as const

const SUGGESTIONS = [
  "Crée un site web portfolio moderne avec HTML et CSS",
  "Génère un compteur animé en JavaScript",
  "Fais une animation de particules colorées en canvas",
  "Crée un formulaire de contact stylisé avec Tailwind",
  "Écris un jeu Snake en HTML/CSS/JS",
]

// Parse text to find code blocks
function parseContent(text: string): Array<{ type: "text"; content: string } | { type: "code"; language: string; content: string }> {
  const parts: Array<{ type: "text"; content: string } | { type: "code"; language: string; content: string }> = []
  const regex = /```(\w+)?\n([\s\S]*?)```/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", content: text.slice(lastIndex, match.index) })
    }
    parts.push({ type: "code", language: match[1] || "text", content: match[2].trim() })
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", content: text.slice(lastIndex) })
  }

  return parts
}

export function EnhancedChat() {
  const [model, setModel] = useState(MODELS[0].id)
  const [images, setImages] = useState<ImageFile[]>([])

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const isBusy = status === "streaming" || status === "submitted"
  const showTyping = status === "submitted"

  const handleSubmit = useCallback(
    async (message: PromptInputMessage) => {
      const text = message.text?.trim() || ""
      if (!text && images.length === 0) return

      const selected = MODELS.find((m) => m.id === model) ?? MODELS[0]

      // Convert images to data URLs for the API
      const imageDataUrls: string[] = []
      for (const img of images) {
        const dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onloadend = () => resolve(reader.result as string)
          reader.readAsDataURL(img.file)
        })
        imageDataUrls.push(dataUrl)
      }

      const imageFiles = imageDataUrls.map((url, idx) => ({
        type: "file" as const,
        url,
        filename: images[idx].file.name,
        mediaType: images[idx].file.type,
      }))

      sendMessage(
        { text: text || (images.length > 0 ? "Analyse cette image" : ""), files: imageFiles },
        {
          body: {
            model: selected.id,
            provider: selected.provider,
            images: imageDataUrls,
          },
        }
      )

      setImages([])
    },
    [images, model, sendMessage]
  )

  const clearChat = useCallback(() => {
    setMessages([])
    setImages([])
  }, [setMessages])

  const sendSuggestion = useCallback(
    (text: string) => {
      const selected = MODELS.find((m) => m.id === model) ?? MODELS[0]
      sendMessage({ text }, { body: { model: selected.id, provider: selected.provider } })
    },
    [model, sendMessage]
  )

  return (
    <div className="relative mx-auto flex h-dvh w-full max-w-3xl flex-col">
      <AnimatedBackground />

      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-border/60 bg-background/40 backdrop-blur-xl px-4 py-3 z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/20">
            <Zap className="size-5" />
            <div className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-green-400 border-2 border-background" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-base font-bold leading-none tracking-tight bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
              Byte AI
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mistral · Groq · OpenRouter — 100% Anonyme
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background/50 px-2.5 py-1 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-green-400 animate-pulse" />
            Anonyme
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={clearChat}
          >
            <Trash2 className="size-3.5" />
            <span className="hidden sm:inline">Nouveau</span>
          </Button>
        </div>
      </header>

      {/* Conversation */}
      <Conversation className="flex-1 z-10">
        <ConversationContent>
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 px-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 blur-xl" />
                <div className="relative flex flex-col items-center gap-3 p-8 rounded-2xl border border-border/40 bg-card/60 backdrop-blur-sm">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/30">
                    <Sparkles className="size-7" />
                  </div>
                  <ConversationEmptyState
                    icon={null}
                    title="Bienvenue sur Byte AI"
                    description="Choisissez un modèle, envoyez des photos, et laissez l'IA créer du code avec preview en direct."
                  />
                </div>
              </div>

              <div className="flex w-full max-w-md flex-col gap-2.5">
                <p className="text-xs text-muted-foreground text-center font-medium mb-1">Suggestions créatives</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendSuggestion(s)}
                    className="group rounded-xl border border-border/60 bg-card/50 backdrop-blur-sm px-4 py-3 text-left text-sm text-card-foreground transition-all hover:border-purple-400/50 hover:bg-purple-500/5 hover:shadow-md hover:shadow-purple-500/5"
                  >
                    <span className="flex items-center gap-2">
                      <Wand2 className="size-3.5 text-purple-500 group-hover:scale-110 transition-transform" />
                      {s}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="byte-message-in">
                <Message from={message.role}>
                  <MessageContent>
                    {message.role === "user" ? (
                      <div className="space-y-2">
                        {message.parts.map((part, i) => {
                          if (part.type === "text") {
                            return <p key={i} className="text-sm leading-relaxed">{part.text}</p>
                          }
                          if (part.type === "file") {
                            return (
                              <img
                                key={i}
                                src={part.url}
                                alt={part.filename}
                                className="max-h-48 max-w-full rounded-lg border border-border/40 object-cover"
                              />
                            )
                          }
                          return null
                        })}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {message.parts.map((part, i) => {
                          if (part.type === "text") {
                            const parsed = parseContent(part.text)
                            return (
                              <div key={`${message.id}-${i}`}>
                                {parsed.map((block, idx) => {
                                  if (block.type === "code") {
                                    return (
                                      <EnhancedCodeBlock
                                        key={idx}
                                        code={block.content}
                                        language={block.language}
                                      />
                                    )
                                  }
                                  return (
                                    <MessageResponse key={idx}>{block.content}</MessageResponse>
                                  )
                                })}
                              </div>
                            )
                          }
                          return null
                        })}
                      </div>
                    )}
                  </MessageContent>
                </Message>
              </div>
            ))
          )}

          {showTyping && (
            <div className="byte-message-in">
              <Message from="assistant">
                <MessageContent>
                  <div className="flex items-center gap-1.5 py-1.5" aria-label="Byte AI écrit...">
                    <span className="byte-typing-dot size-2 rounded-full bg-purple-400" style={{ animationDelay: "0ms" }} />
                    <span className="byte-typing-dot size-2 rounded-full bg-pink-400" style={{ animationDelay: "150ms" }} />
                    <span className="byte-typing-dot size-2 rounded-full bg-blue-400" style={{ animationDelay: "300ms" }} />
                  </div>
                </MessageContent>
              </Message>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      {/* Input area */}
      <div className="px-4 pb-4 pt-2 z-10">
        <div className="rounded-2xl border border-border/60 bg-card/70 backdrop-blur-xl shadow-xl shadow-black/5 overflow-hidden">
          <ImageUpload images={images} onImagesChange={setImages} maxImages={5} />
          <PromptInput onSubmit={handleSubmit}>
            <PromptInputBody>
              <PromptInputTextarea placeholder="Écrivez votre message, ou envoyez une photo..." />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputSelect value={model} onValueChange={setModel}>
                  <PromptInputSelectTrigger>
                    <span className="text-sm font-medium">
                      {MODELS.find((m) => m.id === model)?.name ?? "Modèle"}
                    </span>
                  </PromptInputSelectTrigger>
                  <PromptInputSelectContent>
                    {GROUPS.map((group) => (
                      <div key={group}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{group}</div>
                        {MODELS.filter((m) => m.group === group).map((m) => (
                          <PromptInputSelectItem key={m.id} value={m.id}>
                            <span className="font-medium">{m.name}</span>
                            <span className="ml-2 text-xs text-muted-foreground">{m.hint}</span>
                          </PromptInputSelectItem>
                        ))}
                      </div>
                    ))}
                  </PromptInputSelectContent>
                </PromptInputSelect>
                {images.length > 0 && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <ImageIcon className="size-3" />
                    {images.length} photo{images.length > 1 ? "s" : ""}
                  </span>
                )}
              </PromptInputTools>
              <PromptInputSubmit status={isBusy ? "streaming" : undefined} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  )
}
