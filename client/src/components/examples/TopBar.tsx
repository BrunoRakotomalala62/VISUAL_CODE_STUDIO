import { useState } from "react";
import TopBar from "../TopBar";
import { ThemeProvider } from "../ThemeProvider";

export default function TopBarExample() {
  const [aiModel, setAiModel] = useState("groq-llama");

  return (
    <ThemeProvider>
      <TopBar
        projectName="mon-projet-web"
        aiModel={aiModel}
        onAiModelChange={setAiModel}
        onRun={() => console.log("Run triggered")}
        onSettings={() => console.log("Settings triggered")}
      />
    </ThemeProvider>
  );
}
