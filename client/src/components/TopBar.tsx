import { Code2, Play, Sparkles, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import ThemeToggle from "./ThemeToggle";

type TopBarProps = {
  projectName: string;
  aiModel: string;
  onAiModelChange: (model: string) => void;
  onRun: () => void;
  onAnalyze: () => void;
  onSettings: () => void;
};

type GroqModel = {
  id: string;
  name: string;
  provider: string;
};

export default function TopBar({
  projectName,
  aiModel,
  onAiModelChange,
  onRun,
  onAnalyze,
  onSettings,
}: TopBarProps) {
  const { data: modelsData } = useQuery<{ models: GroqModel[] }>({
    queryKey: ["/api/groq/models"],
  });

  const models = modelsData?.models || [];
  const selectedModel = models.find(m => m.id === aiModel);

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
              className="w-56 h-8"
              data-testid="select-ai-model"
            >
              <SelectValue>
                {selectedModel ? selectedModel.name : "Sélectionner un modèle"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {models.map((model) => (
                <SelectItem key={model.id} value={model.id}>
                  <div className="flex items-center gap-2">
                    <span>{model.name}</span>
                    <Badge variant="outline" className="h-4 text-xs">
                      {model.provider}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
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
          size="sm"
          variant="outline"
          onClick={onAnalyze}
          data-testid="button-analyze"
        >
          <Sparkles className="h-3 w-3 mr-1" />
          Analyser IA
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
