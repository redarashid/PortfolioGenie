import axios from "axios";

const taskInstructions = {
  bio: "Write a concise, professional developer About Me bio using only the supplied facts. Do not invent achievements.",
  project:
    "Rewrite the supplied project description as a clear, concise, SEO-friendly portfolio project summary. Do not invent features or metrics.",
  assistant:
    "Help a software developer improve portfolio content. Be concise, practical, and do not invent facts or achievements.",
};

export async function generateContent(req, res, next) {
  try {
    const body = req.body || {};
    const { task, content } = body;
    if (!Object.prototype.hasOwnProperty.call(taskInstructions, task)) {
      return res.status(400).json({
        success: false,
        error: {
          message: "Task must be 'bio', 'project', or 'assistant'",
        },
      });
    }
    if (typeof content !== "string" || !content.trim() || content.length > 5000) {
      return res.status(400).json({
        success: false,
        error: { message: "Content must be between 1 and 5000 characters" },
      });
    }
    if (!process.env.AI_API_KEY) {
      return res.status(503).json({
        success: false,
        error: { message: "AI generation is not configured on this server" },
      });
    }

    const response = await axios.post(
      process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions",
      {
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: taskInstructions[task] },
          { role: "user", content: content.trim() },
        ],
        temperature: 0.6,
        max_tokens: 500,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    const generatedContent = response.data.choices?.[0]?.message?.content?.trim();
    if (!generatedContent) {
      return res.status(502).json({
        success: false,
        error: { message: "The AI provider returned an empty response" },
      });
    }

    return res.json({ success: true, data: { content: generatedContent } });
  } catch (error) {
    return next(error);
  }
}
