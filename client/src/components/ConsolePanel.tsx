import { useState } from "react";
import { Terminal, AlertCircle, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";

type ConsoleMessage = {
  type: "log" | "error" | "warn" | "info";
  text: string;
  timestamp: Date;
};

type ConsolePanelProps = {
  messages: ConsoleMessage[];
  onClear: () => void;
};

export default function ConsolePanel({ messages, onClear }: ConsolePanelProps) {
  const [activeTab, setActiveTab] = useState("output");

  const getMessageColor = (type: ConsoleMessage["type"]) => {
    switch (type) {
      case "error":
        return "text-destructive";
      case "warn":
        return "text-yellow-600 dark:text-yellow-500";
      case "info":
        return "text-primary";
      default:
        return "text-foreground";
    }
  };

  return (
    <div className="h-full bg-card border-t border-card-border flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="flex items-center justify-between border-b border-card-border px-4">
          <TabsList className="h-10 bg-transparent">
            <TabsTrigger value="output" className="text-xs" data-testid="tab-output">
              Sortie
            </TabsTrigger>
            <TabsTrigger value="problems" className="text-xs" data-testid="tab-problems">
              Problèmes
            </TabsTrigger>
            <TabsTrigger value="terminal" className="text-xs" data-testid="tab-terminal">
              Terminal
            </TabsTrigger>
          </TabsList>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={onClear}
            data-testid="button-clear-console"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
        <TabsContent value="output" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-2 font-mono text-xs space-y-1">
              {messages.length === 0 ? (
                <div className="text-muted-foreground p-2">
                  Aucune sortie pour le moment...
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`${getMessageColor(msg.type)} flex gap-2`}
                    data-testid={`console-message-${idx}`}
                  >
                    <span className="text-muted-foreground">
                      {msg.timestamp.toLocaleTimeString()}
                    </span>
                    <span>{msg.text}</span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="problems" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4">
              <div className="text-muted-foreground text-sm">
                Aucun problème détecté
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="terminal" className="flex-1 m-0 bg-black/90 dark:bg-black">
          <ScrollArea className="h-full">
            <div className="p-2 font-mono text-xs text-green-400">
              <div>$ Ready to execute commands...</div>
              <div className="flex items-center gap-1 mt-2">
                <span>$</span>
                <span className="animate-pulse">_</span>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
