import type { PortfolioDraft } from "../components/Portfolio/types";
import { apiRequest } from "./api";

interface PortfolioResponse {
  success: true;
  data: PortfolioDraft | null;
  updatedAt: string | null;
}

export interface PortfolioSnapshot {
  draft: PortfolioDraft | null;
  updatedAt: string | null;
}

export async function getPortfolio(): Promise<PortfolioSnapshot> {
  const response = await apiRequest<PortfolioResponse>("/portfolio");
  return {
    draft: response.data,
    updatedAt: response.updatedAt,
  };
}

export async function savePortfolio(
  data: PortfolioDraft,
): Promise<PortfolioDraft> {
  const response = await apiRequest<{
    success: true;
    data: PortfolioDraft;
  }>("/portfolio", {
    method: "PUT",
    body: JSON.stringify({ data }),
  });
  return response.data;
}