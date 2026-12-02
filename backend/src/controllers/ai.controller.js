import axios from "axios";

const taskInstructions = {
  bio: "Write a concise, professional developer About Me bio using only the supplied facts. Do not invent achievements.",
  project:
    "Rewrite the supplied project description as a clear, concise, SEO-friendly portfolio project summary. Do not invent features or metrics.",
  assistant:
    "Help a software developer improve portfolio content. Be concise, practical, and do not invent facts or achievements.",
};

function getAiProviders() {
  const providers = [];
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiApiKey) {
    providers.push({
      name: "Gemini",
      apiKey: geminiApiKey,
      apiUrl:
        process.env.GEMINI_API_URL ||
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      model: process.env.GEMINI_MODEL || "gemini-4-hydrogen",
    });
  }

  const openAiApiKey = process.env.AI_API_KEY?.trim();
  if (openAiApiKey) {
    providers.push({
      name: "OpenAI",
      apiKey: openAiApiKey,
      apiUrl:
        process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions",
      model: process.env.AI_MODEL || "gpt-4o-mini",
    });
  }

  return providers;
}

function respondToProviderError(error, provider, res) {
  const status = error.response?.status;
  const providerError = error.response?.data?.error;
  const rawProviderCode = providerError?.code || providerError?.type;
  const providerCode =
    typeof rawProviderCode === "string" &&
    /^[a-z0-9_-]{1,64}$/i.test(rawProviderCode)
      ? rawProviderCode.toLowerCase()
      : null;
  console.error("AI provider request failed", {
    provider: provider.name,
    status: status || null,
    code: error.code || null,
    providerCode,
  });

  if (status === 401 || status === 403) {
    return res.status(502).json({
      success: false,
      error: {
        message: `${provider.name} rejected the API key. Check the key and account access.`,
      },
    });
  }

  if (status === 429) {
    if (
      providerCode?.includes("quota") ||
      providerCode?.includes("insufficient") ||
      providerCode?.includes("resource_exhausted")
    ) {
      return res.status(503).json({
        success: false,
        error: {
          message: `${provider.name} API quota is exhausted. Check the provider's free-tier limits or billing, or configure another provider key.`,
        },
      });
    }

    if (providerCode?.includes("rate_limit")) {
      return res.status(503).json({
        success: false,
        error: {
          message: `${provider.name} request rate limit was reached. Wait briefly and try again, or configure another provider key.`,
        },
      });
    }

    return res.status(503).json({
      success: false,
      error: {
        message: `${provider.name} quota or rate limit was reached. Check billing or configure another provider key.`,
      },
    });
  }

  if (status === 400 || status === 404) {
    return res.status(502).json({
      success: false,
      error: {
        message: `${provider.name} rejected the request. Check the model and API URL settings.`,
      },
    });
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return res.status(504).json({
      success: false,
      error: {
        message: `${provider.name} timed out. Please try again.`,
      },
    });
  }

  return res.status(502).json({
    success: false,
    error: {
      message: `${provider.name} is unavailable. Check the API URL and try again.`,
    },
  });
}

export async function generateContent(req, res, next) {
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

  const providers = getAiProviders();
  if (providers.length === 0) {
    return res.status(503).json({
      success: false,
      error: {
        message:
          "AI generation is not configured. Set GEMINI_API_KEY or AI_API_KEY in backend/.env.",
      },
    });
  }

  for (let index = 0; index < providers.length; index += 1) {
    const provider = providers[index];
    try {
      const response = await axios.post(
        provider.apiUrl,
        {
          model: provider.model,
          messages: [
            { role: "system", content: taskInstructions[task] },
            { role: "user", content: content.trim() },
          ],
          temperature: 0.6,
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${provider.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      const generatedContent =
        response.data.choices?.[0]?.message?.content?.trim();
      if (!generatedContent) {
        return res.status(502).json({
          success: false,
          error: { message: "The AI provider returned an empty response" },
        });
      }

      return res.json({ success: true, data: { content: generatedContent } });
    } catch (error) {
      if (!axios.isAxiosError(error)) return next(error);

      const status = error.response?.status;
      if (
        (status === 429 || (status >= 500 && status < 600)) &&
        index < providers.length - 1
      ) {
        console.warn(
          `${provider.name} returned HTTP ${status}; trying the next configured AI provider.`
        );
        continue;
      }

      return respondToProviderError(error, provider, res);
    }
  }

  return res.status(503).json({
    success: false,
    error: { message: "No configured AI provider could handle the request." },
  });
}
