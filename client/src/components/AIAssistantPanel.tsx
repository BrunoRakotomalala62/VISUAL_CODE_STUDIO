import { useState } from "react";
import { X, Sparkles, CheckCircle2, AlertTriangle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";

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
};

export default function AIAssistantPanel({
  isOpen,
  onClose,
  aiModel,
  errors = [],
  suggestions = [],
  onApplyFix,
}: AIAssistantPanelProps) {
  const [chatInput, setChatInput] = useState("");

  if (!isOpen) return null;

  return (
    <div className="w-96 h-full bg-card border-l border-card-border flex flex-col">
      <div className="h-12 border-b border-card-border flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">Assistant IA</span>
          <Badge variant="secondary" className="h-5 text-xs">
            {aiModel === "groq-llama" ? "Groq/Llama" : "Gemini"}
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

      <ScrollArea className="flex-1">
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

          {errors.length === 0 && suggestions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Aucune analyse disponible. Exécutez votre code pour détecter les
              erreurs.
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
            className="resize-none h-20"
            data-testid="input-ai-chat"
          />
          <Button
            size="icon"
            onClick={() => {
              console.log("Send message:", chatInput);
              setChatInput("");
            }}
            data-testid="button-send-ai-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
