import type { PortfolioDraft } from "../components/Portfolio/types";
import { apiRequest } from "./api";

interface PortfolioResponse {
  success: true;
  data: PortfolioDraft | null;
}

export async function getPortfolio(): Promise<PortfolioDraft | null> {
  const response = await apiRequest<PortfolioResponse>("/portfolio");
  return response.data;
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