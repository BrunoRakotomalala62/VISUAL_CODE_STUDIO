import PreviewPanel from "../PreviewPanel";
import { ThemeProvider } from "../ThemeProvider";

export default function PreviewPanelExample() {
  return (
    <ThemeProvider>
      <div className="h-96">
        <PreviewPanel
          url="about:blank"
          onRefresh={() => console.log("Refresh preview")}
        />
      </div>
    </ThemeProvider>
  );
}
