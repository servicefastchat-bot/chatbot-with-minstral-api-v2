"use client"

import { useState } from "react"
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
import { Zap } from "lucide-react"

type Provider = "mistral" | "openrouter" | "groq"

type Model = {
  id: string
  name: string
  hint: string
  provider: Provider
  group: string
}

const MODELS: Model[] = [
  // Mistral
  { id: "mistral-large-latest", name: "Mistral Large", hint: "Le plus puissant", provider: "mistral", group: "Mistral" },
  { id: "mistral-medium-latest", name: "Mistral Medium", hint: "Équilibré", provider: "mistral", group: "Mistral" },
  { id: "mistral-small-latest", name: "Mistral Small", hint: "Rapide", provider: "mistral", group: "Mistral" },
  { id: "ministral-8b-latest", name: "Ministral 8B", hint: "Léger & efficace", provider: "mistral", group: "Mistral" },
  { id: "pixtral-large-latest", name: "Pixtral Large", hint: "Vision", provider: "mistral", group: "Mistral" },
  // Groq (ultra-rapide)
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", hint: "Polyvalent", provider: "groq", group: "Groq" },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B", hint: "Instantané", provider: "groq", group: "Groq" },
  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B", hint: "Open source", provider: "groq", group: "Groq" },
  // OpenRouter
  { id: "openai/gpt-4o-mini", name: "GPT-4o mini", hint: "OpenAI", provider: "openrouter", group: "OpenRouter" },
  { id: "anthropic/claude-3.5-sonnet", name: "Claude 3.5 Sonnet", hint: "Anthropic", provider: "openrouter", group: "OpenRouter" },
  { id: "google/gemini-flash-1.5", name: "Gemini Flash 1.5", hint: "Google", provider: "openrouter", group: "OpenRouter" },
  { id: "meta-llama/llama-3.3-70b-instruct", name: "Llama 3.3 70B", hint: "Meta", provider: "openrouter", group: "OpenRouter" },
]

const GROUPS = ["Mistral", "Groq", "OpenRouter"] as const

const SUGGESTIONS = [
  "Explique-moi la théorie de la relativité simplement",
  "Écris un poème sur l'océan",
  "Donne-moi 3 idées de projets en TypeScript",
]

export function Chat() {
  const [model, setModel] = useState(MODELS[0].id)
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const selected = MODELS.find((m) => m.id === model) ?? MODELS[0]
    sendMessage({ text: trimmed }, { body: { model: selected.id, provider: selected.provider } })
  }

  const handleSubmit = (message: PromptInputMessage) => {
    send(message.text ?? "")
  }

  const isBusy = status === "streaming" || status === "submitted"
  const showTyping = status === "submitted"

  return (
    <div className="mx-auto flex h-dvh w-full max-w-3xl flex-col">
      <header className="flex items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Zap className="size-5" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-base font-semibold leading-none tracking-tight">Byte AI</h1>
          <p className="text-xs text-muted-foreground">Mistral · Groq · OpenRouter, une seule app</p>
        </div>
      </header>

      <Conversation className="flex-1">
        <ConversationContent>
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 px-4">
              <ConversationEmptyState
                icon={<Zap className="size-6 text-primary" />}
                title="Bienvenue sur Byte AI"
                description="Choisissez un modèle et posez votre première question."
              />
              <div className="flex w-full max-w-md flex-col gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-card-foreground transition-colors hover:border-primary hover:bg-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="byte-message-in">
                <Message from={message.role}>
                  <MessageContent>
                    {message.parts.map((part, i) => {
                      if (part.type === "text") {
                        return <MessageResponse key={`${message.id}-${i}`}>{part.text}</MessageResponse>
                      }
                      return null
                    })}
                  </MessageContent>
                </Message>
              </div>
            ))
          )}

          {showTyping && (
            <div className="byte-message-in">
              <Message from="assistant">
                <MessageContent>
                  <div className="flex items-center gap-1 py-1" aria-label="Byte AI est en train d'écrire">
                    <span className="byte-typing-dot size-2 rounded-full bg-muted-foreground" style={{ animationDelay: "0ms" }} />
                    <span className="byte-typing-dot size-2 rounded-full bg-muted-foreground" style={{ animationDelay: "150ms" }} />
                    <span className="byte-typing-dot size-2 rounded-full bg-muted-foreground" style={{ animationDelay: "300ms" }} />
                  </div>
                </MessageContent>
              </Message>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="px-4 pb-4">
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputBody>
            <PromptInputTextarea placeholder="Écrivez votre message à Byte AI..." />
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
            </PromptInputTools>
            <PromptInputSubmit status={isBusy ? "streaming" : undefined} />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  )
}
