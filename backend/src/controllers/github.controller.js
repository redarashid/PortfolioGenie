import {
  analyzeGitHubProfile,
  getUserRepos,
} from "../services/github.service.js";
import GithubCache from "../models/githubCache.model.js";

function getUsername(req) {
  const username = req.query.username;
  if (typeof username !== "string" || !/^[a-z\d-]{1,39}$/i.test(username)) {
    const error = new Error("A valid GitHub username query parameter is required");
    error.statusCode = 400;
    throw error;
  }
  return username;
}

export const getReposController = async (req, res, next) => {
  try {
    const repos = await getUserRepos(getUsername(req));
    res.json({ success: true, data: repos });
  } catch (error) {
    next(error);
  }
};

export const getAnalysisController = async (req, res, next) => {
  try {
    const analysisData = await analyzeGitHubProfile(getUsername(req));
    const cachedProfile = await GithubCache.findOneAndUpdate(
      { username: analysisData.username },
      {
        username: analysisData.username,
        name: analysisData.name,
        currentBio: analysisData.currentBio,
        topLanguages: analysisData.topLanguages,
        topProjects: analysisData.topProjects,
        activitySummary: analysisData.activitySummary,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({
      success: true,
      data: cachedProfile,
    });
  } catch (error) {
    next(error);
  }
};
