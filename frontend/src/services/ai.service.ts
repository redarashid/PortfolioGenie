import { apiRequest } from "./api";

export async function generateAiContent(
  task: "bio" | "project" | "assistant",
  content: string,
): Promise<string> {
  const response = await apiRequest<{
    success: true;
    data: { content: string };
  }>("/ai/generate", {
    method: "POST",
    body: JSON.stringify({ task, content }),
  });
  return response.data.content;
}