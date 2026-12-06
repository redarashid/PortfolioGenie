import { apiRequest, apiStream } from "./api";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function generateAiContent(
  task: "bio" | "project" | "assistant",
  content: string,
  history: ChatMessage[] = [],
): Promise<string> {
  const response = await apiRequest<{
    success: true;
    data: { content: string };
  }>("/ai/generate", {
    method: "POST",
    body: JSON.stringify({ task, content, history }),
  });
  return response.data.content;
}

export async function streamAiContent(
  task: "bio" | "project" | "assistant",
  content: string,
  history: ChatMessage[],
  onText: (chunk: string) => void,
): Promise<string> {
  let generatedContent = "";
  await apiStream(
    "/ai/chat/stream",
    { task, content, history },
    (chunk) => {
      generatedContent += chunk;
      onText(chunk);
    },
  );
  return generatedContent;
}