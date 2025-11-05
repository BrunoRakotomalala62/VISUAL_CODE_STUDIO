import { useState } from "react";
import ConsolePanel from "../ConsolePanel";
import { ThemeProvider } from "../ThemeProvider";

const mockMessages = [
  {
    type: "log" as const,
    text: "Application démarrée avec succès",
    timestamp: new Date(),
  },
  {
    type: "info" as const,
    text: "Serveur en écoute sur le port 3000",
    timestamp: new Date(),
  },
  {
    type: "warn" as const,
    text: "Avertissement: Variable non utilisée 'x'",
    timestamp: new Date(),
  },
  {
    type: "error" as const,
    text: "Erreur: Cannot read property 'length' of undefined",
    timestamp: new Date(),
  },
];

export default function ConsolePanelExample() {
  const [messages, setMessages] = useState(mockMessages);

  return (
    <ThemeProvider>
      <div className="h-64">
        <ConsolePanel
          messages={messages}
          onClear={() => setMessages([])}
        />
      </div>
    </ThemeProvider>
  );
}
