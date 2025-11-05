import { useState } from "react";
import { Monitor, Tablet, Smartphone, ExternalLink, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type PreviewPanelProps = {
  url: string;
  onRefresh: () => void;
};

type ViewportSize = "desktop" | "tablet" | "mobile";

export default function PreviewPanel({ url, onRefresh }: PreviewPanelProps) {
  const [viewport, setViewport] = useState<ViewportSize>("desktop");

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
          <input
            type="text"
            value={url}
            readOnly
            className="flex-1 min-w-0 bg-background border border-input rounded-md px-2 h-7 text-xs"
            data-testid="input-preview-url"
          />
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={onRefresh}
            data-testid="button-refresh-preview"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => window.open(url, "_blank")}
            data-testid="button-open-external"
          >
            <ExternalLink className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div className="flex-1 bg-background flex items-center justify-center p-4">
        <div
          className="h-full bg-white dark:bg-gray-900 border border-border rounded-md shadow-md transition-all duration-200"
          style={{ width: getViewportWidth() }}
        >
          <iframe
            src={url}
            className="w-full h-full rounded-md"
            title="Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}
