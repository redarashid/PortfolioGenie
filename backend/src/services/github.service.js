import axios from "axios";

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
};

export const getUserRepos = async (username) => {
  const response = await axios.get(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos`,
    {
      headers: githubHeaders,
      params: {
        sort: "updated",
        per_page: 50,
        type: "owner",
      },
    }
  );
  return response.data.map((repo) => ({
    id: repo.id,
    name: repo.name,
    description: repo.description,
    url: repo.html_url,
    homepage: repo.homepage,
    language: repo.language,
    stargazersCount: repo.stargazers_count,
    forksCount: repo.forks_count,
    updatedAt: repo.updated_at,
  }));
};

export const analyzeGitHubProfile = async (username) => {
  const [userResponse, repos] = await Promise.all([
    axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers: githubHeaders,
    }),
    getUserRepos(username),
  ]);

  const languageCounts = new Map();
  repos.forEach((repo) => {
    if (repo.language) {
      languageCounts.set(
        repo.language,
        (languageCounts.get(repo.language) || 0) + 1
      );
    }
  });

  const topLanguages = [...languageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language, count]) => ({ language, count }));

  const topProjects = [...repos]
    .sort((a, b) => b.stargazersCount - a.stargazersCount)
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.url,
      stargazerCount: repo.stargazersCount,
      primaryLanguage: { name: repo.language },
    }));

  const activitySummary = {
    publicRepos: userResponse.data.public_repos,
    followers: userResponse.data.followers,
    following: userResponse.data.following,
    totalRepos: repos.length,
  };

  return {
    username: userResponse.data.login,
    name: userResponse.data.name,
    currentBio: userResponse.data.bio,
    topLanguages,
    topProjects,
    activitySummary,
  };
};
