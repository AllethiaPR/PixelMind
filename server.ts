import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload parsing limits for handling requests
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // API health status
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Client image-generation endpoints
  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, ratio, style, negativePrompt } = req.body;
      
      // Extract custom key, fall back to environment variable
      const requestKey = req.headers['x-gemini-key'] || process.env.GEMINI_API_KEY;

      if (!requestKey || String(requestKey).trim() === "MY_GEMINI_API_KEY" || String(requestKey).trim() === "") {
        return res.status(401).json({
          error: "API Key is required. Please input a valid Gemini API Key in the settings panel or environment variables."
        });
      }

      if (!prompt || String(prompt).trim() === "") {
        return res.status(400).json({ error: "Prompt text cannot be empty." });
      }

      const ai = new GoogleGenAI({
        apiKey: String(requestKey),
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Augment the prompt using visual styles
      let fullPrompt = prompt;
      if (style && style !== 'None' && style !== 'Photorealistic') {
        fullPrompt = `${prompt}, in details of ${style} style`;
      } else if (style === 'Photorealistic') {
        fullPrompt = `${prompt}, photorealistic, taken with professional dslr camera, highly detailed`;
      }
      
      if (negativePrompt && String(negativePrompt).trim() !== "") {
        fullPrompt = `${fullPrompt}, strictly avoiding ${negativePrompt}`;
      }

      // Call the Google GenAI SDK to generate content with gemini-2.5-flash-image
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: fullPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: ratio || "1:1",
          }
        }
      });

      let base64Image = null;
      let extraText = "";

      // Ensure response candidates block is defined
      if (response && response.candidates && response.candidates[0] && response.candidates[0].content) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = part.inlineData.data;
          } else if (part.text) {
            extraText += part.text + " ";
          }
        }
      }

      if (!base64Image) {
        return res.status(500).json({
          error: "Gemini did not return image data. Check if your prompt violated safety guidelines or try a different description.",
          feedback: extraText
        });
      }

      res.json({
        success: true,
        imageUrl: `data:image/png;base64,${base64Image}`,
        prompt: prompt,
        fullPrompt: fullPrompt,
        style: style,
        ratio: ratio
      });

    } catch (err: any) {
      console.error("Express Gemini error response:", err);
      res.status(500).json({
        error: err.message || "An error occurred during secure image generation inside Gemini.",
        details: err
      });
    }
  });

  // Setup Vite development middleware or serve static built files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PixelMind Server listening on port ${PORT}`);
  });
}

startServer();
