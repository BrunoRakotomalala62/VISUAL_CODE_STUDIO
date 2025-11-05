import { Code2, Play, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import ThemeToggle from "./ThemeToggle";

type TopBarProps = {
  projectName: string;
  aiModel: string;
  onAiModelChange: (model: string) => void;
  onRun: () => void;
  onSettings: () => void;
};

export default function TopBar({
  projectName,
  aiModel,
  onAiModelChange,
  onRun,
  onSettings,
}: TopBarProps) {
  return (
    <div className="h-12 bg-card border-b border-card-border flex items-center justify-between px-4 gap-4 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">CodeAI Studio</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <span className="text-sm text-muted-foreground">{projectName}</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Modèle IA:</span>
          <Select value={aiModel} onValueChange={onAiModelChange}>
            <SelectTrigger
              className="w-40 h-8"
              data-testid="select-ai-model"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="groq-llama">Groq / Llama</SelectItem>
              <SelectItem value="gemini">Gemini</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="secondary" className="h-6 text-xs">
            Prêt
          </Badge>
        </div>

        <div className="h-4 w-px bg-border" />

        <Button
          size="sm"
          variant="default"
          onClick={onRun}
          data-testid="button-run"
        >
          <Play className="h-3 w-3 mr-1" />
          Exécuter
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={onSettings}
          data-testid="button-settings"
        >
          <Settings className="h-4 w-4" />
        </Button>

        <ThemeToggle />
      </div>
    </div>
  );
}
