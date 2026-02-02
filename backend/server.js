import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import OpenAI from "openai";
import fs from "fs";

dotenv.config();
console.log("API KEY LOADED:", process.env.OPENAI_API_KEY ? "YES" : "NO");


const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/* ---------------- TEXT → ENHANCE ---------------- */
app.post("/enhance-text", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: `Improve this prompt for image generation:\n${prompt}`
    });

    const enhanced =
      response.output?.[0]?.content?.[0]?.text || "No enhancement generated";

    res.json({ enhanced });

  } catch (err) {
    // ✅ WRITE HERE 👇
    if (err.status === 429) {
      return res.status(429).json({
        error: "API limit exceeded. Please try again later."
      });
    }

    console.error("Enhance error:", err.message);
    res.status(500).json({ error: "Failed to enhance text" });
  }
});


/* ---------------- TEXT → IMAGE ---------------- */
app.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const image = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "512x512"
    });

    res.json({ image: image.data[0].url });

  } catch (err) {
    // ✅ WRITE HERE 👇
    if (err.status === 429) {
      return res.status(429).json({
        error: "Image API quota exceeded. Try later."
      });
    }

    console.error("Image gen error:", err.message);
    res.status(500).json({ error: "Image generation failed" });
  }
});


/* ---------------- IMAGE → TEXT ---------------- */
app.post("/image-to-text", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Image file is required" });
  }

  try {
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString("base64");

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: "Describe this image" },
            {
  type: "input_image",
  image_url: `data:image/png;base64,${imageBuffer.toString("base64")}`
}

          ]
        }
      ]
    });

    const description =
      response.output?.[0]?.content?.[0]?.text || "No description generated";

    fs.unlinkSync(req.file.path);

    res.json({ description });

  } catch (err) {
    if (err.status === 429) {
      return res.status(429).json({
        error: "API limit exceeded. Try again later."
      });
    }

    console.error("Image-to-text error:", err.message);
    res.status(500).json({ error: "Image analysis failed" });
  }
});



app.listen(5000, () => console.log("Backend running on port 5000"));
