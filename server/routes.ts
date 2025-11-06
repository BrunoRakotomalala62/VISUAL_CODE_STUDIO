import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import Groq from "groq-sdk";
import { insertMessageSchema } from "@shared/schema";
import { z } from "zod";

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY is required. Please set it in your environment variables.");
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const GROQ_MODELS = [
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B Versatile", provider: "Meta" },
  { id: "llama-3.1-70b-versatile", name: "Llama 3.1 70B Versatile", provider: "Meta" },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B Instant", provider: "Meta" },
  { id: "llama3-70b-8192", name: "Llama 3 70B", provider: "Meta" },
  { id: "llama3-8b-8192", name: "Llama 3 8B", provider: "Meta" },
  { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B", provider: "Mistral" },
  { id: "gemma2-9b-it", name: "Gemma 2 9B", provider: "Google" },
  { id: "gemma-7b-it", name: "Gemma 7B", provider: "Google" },
];

const VALID_MODEL_IDS = GROQ_MODELS.map(m => m.id);

const chatRequestSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().min(1),
  model: z.string().refine(id => VALID_MODEL_IDS.includes(id), {
    message: "Invalid model ID",
  }),
});

const analyzeCodeRequestSchema = z.object({
  code: z.string().min(1),
  language: z.string().default("javascript"),
  model: z.string().refine(id => VALID_MODEL_IDS.includes(id), {
    message: "Invalid model ID",
  }),
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/groq/models", async (_req, res) => {
    try {
      res.json({ models: GROQ_MODELS });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const validatedData = chatRequestSchema.parse(req.body);
      const { message, sessionId, model } = validatedData;

      let conversation = await storage.getConversation(sessionId);
      if (!conversation) {
        conversation = await storage.createConversation({ sessionId });
      }

      await storage.addMessage({
        conversationId: conversation.id,
        role: "user",
        content: message,
      });

      const messages = await storage.getMessages(conversation.id);
      const groqMessages = messages.map((msg) => ({
        role: msg.role as "user" | "assistant" | "system",
        content: msg.content,
      }));

      const completion = await groq.chat.completions.create({
        messages: groqMessages,
        model: model,
        temperature: 0.7,
        max_tokens: 2048,
      });

      const assistantMessage = completion.choices[0]?.message?.content || "Désolé, je n'ai pas pu générer de réponse.";

      await storage.addMessage({
        conversationId: conversation.id,
        role: "assistant",
        content: assistantMessage,
      });

      res.json({
        message: assistantMessage,
        conversationId: conversation.id,
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Données invalides", details: error.errors });
      }
      
      if (error.status === 429) {
        return res.status(429).json({ error: "Trop de requêtes. Veuillez réessayer dans quelques instants." });
      }
      
      if (error.status === 401) {
        return res.status(500).json({ error: "Erreur de configuration de l'API. Veuillez contacter l'administrateur." });
      }

      res.status(500).json({ error: "Une erreur s'est produite lors du traitement de votre demande." });
    }
  });

  app.post("/api/analyze-code", async (req, res) => {
    try {
      const validatedData = analyzeCodeRequestSchema.parse(req.body);
      const { code, language, model } = validatedData;

      const prompt = `Tu es un expert en analyse de code. Analyse le code ${language} suivant et détecte les erreurs potentielles, les bugs, les problèmes de performance et les mauvaises pratiques. Pour chaque problème trouvé, fournis:
1. Le numéro de ligne (si applicable)
2. Le type de problème (error, warning)
3. Une description claire du problème
4. Une suggestion de correction avec le code corrigé COMPLET

IMPORTANT: Pour chaque suggestion, tu DOIS toujours inclure le champ "code" avec le code source COMPLET corrigé (pas seulement l'extrait modifié, mais tout le code du fichier avec les corrections appliquées). C'est obligatoire pour permettre l'application automatique des corrections.

Réponds au format JSON suivant:
{
  "errors": [
    {
      "line": number,
      "severity": "error" | "warning",
      "message": "description du problème"
    }
  ],
  "suggestions": [
    {
      "title": "titre de la suggestion",
      "description": "description détaillée",
      "code": "CODE COMPLET CORRIGÉ (obligatoire - inclure tout le code source avec les corrections)"
    }
  ]
}

Code à analyser:
\`\`\`${language}
${code}
\`\`\``;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "Tu es un expert en analyse de code qui détecte les erreurs et suggère des améliorations. Tu DOIS répondre UNIQUEMENT avec un objet JSON valide, sans aucun texte avant ou après. Commence directement par { et termine par }."
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        model: model,
        temperature: 0.2,
        max_tokens: 3000,
        response_format: { type: "json_object" },
      });

      const response = completion.choices[0]?.message?.content || "{}";
      
      let analysis;
      try {
        const cleanedResponse = response.trim();
        analysis = JSON.parse(cleanedResponse);
        
        if (!analysis.suggestions || analysis.suggestions.length === 0) {
          analysis.suggestions = [{
            title: "Code analysé",
            description: "Aucun problème détecté. Votre code semble correct.",
            code: code,
          }];
        } else {
          analysis.suggestions = analysis.suggestions.map((suggestion: any) => {
            if (!suggestion.code || suggestion.code.trim().length === 0) {
              return {
                ...suggestion,
                code: code,
              };
            }
            return suggestion;
          });
        }
        
        if (!analysis.errors) {
          analysis.errors = [];
        }
      } catch (e) {
        console.error("JSON parse error:", e, "Response:", response);
        analysis = {
          errors: [],
          suggestions: [{
            title: "Analyse complétée",
            description: "L'analyse a été effectuée mais le format de réponse n'était pas optimal. Veuillez réessayer.",
            code: code,
          }],
        };
      }

      res.json(analysis);
    } catch (error: any) {
      console.error("Analysis error:", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Données invalides", details: error.errors });
      }
      
      if (error.status === 429) {
        return res.status(429).json({ error: "Trop de requêtes. Veuillez réessayer dans quelques instants." });
      }
      
      if (error.status === 401) {
        return res.status(500).json({ error: "Erreur de configuration de l'API. Veuillez contacter l'administrateur." });
      }

      res.status(500).json({ error: "Une erreur s'est produite lors de l'analyse du code." });
    }
  });

  app.get("/api/conversations/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const conversation = await storage.getConversation(sessionId);

      if (!conversation) {
        return res.json({ messages: [] });
      }

      const messages = await storage.getMessages(conversation.id);
      res.json({ messages });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
