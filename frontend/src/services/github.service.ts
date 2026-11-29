import { apiRequest } from "./api";

export interface GitHubRepository {
  id: number;
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
}

export interface GitHubAnalysis {
  username: string;
  name: string | null;
  currentBio: string | null;
  topLanguages: Array<{ language: string; count: number }>;
  topProjects: Array<{
    name: string;
    description: string | null;
    url: string;
    stargazerCount: number;
    primaryLanguage: { name: string | null };
  }>;
  activitySummary: {
    publicRepos: number;
    followers: number;
    following: number;
    totalRepos: number;
  };
}

export async function getGitHubRepos(
  username: string,
): Promise<GitHubRepository[]> {
  const response = await apiRequest<{
    success: true;
    data: GitHubRepository[];
  }>(`/github/repos?username=${encodeURIComponent(username)}`);
  return response.data;
}

export async function analyzeGitHubProfile(
  username: string,
): Promise<GitHubAnalysis> {
  const response = await apiRequest<{
    success: true;
    data: GitHubAnalysis;
  }>(`/github/analysis?username=${encodeURIComponent(username)}`);
  return response.data;
}