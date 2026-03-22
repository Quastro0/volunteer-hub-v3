import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MessageCircle, X, Send, Loader2, Bot, User, Sparkles, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import ReactMarkdown from "react-markdown"
import { useAuth } from "@/contexts/AuthContext"

type Msg = { role: "user" | "assistant"; content: string; kind?: "normal" | "error" }

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`
const MAX_CONTEXT_MESSAGES = 6

const isErrorMessage = (msg: Msg) => msg.kind === "error"

export function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  let authContext: { user: any } = { user: null }
  try {
    authContext = useAuth()
  } catch {
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  const buildRequestMessages = (nextUserMessage: Msg) => {
    return [...messages, nextUserMessage]
      .filter((msg) => !isErrorMessage(msg))
      .slice(-MAX_CONTEXT_MESSAGES)
      .map(({ role, content }) => ({ role, content }))
  }

  const appendErrorMessage = (content: string) => {
    setMessages((prev) => [...prev, { role: "assistant", content, kind: "error" }])
  }

  const send = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg: Msg = { role: "user", content: text }
    const requestMessages = buildRequestMessages(userMsg)

    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsLoading(true)

    let assistantSoFar = ""

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: requestMessages,
          userId: authContext.user?.id || null,
        }),
      })

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))

        if (resp.status === 429) {
          const retryAfter = typeof err.retryAfterSeconds === "number" ? ` Please wait about ${err.retryAfterSeconds} seconds.` : " Please wait a bit and try again."
          appendErrorMessage(`Gemini is rate-limited right now.${retryAfter}`)
          return
        }

        appendErrorMessage(err.error || "Something went wrong while contacting the AI service.")
        return
      }

      if (!resp.body) {
        appendErrorMessage("The AI service returned an empty response.")
        return
      }

      const reader = resp.body.getReader()
      const decoder = new TextDecoder()
      let textBuffer = ""
      let streamDone = false

      while (!streamDone) {
        const { done, value } = await reader.read()
        if (done) break
        textBuffer += decoder.decode(value, { stream: true })

        let newlineIndex: number
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex)
          textBuffer = textBuffer.slice(newlineIndex + 1)

          if (line.endsWith("\r")) line = line.slice(0, -1)
          if (line.startsWith(":") || line.trim() === "") continue
          if (!line.startsWith("data: ")) continue

          const jsonStr = line.slice(6).trim()
          if (jsonStr === "[DONE]") {
            streamDone = true
            break
          }

          try {
            const parsed = JSON.parse(jsonStr)
            const content = parsed.choices?.[0]?.delta?.content as string | undefined
            if (content) {
              assistantSoFar += content
              const snapshot = assistantSoFar
              setMessages((prev) => {
                const last = prev[prev.length - 1]
                if (last?.role === "assistant" && !isErrorMessage(last)) {
                  return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: snapshot } : m))
                }
                return [...prev, { role: "assistant", content: snapshot }]
              })
            }
          } catch {
            textBuffer = line + "\n" + textBuffer
            break
          }
        }
      }
    } catch {
      appendErrorMessage("Network issue while contacting Gemini. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const suggestions = [
    "Which events match my skills?",
    "Show me paid opportunities",
    "What's happening this week?",
  ]

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30 flex items-center justify-center text-primary-foreground"
          >
            <MessageCircle className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 border-2 border-background" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[calc(100vh-4rem)] rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">VolunteerHub AI</p>
                  <p className="text-[10px] text-muted-foreground">Find your perfect opportunity</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground mb-1">Hey there! 👋</p>
                    <p className="text-xs text-muted-foreground">I can help you find volunteer opportunities that match your interests and skills.</p>
                  </div>
                  <div className="flex flex-col gap-2 w-full">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => setInput(s)}
                        className="text-xs text-left px-3 py-2 rounded-xl bg-muted/50 border border-border hover:border-primary/30 hover:bg-primary/5 text-muted-foreground hover:text-foreground transition-all"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`h-6 w-6 rounded-full shrink-0 flex items-center justify-center ${msg.role === "user" ? "bg-primary/20" : msg.kind === "error" ? "bg-destructive/15" : "bg-gradient-to-br from-primary/20 to-accent/20"}`}>
                    {msg.role === "user" ? <User className="h-3 w-3 text-primary" /> : msg.kind === "error" ? <AlertCircle className="h-3 w-3 text-destructive" /> : <Bot className="h-3 w-3 text-primary" />}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-md" : msg.kind === "error" ? "bg-destructive/10 text-foreground border border-destructive/20 rounded-tl-md" : "bg-muted/60 text-foreground rounded-tl-md"}`}>
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_a]:text-primary">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}

              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                  <div className="h-6 w-6 rounded-full shrink-0 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    <Bot className="h-3 w-3 text-primary" />
                  </div>
                  <div className="bg-muted/60 rounded-2xl rounded-tl-md px-3 py-2">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                </motion.div>
              )}
            </div>

            <div className="p-3 border-t border-border">
              <form
                onSubmit={(e) => { e.preventDefault(); send() }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about opportunities..."
                  className="flex-1 bg-muted/50 border border-border rounded-xl px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim() || isLoading}
                  className="h-9 w-9 rounded-xl bg-primary hover:bg-primary/90 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
