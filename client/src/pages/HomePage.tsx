import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export default function HomePage() {
  const { toast } = useToast();
  const [aiModel, setAiModel] = useState("llama-3.3-70b-versatile");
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
  const [aiErrors, setAiErrors] = useState<AIError[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newItemType, setNewItemType] = useState<"file" | "folder">("file");
  const [newItemName, setNewItemName] = useState("");
  const [previewHTML, setPreviewHTML] = useState("");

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

  const analyzeCodeMutation = useMutation({
    mutationFn: async () => {
      if (!currentFile || !currentFile.content) {
        throw new Error("Aucun fichier sélectionné");
      }
      const res = await apiRequest("POST", `/api/analyze-code`, {
        code: currentFile.content,
        language: currentFile.language || "javascript",
        model: aiModel,
      });
      return res.json();
    },
    onSuccess: (data: { errors: AIError[], suggestions: AISuggestion[] }) => {
      setAiErrors(data.errors || []);
      setAiSuggestions(data.suggestions || []);
      setIsAIPanelOpen(true);
      setConsoleMessages([
        ...consoleMessages,
        {
          type: "info",
          text: `Analyse terminée: ${data.errors?.length || 0} erreur(s), ${data.suggestions?.length || 0} suggestion(s)`,
          timestamp: new Date(),
        },
      ]);
      toast({
        title: "Analyse terminée",
        description: `${data.errors?.length || 0} erreur(s) détectée(s), ${data.suggestions?.length || 0} suggestion(s)`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erreur d'analyse",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    setConsoleMessages([
      ...consoleMessages,
      {
        type: "log",
        text: "Analyse IA du code en cours...",
        timestamp: new Date(),
      },
    ]);
    analyzeCodeMutation.mutate();
  };

  const getAllFiles = (nodes: FileNode[]): FileNode[] => {
    let allFiles: FileNode[] = [];
    for (const node of nodes) {
      if (node.type === "file") {
        allFiles.push(node);
      }
      if (node.children) {
        allFiles = allFiles.concat(getAllFiles(node.children));
      }
    }
    return allFiles;
  };

  const handleRun = () => {
    const allFiles = getAllFiles(files);
    
    const htmlFile = allFiles.find(f => f.language === "html");
    const cssFile = allFiles.find(f => f.language === "css");
    const jsFiles = allFiles.filter(f => f.language === "javascript");

    if (!htmlFile && jsFiles.length === 0) {
      toast({
        title: "Aucun fichier à exécuter",
        description: "Créez un fichier HTML ou JavaScript pour voir un aperçu",
        variant: "destructive",
      });
      return;
    }

    let html = "";

    if (htmlFile) {
      html = htmlFile.content || "";
      
      if (cssFile && cssFile.content) {
        const styleTag = `<style>${cssFile.content}</style>`;
        if (html.includes("</head>")) {
          html = html.replace("</head>", `${styleTag}</head>`);
        } else {
          html = `${styleTag}${html}`;
        }
      }

      jsFiles.forEach(jsFile => {
        if (jsFile.content) {
          const scriptTag = `<script>${jsFile.content}</script>`;
          if (html.includes("</body>")) {
            html = html.replace("</body>", `${scriptTag}</body>`);
          } else {
            html = `${html}${scriptTag}`;
          }
        }
      });
    } else {
      html = `
        <div style="font-family: system-ui; padding: 20px;">
          <h2>Exécution JavaScript</h2>
          <div id="output"></div>
        </div>
      `;
      
      jsFiles.forEach(jsFile => {
        if (jsFile.content) {
          html += `<script>${jsFile.content}</script>`;
        }
      });
    }

    setPreviewHTML(html);
    setShowPreview(true);
    setConsoleMessages([
      ...consoleMessages,
      {
        type: "log",
        text: "Exécution du projet...",
        timestamp: new Date(),
      },
    ]);
  };

  const handleOpenNewItemDialog = (type: "file" | "folder") => {
    setNewItemType(type);
    setNewItemName("");
    setIsNewFileDialogOpen(true);
  };

  const handleCreateNewItem = () => {
    if (!newItemName.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer un nom",
        variant: "destructive",
      });
      return;
    }

    const parentPath = selectedFile
      ? selectedFile.substring(0, selectedFile.lastIndexOf("/")) || "/"
      : "/src";

    const newPath = `${parentPath}/${newItemName}`;

    const newNode: FileNode = {
      name: newItemName,
      type: newItemType,
      path: newPath,
      ...(newItemType === "file" && {
        content: "",
        language: newItemName.endsWith(".js")
          ? "javascript"
          : newItemName.endsWith(".css")
          ? "css"
          : newItemName.endsWith(".html")
          ? "html"
          : newItemName.endsWith(".json")
          ? "json"
          : "plaintext",
      }),
      ...(newItemType === "folder" && { children: [] }),
    };

    const addNodeToTree = (nodes: FileNode[], targetPath: string): FileNode[] => {
      return nodes.map((node) => {
        if (node.path === targetPath && node.type === "folder") {
          return {
            ...node,
            children: [...(node.children || []), newNode],
          };
        }
        if (node.children) {
          return {
            ...node,
            children: addNodeToTree(node.children, targetPath),
          };
        }
        return node;
      });
    };

    let updatedFiles = files;
    if (parentPath === "/" || parentPath === "") {
      updatedFiles = [...files, newNode];
    } else {
      updatedFiles = addNodeToTree(files, parentPath);
    }

    setFiles(updatedFiles);
    setIsNewFileDialogOpen(false);
    
    if (newItemType === "file") {
      setSelectedFile(newPath);
    }

    toast({
      title: `${newItemType === "file" ? "Fichier" : "Dossier"} créé`,
      description: `${newItemName} a été créé avec succès`,
    });
  };

  return (
    <div className="h-screen flex flex-col">
      <TopBar
        projectName="mon-projet-web"
        aiModel={aiModel}
        onAiModelChange={setAiModel}
        onRun={handleRun}
        onAnalyze={handleAnalyze}
        onSettings={() => console.log("Settings")}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r border-sidebar-border">
          <FileExplorer
            files={files}
            selectedFile={selectedFile}
            onFileSelect={setSelectedFile}
            onNewFile={() => handleOpenNewItemDialog("file")}
            onNewFolder={() => handleOpenNewItemDialog("folder")}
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
              <div className="w-1/2 min-w-0 border-l border-border">
                <PreviewPanel
                  htmlContent={previewHTML}
                  onRefresh={handleRun}
                  onConsoleLog={(message, type) => {
                    setConsoleMessages(prev => [
                      ...prev,
                      {
                        type,
                        text: message,
                        timestamp: new Date(),
                      },
                    ]);
                  }}
                />
              </div>
            )}
          </div>

          <div className="h-32 border-t border-border">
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
          errors={aiErrors}
          suggestions={aiSuggestions}
          currentFileName={currentFile?.name}
          currentFileContent={currentFile?.content}
          currentFileLanguage={currentFile?.language}
          onApplyFix={(suggestion) => {
            if (!currentFile) {
              toast({
                title: "Erreur",
                description: "Aucun fichier sélectionné",
                variant: "destructive",
              });
              return;
            }
            
            if (!suggestion.code) {
              toast({
                title: "Code non disponible",
                description: "Cette suggestion ne contient pas de code à appliquer. Essayez de relancer l'analyse.",
                variant: "destructive",
              });
              return;
            }
            
            updateFileContent(currentFile.path, suggestion.code);
            toast({
              title: "Correction appliquée",
              description: "Le code a été mis à jour avec succès",
            });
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


      <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
        <DialogContent data-testid="dialog-new-item">
          <DialogHeader>
            <DialogTitle>
              {newItemType === "file" ? "Nouveau fichier" : "Nouveau dossier"}
            </DialogTitle>
            <DialogDescription>
              Entrez le nom du {newItemType === "file" ? "fichier" : "dossier"} à créer
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Nom</Label>
              <Input
                id="name"
                placeholder={
                  newItemType === "file" ? "exemple.js" : "mon-dossier"
                }
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleCreateNewItem();
                  }
                }}
                autoFocus
                data-testid="input-new-item-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsNewFileDialogOpen(false)}
              data-testid="button-cancel-new-item"
            >
              Annuler
            </Button>
            <Button onClick={handleCreateNewItem} data-testid="button-create-new-item">
              Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
