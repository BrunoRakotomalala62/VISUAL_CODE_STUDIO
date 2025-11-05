import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import TopBar from "@/components/TopBar";
import FileExplorer from "@/components/FileExplorer";
import CodeEditor from "@/components/CodeEditor";
import ConsolePanel from "@/components/ConsolePanel";
import PreviewPanel from "@/components/PreviewPanel";
import AIAssistantPanel from "@/components/AIAssistantPanel";

type FileNode = {
  name: string;
  type: "file" | "folder";
  path: string;
  content?: string;
  language?: string;
  children?: FileNode[];
};

type ConsoleMessage = {
  type: "log" | "error" | "warn" | "info";
  text: string;
  timestamp: Date;
};

const initialFiles: FileNode[] = [
  {
    name: "src",
    type: "folder",
    path: "/src",
    children: [
      {
        name: "index.js",
        type: "file",
        path: "/src/index.js",
        language: "javascript",
        content: `// Bienvenue dans CodeAI Studio!
function greet(name) {
  console.log("Bonjour, " + name + "!");
}

greet("Monde");`,
      },
      {
        name: "styles.css",
        type: "file",
        path: "/src/styles.css",
        language: "css",
        content: `body {
  font-family: 'Inter', sans-serif;
  margin: 0;
  padding: 20px;
  background: #f5f5f5;
}`,
      },
    ],
  },
  {
    name: "public",
    type: "folder",
    path: "/public",
    children: [
      {
        name: "index.html",
        type: "file",
        path: "/public/index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Mon Application</title>
</head>
<body>
  <h1>Bienvenue!</h1>
</body>
</html>`,
      },
    ],
  },
  {
    name: "package.json",
    type: "file",
    path: "/package.json",
    language: "json",
    content: `{
  "name": "mon-projet",
  "version": "1.0.0",
  "description": "Mon projet web"
}`,
  },
];

const mockAIErrors = [
  {
    line: 3,
    message: "La variable 'name' pourrait être 'undefined'",
    severity: "warning" as const,
  },
];

const mockAISuggestions = [
  {
    title: "Ajouter une vérification de type",
    description: "Vérifiez que 'name' n'est pas undefined avant de l'utiliser",
    code: `function greet(name) {
  if (!name) {
    console.log("Nom invalide");
    return;
  }
  console.log("Bonjour, " + name + "!");
}`,
  },
];

export default function HomePage() {
  const [aiModel, setAiModel] = useState("groq-llama");
  const [selectedFile, setSelectedFile] = useState<string | null>("/src/index.js");
  const [files, setFiles] = useState<FileNode[]>(initialFiles);
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([
    {
      type: "info",
      text: "Environnement prêt. Sélectionnez un fichier pour commencer.",
      timestamp: new Date(),
    },
  ]);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const findFile = (path: string, nodes: FileNode[]): FileNode | null => {
    for (const node of nodes) {
      if (node.path === path) return node;
      if (node.children) {
        const found = findFile(path, node.children);
        if (found) return found;
      }
    }
    return null;
  };

  const updateFileContent = (path: string, content: string) => {
    const updateNode = (nodes: FileNode[]): FileNode[] => {
      return nodes.map((node) => {
        if (node.path === path) {
          return { ...node, content };
        }
        if (node.children) {
          return { ...node, children: updateNode(node.children) };
        }
        return node;
      });
    };
    setFiles(updateNode(files));
  };

  const currentFile = selectedFile ? findFile(selectedFile, files) : null;

  const handleRun = () => {
    setConsoleMessages([
      ...consoleMessages,
      {
        type: "log",
        text: "Exécution du code...",
        timestamp: new Date(),
      },
      {
        type: "info",
        text: "Code exécuté avec succès!",
        timestamp: new Date(),
      },
    ]);
    setIsAIPanelOpen(true);
  };

  return (
    <div className="h-screen flex flex-col">
      <TopBar
        projectName="mon-projet-web"
        aiModel={aiModel}
        onAiModelChange={setAiModel}
        onRun={handleRun}
        onSettings={() => console.log("Settings")}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r border-sidebar-border">
          <FileExplorer
            files={files}
            selectedFile={selectedFile}
            onFileSelect={setSelectedFile}
            onNewFile={() => console.log("New file")}
            onNewFolder={() => console.log("New folder")}
          />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 flex overflow-hidden">
            <div className={showPreview ? "flex-1 min-w-0" : "w-full"}>
              {currentFile && currentFile.type === "file" ? (
                <CodeEditor
                  value={currentFile.content || ""}
                  language={currentFile.language || "plaintext"}
                  onChange={(value) => updateFileContent(currentFile.path, value)}
                  fileName={currentFile.name}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  Sélectionnez un fichier pour commencer à éditer
                </div>
              )}
            </div>

            {showPreview && (
              <div className="w-1/3 min-w-0 border-l border-border">
                <PreviewPanel
                  url="about:blank"
                  onRefresh={() => console.log("Refresh")}
                />
              </div>
            )}
          </div>

          <div className="h-48 border-t border-border">
            <ConsolePanel
              messages={consoleMessages}
              onClear={() => setConsoleMessages([])}
            />
          </div>
        </div>

        <AIAssistantPanel
          isOpen={isAIPanelOpen}
          onClose={() => setIsAIPanelOpen(false)}
          aiModel={aiModel}
          errors={mockAIErrors}
          suggestions={mockAISuggestions}
          onApplyFix={(suggestion) => {
            console.log("Apply fix:", suggestion);
            if (currentFile && suggestion.code) {
              updateFileContent(currentFile.path, suggestion.code);
            }
          }}
        />
      </div>

      {!isAIPanelOpen && (
        <Button
          className="fixed bottom-6 right-6 h-12 gap-2 shadow-lg"
          onClick={() => setIsAIPanelOpen(true)}
          data-testid="button-open-ai-assistant"
        >
          <Sparkles className="h-4 w-4" />
          Ouvrir l'Assistant IA
        </Button>
      )}

      <Button
        variant={showPreview ? "secondary" : "outline"}
        className="fixed bottom-6 right-32 h-12 gap-2 shadow-lg"
        onClick={() => setShowPreview(!showPreview)}
        data-testid="button-toggle-preview"
      >
        {showPreview ? "Masquer" : "Afficher"} Aperçu
      </Button>
    </div>
  );
}
