import Portfolio from "../models/portfolio.model.js";

const portfolioSections = [
  "personal",
  "about",
  "skills",
  "experiences",
  "education",
  "socialLinks",
];

function isValidPortfolio(data) {
  return (
    data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    portfolioSections.every((section) =>
      Object.prototype.hasOwnProperty.call(data, section)
    )
  );
}

export async function getPortfolio(req, res, next) {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.userId }).lean();
    return res.json({
      success: true,
      data: portfolio ? portfolio.data : null,
      updatedAt: portfolio?.updatedAt ?? null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function savePortfolio(req, res, next) {
  try {
    if (!isValidPortfolio(req.body.data)) {
      return res.status(400).json({
        success: false,
        error: {
          message: `Portfolio data must include: ${portfolioSections.join(", ")}`,
        },
      });
    }

    const portfolio = await Portfolio.findOneAndUpdate(
      { userId: req.userId },
      { data: req.body.data },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    return res.json({
      success: true,
      data: portfolio.data,
      updatedAt: portfolio.updatedAt,
    });
  } catch (error) {
    return next(error);
  }
}
