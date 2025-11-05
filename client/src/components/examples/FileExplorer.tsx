import { useState } from "react";
import FileExplorer from "../FileExplorer";
import { ThemeProvider } from "../ThemeProvider";

const mockFiles = [
  {
    name: "src",
    type: "folder" as const,
    path: "/src",
    children: [
      { name: "index.js", type: "file" as const, path: "/src/index.js" },
      { name: "app.js", type: "file" as const, path: "/src/app.js" },
      { name: "styles.css", type: "file" as const, path: "/src/styles.css" },
    ],
  },
  {
    name: "public",
    type: "folder" as const,
    path: "/public",
    children: [
      { name: "index.html", type: "file" as const, path: "/public/index.html" },
    ],
  },
  { name: "package.json", type: "file" as const, path: "/package.json" },
  { name: "README.md", type: "file" as const, path: "/README.md" },
];

export default function FileExplorerExample() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  return (
    <ThemeProvider>
      <div className="h-96 w-64">
        <FileExplorer
          files={mockFiles}
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
          onNewFile={() => console.log("New file")}
          onNewFolder={() => console.log("New folder")}
        />
      </div>
    </ThemeProvider>
  );
}
