import axios from "axios";
import { Groq } from "groq-sdk";

const taskInstructions = {
  bio: "Write a concise, professional developer About Me bio using only the supplied facts. Do not invent achievements.",
  project:
    "Write a concise, professional 1–2 sentence portfolio summary using only the supplied facts. Return plain text only: no Markdown, headings, bullet points, URLs, repository names, language labels, or star counts. Do not invent features, outcomes, or metrics.",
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

function getGroqApiKey() {
  return process.env.GROQ_API_KEY?.trim() || process.env.XAI_API_KEY?.trim();
}

function getMessages(task, content, history) {
  return [
    { role: "system", content: taskInstructions[task] },
    ...history.map(({ role, content: messageContent }) => ({
      role,
      content: messageContent.trim(),
    })),
    { role: "user", content: content.trim() },
  ];
}

function validateRequest(task, content, history) {
  if (!Object.prototype.hasOwnProperty.call(taskInstructions, task)) {
    return "Task must be 'bio', 'project', or 'assistant'";
  }
  if (typeof content !== "string" || !content.trim() || content.length > 5000) {
    return "Content must be between 1 and 5000 characters";
  }
  if (
    !Array.isArray(history) ||
    history.length > 20 ||
    history.some(
      (message) =>
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > 5000
    )
  ) {
    return "History must contain up to 20 valid user or assistant messages";
  }
  return null;
}

function respondToGroqError(error, res) {
  const status = error.status;
  console.error("Groq AI request failed", {
    status: status || null,
    code: error.code || null,
  });

  if (status === 401 || status === 403) {
    return res.status(502).json({
      success: false,
      error: { message: "Groq rejected the API key. Check the key and account access." },
    });
  }
  if (status === 429) {
    return res.status(503).json({
      success: false,
      error: { message: "Groq rate limit or quota was reached. Please try again later." },
    });
  }
  if (status === 400 || status === 404) {
    return res.status(502).json({
      success: false,
      error: { message: "Groq rejected the request. Check the model settings." },
    });
  }
  return res.status(502).json({
    success: false,
    error: { message: "Groq is unavailable. Check the API key and try again." },
  });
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
  const { task, content, history = [] } = body;
  const validationError = validateRequest(task, content, history);
  if (validationError) {
    return res.status(400).json({
      success: false,
      error: { message: validationError },
    });
  }

  const providers = getAiProviders();
  const groqApiKey = getGroqApiKey();
  if (!groqApiKey && providers.length === 0) {
    return res.status(503).json({
      success: false,
      error: {
        message:
          "AI generation is not configured. Set GROQ_API_KEY (or XAI_API_KEY), GEMINI_API_KEY, or AI_API_KEY in backend/.env.",
      },
    });
  }

  if (groqApiKey) {
    try {
      const completion = await new Groq({ apiKey: groqApiKey }).chat.completions.create({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: getMessages(task, content, history),
        temperature: 1,
        max_completion_tokens: 2048,
        top_p: 1,
        reasoning_effort: "medium",
        stream: false,
      });
      const generatedContent = completion.choices[0]?.message?.content?.trim();
      if (generatedContent) {
        return res.json({ success: true, data: { content: generatedContent } });
      }
      throw new Error("Groq returned an empty response");
    } catch (error) {
      if (providers.length === 0) return respondToGroqError(error, res);
      console.warn("Groq failed; trying the next configured AI provider.");
    }
  }

  for (let index = 0; index < providers.length; index += 1) {
    const provider = providers[index];
    try {
      const response = await axios.post(
        provider.apiUrl,
        {
          model: provider.model,
          messages: getMessages(task, content, history),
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
      if (index < providers.length - 1) {
        console.warn(
          `${provider.name} failed with HTTP ${status || "no response"}; trying the next configured AI provider.`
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

export async function streamContent(req, res) {
  const body = req.body || {};
  const { task, content, history = [] } = body;
  const validationError = validateRequest(task, content, history);
  if (validationError) {
    return res.status(400).json({
      success: false,
      error: { message: validationError },
    });
  }

  const apiKey = getGroqApiKey();
  if (!apiKey) {
    return res.status(503).json({
      success: false,
      error: {
        message:
          "Chat streaming is not configured. Set GROQ_API_KEY (or XAI_API_KEY) in backend/.env.",
      },
    });
  }

  const abortController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abortController.abort();
  });

  try {
    const stream = await new Groq({ apiKey }).chat.completions.create(
      {
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: getMessages(task, content, history),
        temperature: 1,
        max_completion_tokens: 2048,
        top_p: 1,
        reasoning_effort: "medium",
        stream: true,
      },
      { signal: abortController.signal }
    );

    res.status(200).set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    let hasGeneratedText = false;
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (typeof text === "string" && text) {
        hasGeneratedText = true;
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }
    if (res.destroyed) return;
    if (!hasGeneratedText) {
      res.write(
        `data: ${JSON.stringify({ error: "Groq returned an empty response." })}\n\n`
      );
      return res.end();
    }
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    if (res.destroyed || abortController.signal.aborted) return;
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: "Groq stream was interrupted." })}\n\n`);
      return res.end();
    }
    return respondToGroqError(error, res);
  }
}
