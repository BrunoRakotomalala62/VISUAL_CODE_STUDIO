import { useState } from "react";
import CodeEditor from "../CodeEditor";
import { ThemeProvider } from "../ThemeProvider";

const sampleCode = `function greet(name) {
  console.log("Hello, " + name + "!");
}

greet("World");`;

export default function CodeEditorExample() {
  const [code, setCode] = useState(sampleCode);

  return (
    <ThemeProvider>
      <div className="h-96">
        <CodeEditor
          value={code}
          language="javascript"
          onChange={setCode}
          fileName="example.js"
        />
      </div>
    </ThemeProvider>
  );
}
