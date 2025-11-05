import Editor from "@monaco-editor/react";
import { useTheme } from "./ThemeProvider";
import { Loader2 } from "lucide-react";

type CodeEditorProps = {
  value: string;
  language: string;
  onChange: (value: string) => void;
  fileName?: string;
};

export default function CodeEditor({
  value,
  language,
  onChange,
  fileName,
}: CodeEditorProps) {
  const { theme } = useTheme();

  return (
    <div className="h-full flex flex-col">
      {fileName && (
        <div className="h-10 bg-card border-b border-card-border flex items-center px-4">
          <span className="text-sm">{fileName}</span>
        </div>
      )}
      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          value={value}
          onChange={(val) => onChange(val || "")}
          theme={theme === "dark" ? "vs-dark" : "light"}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: "on",
          }}
          loading={
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          }
        />
      </div>
    </div>
  );
}
