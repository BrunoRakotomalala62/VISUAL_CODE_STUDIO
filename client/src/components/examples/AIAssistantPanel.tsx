import { useState } from "react";
import AIAssistantPanel from "../AIAssistantPanel";
import { ThemeProvider } from "../ThemeProvider";

const mockErrors = [
  {
    line: 15,
    message: "Cannot read property 'length' of undefined",
    severity: "error" as const,
  },
  {
    line: 23,
    message: "Variable 'x' is declared but never used",
    severity: "warning" as const,
  },
];

const mockSuggestions = [
  {
    title: "Vérifier la variable avant utilisation",
    description:
      "Ajoutez une vérification pour éviter l'erreur 'undefined'",
    code: "if (myVar && myVar.length > 0) {\n  // votre code\n}",
  },
  {
    title: "Supprimer la variable inutilisée",
    description: "La variable 'x' n'est jamais utilisée dans votre code",
  },
];

export default function AIAssistantPanelExample() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <ThemeProvider>
      <div className="h-screen flex">
        <div className="flex-1 bg-background" />
        <AIAssistantPanel
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          aiModel="groq-llama"
          errors={mockErrors}
          suggestions={mockSuggestions}
          onApplyFix={(suggestion) => console.log("Apply fix:", suggestion)}
        />
      </div>
    </ThemeProvider>
  );
}
