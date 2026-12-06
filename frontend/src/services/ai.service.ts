import { apiRequest, apiStream } from "./api";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ProjectCoverRequest {
  projectName: string;
  summary: string;
  description: string;
  language: string;
  skills: string[];
}

function optimizeProjectCover(imageSource: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!imageSource.startsWith("data:image/")) {
      reject(new Error("Gemini returned an invalid project cover image."));
      return;
    }

    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const width = 960;
      const height = 540;
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Unable to process the generated project cover."));
        return;
      }

      const sourceAspect = image.naturalWidth / image.naturalHeight;
      const targetAspect = width / height;
      let sourceX = 0;
      let sourceY = 0;
      let sourceWidth = image.naturalWidth;
      let sourceHeight = image.naturalHeight;

      if (sourceAspect > targetAspect) {
        sourceWidth = image.naturalHeight * targetAspect;
        sourceX = (image.naturalWidth - sourceWidth) / 2;
      } else {
        sourceHeight = image.naturalWidth / targetAspect;
        sourceY = (image.naturalHeight - sourceHeight) / 2;
      }

      try {
        context.drawImage(
          image,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          width,
          height,
        );
        const webpImage = canvas.toDataURL("image/webp", 0.78);
        resolve(
          webpImage.startsWith("data:image/webp;")
            ? webpImage
            : canvas.toDataURL("image/jpeg", 0.8),
        );
      } catch {
        reject(new Error("Unable to optimize the generated project cover."));
      }
    };
    image.onerror = () => {
      reject(new Error("Unable to load the generated project cover."));
    };
    image.src = imageSource;
  });
}

export async function generateProjectCover(
  input: ProjectCoverRequest,
): Promise<string> {
  const response = await apiRequest<{
    success: true;
    data: { image: string };
  }>("/ai/project-cover", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return optimizeProjectCover(response.data.image);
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