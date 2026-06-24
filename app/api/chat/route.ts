import { createMistral } from "@ai-sdk/mistral"
import { createOpenRouter } from "@openrouter/ai-sdk-provider"
import { convertToModelMessages, streamText, type UIMessage, type CoreMessage } from "ai"

export const maxDuration = 60

type Provider = "mistral" | "openrouter" | "groq"

const mistral = createMistral({
  apiKey: process.env.MISTRAL_API_KEY,
})

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

function resolveModel(modelId: string, provider: Provider) {
  if (provider === "openrouter") {
    return openrouter(modelId)
  }
  if (provider === "groq") {
    return `groq/${modelId}`
  }
  return mistral(modelId)
}

function missingKey(provider: Provider): string | null {
  if (provider === "mistral" && !process.env.MISTRAL_API_KEY) return "MISTRAL_API_KEY"
  if (provider === "openrouter" && !process.env.OPENROUTER_API_KEY) return "OPENROUTER_API_KEY"
  if (provider === "groq" && !process.env.AI_GATEWAY_API_KEY) return "AI_GATEWAY_API_KEY"
  return null
}

export async function POST(req: Request) {
  const {
    messages,
    model = "mistral-large-latest",
    provider = "mistral",
    images = [],
  }: { messages: UIMessage[]; model?: string; provider?: Provider; images?: string[] } = await req.json()

  const missing = missingKey(provider)
  if (missing) {
    return new Response(
      JSON.stringify({
        error: `La variable d'environnement ${missing} n'est pas configurée.`,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    )
  }

  const modelMessages = await convertToModelMessages(messages)

  // Inject images into the last user message for vision models
  if (images.length > 0) {
    const lastUserIdx = modelMessages.findLastIndex((m: CoreMessage) => m.role === "user")
    if (lastUserIdx !== -1) {
      const lastUserMsg = modelMessages[lastUserIdx]
      let content: CoreMessage["content"] = lastUserMsg.content
      if (typeof content === "string") {
        content = [{ type: "text" as const, text: content }]
      }
      const imageParts = images.map((img) => ({
        type: "image" as const,
        image: img,
      }))
      modelMessages[lastUserIdx] = {
        ...lastUserMsg,
        content: [...content, ...imageParts],
      }
    }
  }

  const result = streamText({
    model: resolveModel(model, provider),
    system: `Tu es Byte AI, un assistant IA serviable, précis et amical. Réponds dans la langue de l'utilisateur, par défaut en français.

Quand tu génères du code (HTML, CSS, JavaScript, TypeScript, React, etc.), mets toujours le code dans des blocs Markdown avec la bonne syntaxe (\`\`\`html, \`\`\`css, \`\`\`js, etc.). Sois complet et fournis un exemple fonctionnel.

Si l'utilisateur t'envoie une photo, analyse-la en détail et décris ce que tu vois, ou réponds à sa question à propos de l'image.`,
    messages: modelMessages,
  })

  return result.toUIMessageStreamResponse()
}
