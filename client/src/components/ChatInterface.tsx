import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2 } from 'lucide-react'
import { Button } from './ui/button'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface Message {
    role: 'user' | 'model'
    parts: { text: string }[]
}

export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return

        const userMessage: Message = { role: 'user', parts: [{ text: input }] }
        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            const response = await fetch('http://localhost:4000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: input,
                    history: messages.map(m => ({
                        role: m.role,
                        parts: m.parts,
                    })),
                }),
            })

            if (!response.ok) {
                throw new Error('Failed to send message')
            }

            const data = await response.json()
            const botMessage: Message = { role: 'model', parts: [{ text: data.reply }] }
            setMessages(prev => [...prev, botMessage])
        } catch (error) {
            console.error('Error:', error)
            // Optional: Add error message to chat
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col h-[600px] w-full max-w-2xl border rounded-xl overflow-hidden shadow-lg bg-background">
            <div className="bg-primary p-4 text-primary-foreground flex items-center gap-2">
                <Bot className="w-6 h-6" />
                <h2 className="font-semibold text-lg">AI Assistant</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                        <Bot className="w-12 h-12 mb-2" />
                        <p>Start a conversation...</p>
                    </div>
                )}
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex items-start gap-2 max-w-[80%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'
                            }`}
                    >
                        <div
                            className={`p-2 rounded-lg ${msg.role === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                                }`}
                        >
                            <div className="prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {msg.parts[0].text}
                                </ReactMarkdown>
                            </div>
                        </div>
                        <div className="w-6 h-6 flex-shrink-0 mt-1">
                            {msg.role === 'user' ? (
                                <User className="w-full h-full text-muted-foreground" />
                            ) : (
                                <Bot className="w-full h-full text-primary" />
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="self-start flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Thinking...</span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t bg-muted/20 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={isLoading}
                />
                <Button onClick={sendMessage} disabled={isLoading || !input.trim()}>
                    <Send className="w-4 h-4" />
                </Button>
            </div>
        </div>
    )
}
