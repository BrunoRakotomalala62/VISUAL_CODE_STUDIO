import { useState, useEffect, useRef } from "react";
import { Monitor, Tablet, Smartphone, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type PreviewPanelProps = {
  htmlContent: string;
  onRefresh: () => void;
  onConsoleLog?: (message: string, type: "log" | "error" | "warn" | "info") => void;
};

type ViewportSize = "desktop" | "tablet" | "mobile";

export default function PreviewPanel({ htmlContent, onRefresh, onConsoleLog }: PreviewPanelProps) {
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [previewKey, setPreviewKey] = useState(0);

  const getViewportWidth = () => {
    switch (viewport) {
      case "mobile":
        return "375px";
      case "tablet":
        return "768px";
      default:
        return "100%";
    }
  };

  useEffect(() => {
    if (iframeRef.current && htmlContent) {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      
      if (iframeDoc) {
        const wrappedContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { margin: 0; padding: 16px; font-family: system-ui, -apple-system, sans-serif; }
  </style>
</head>
<body>
  ${htmlContent}
  <script>
    // Intercepter les console.log
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    const originalInfo = console.info;
    
    console.log = function(...args) {
      originalLog.apply(console, args);
      window.parent.postMessage({
        type: 'console',
        method: 'log',
        message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')
      }, '*');
    };
    
    console.error = function(...args) {
      originalError.apply(console, args);
      window.parent.postMessage({
        type: 'console',
        method: 'error',
        message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')
      }, '*');
    };
    
    console.warn = function(...args) {
      originalWarn.apply(console, args);
      window.parent.postMessage({
        type: 'console',
        method: 'warn',
        message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')
      }, '*');
    };
    
    console.info = function(...args) {
      originalInfo.apply(console, args);
      window.parent.postMessage({
        type: 'console',
        method: 'info',
        message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')
      }, '*');
    };
    
    // Capturer les erreurs
    window.onerror = function(message, source, lineno, colno, error) {
      window.parent.postMessage({
        type: 'console',
        method: 'error',
        message: message + ' (ligne ' + lineno + ')'
      }, '*');
      return false;
    };
  </script>
</body>
</html>`;
        
        iframeDoc.open();
        iframeDoc.write(wrappedContent);
        iframeDoc.close();
      }
    }
  }, [htmlContent, previewKey]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'console' && onConsoleLog) {
        onConsoleLog(event.data.message, event.data.method);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onConsoleLog]);

  const handleRefresh = () => {
    setPreviewKey(prev => prev + 1);
    onRefresh();
  };

  return (
    <div className="h-full flex flex-col bg-card">
      <div className="h-10 border-b border-card-border flex items-center justify-between px-4 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant={viewport === "desktop" ? "secondary" : "ghost"}
              className="h-7 w-7"
              onClick={() => setViewport("desktop")}
              data-testid="viewport-desktop"
            >
              <Monitor className="h-3 w-3" />
            </Button>
            <Button
              size="icon"
              variant={viewport === "tablet" ? "secondary" : "ghost"}
              className="h-7 w-7"
              onClick={() => setViewport("tablet")}
              data-testid="viewport-tablet"
            >
              <Tablet className="h-3 w-3" />
            </Button>
            <Button
              size="icon"
              variant={viewport === "mobile" ? "secondary" : "ghost"}
              className="h-7 w-7"
              onClick={() => setViewport("mobile")}
              data-testid="viewport-mobile"
            >
              <Smartphone className="h-3 w-3" />
            </Button>
          </div>
          <span className="flex-1 min-w-0 bg-background border border-input rounded-md px-2 h-7 text-xs flex items-center">
            Aperçu en direct
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={handleRefresh}
            data-testid="button-refresh-preview"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div className="flex-1 bg-background flex items-center justify-center p-4">
        <div
          className="h-full bg-white dark:bg-gray-900 border border-border rounded-md shadow-md transition-all duration-200"
          style={{ width: getViewportWidth() }}
        >
          <iframe
            ref={iframeRef}
            key={previewKey}
            className="w-full h-full rounded-md"
            title="Preview"
            sandbox="allow-scripts allow-same-origin allow-modals"
          />
        </div>
      </div>
    </div>
  );
}
