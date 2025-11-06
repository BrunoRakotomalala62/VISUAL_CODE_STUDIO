import { useState, useEffect, useRef } from "react";
import { X, Sparkles, CheckCircle2, AlertTriangle, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Message } from "@shared/schema";

type AIError = {
  line: number;
  message: string;
  severity: "error" | "warning";
};

type AISuggestion = {
  title: string;
  description: string;
  code?: string;
};

type AIAssistantPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  aiModel: string;
  errors?: AIError[];
  suggestions?: AISuggestion[];
  onApplyFix?: (suggestion: AISuggestion) => void;
  currentFileName?: string;
  currentFileContent?: string;
  currentFileLanguage?: string;
};

export default function AIAssistantPanel({
  isOpen,
  onClose,
  aiModel,
  errors = [],
  suggestions = [],
  onApplyFix,
  currentFileName,
  currentFileContent,
  currentFileLanguage,
}: AIAssistantPanelProps) {
  const [chatInput, setChatInput] = useState("");
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messagesData } = useQuery<{ messages: Message[] }>({
    queryKey: ["/api/conversations", sessionId, "messages"],
    enabled: isOpen,
  });

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      let enhancedMessage = message;
      
      if (currentFileName && currentFileContent) {
        enhancedMessage = `Contexte: Je travaille sur le fichier "${currentFileName}" (${currentFileLanguage || 'texte'}).\n\nContenu actuel du fichier:\n\`\`\`${currentFileLanguage || ''}\n${currentFileContent}\n\`\`\`\n\nMa question: ${message}`;
      }
      
      const res = await apiRequest("POST", `/api/chat`, {
        message: enhancedMessage,
        sessionId,
        model: aiModel,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", sessionId, "messages"] });
      setChatInput("");
    },
  });

  const handleSendMessage = () => {
    if (!chatInput.trim() || chatMutation.isPending) return;
    chatMutation.mutate(chatInput);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messagesData?.messages]);

  if (!isOpen) return null;

  return (
    <div className="w-96 h-full bg-card border-l border-card-border flex flex-col">
      <div className="h-12 border-b border-card-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">Assistant IA</span>
          <Badge variant="secondary" className="h-5 text-xs">
            Groq
          </Badge>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6"
          onClick={onClose}
          data-testid="button-close-ai-panel"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {currentFileName && (
        <div className="px-4 py-2 bg-primary/10 border-b border-card-border">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="h-5 text-xs">
              Fichier actuel: {currentFileName}
            </Badge>
          </div>
        </div>
      )}

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-4">
          {errors.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                Erreurs détectées
              </h3>
              <div className="space-y-2">
                {errors.map((error, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-md bg-destructive/10 border-l-4 border-destructive"
                    data-testid={`error-${idx}`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-xs font-mono text-muted-foreground">
                        Ligne {error.line}
                      </span>
                    </div>
                    <p className="text-sm mt-1">{error.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {suggestions.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Suggestions
              </h3>
              <div className="space-y-2">
                {suggestions.map((suggestion, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-md bg-primary/10 border-l-4 border-primary"
                    data-testid={`suggestion-${idx}`}
                  >
                    <h4 className="text-sm font-medium">{suggestion.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {suggestion.description}
                    </p>
                    {suggestion.code && (
                      <pre className="mt-2 p-2 bg-black/10 dark:bg-white/10 rounded text-xs font-mono overflow-x-auto">
                        {suggestion.code}
                      </pre>
                    )}
                    <Button
                      size="sm"
                      className="mt-2 h-8"
                      onClick={() => onApplyFix?.(suggestion)}
                      data-testid={`button-apply-fix-${idx}`}
                    >
                      Appliquer la correction
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {messagesData?.messages && messagesData.messages.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Conversation
              </h3>
              <div className="space-y-3">
                {messagesData.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-md ${
                      msg.role === "user"
                        ? "bg-primary/10 ml-4"
                        : "bg-card border border-card-border mr-4"
                    }`}
                    data-testid={`message-${msg.id}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="h-5 text-xs">
                        {msg.role === "user" ? "Vous" : "IA"}
                      </Badge>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {errors.length === 0 && suggestions.length === 0 && (!messagesData?.messages || messagesData.messages.length === 0) && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Posez une question à l'IA ou exécutez votre code pour détecter les erreurs.
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-card-border">
        <div className="flex gap-2">
          <Textarea
            placeholder="Posez une question à l'IA..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="resize-none h-20"
            data-testid="input-ai-chat"
            disabled={chatMutation.isPending}
          />
          <Button
            size="icon"
            onClick={handleSendMessage}
            disabled={chatMutation.isPending || !chatInput.trim()}
            data-testid="button-send-ai-message"
          >
            {chatMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
