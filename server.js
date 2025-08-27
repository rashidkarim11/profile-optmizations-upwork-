const express = require("express");
const cors = require("cors");
const fs = require("fs-extra");
const path = require("path");
const AIService = require("./ai-service");
const config = require("./config");

const app = express();
const PORT = config.server.port;

// Initialize AI service
const aiService = new AIService();

// Middleware
app.use(cors());
app.use(express.json());

// Data file path
const jobsFile = path.join(__dirname, "jobs.json");

// Initialize jobs.json if it doesn't exist
async function initializeJobsFile() {
  try {
    const exists = await fs.pathExists(jobsFile);
    if (!exists) {
      await fs.writeJson(jobsFile, []);
    }
  } catch (error) {
    console.error("Error initializing jobs file:", error);
  }
}

// Read jobs from file
async function readJobs() {
  try {
    const data = await fs.readJson(jobsFile);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error reading jobs:", error);
    return [];
  }
}

// Write jobs to file
async function writeJobs(jobs) {
  try {
    await fs.writeJson(jobsFile, jobs, { spaces: 2 });
    return true;
  } catch (error) {
    console.error("Error writing jobs:", error);
    return false;
  }
}

// Simple text processing functions
function cleanText(text) {
  // Add null/undefined check
  if (!text || typeof text !== "string") {
    return "";
  }

  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractKeywords(text) {
  // Add null/undefined check
  if (!text || typeof text !== "string") {
    return [];
  }

  const words = cleanText(text).split(" ");
  const stopwords = new Set([
    "the",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "by",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "being",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "must",
    "can",
    "this",
    "that",
    "these",
    "those",
    "i",
    "you",
    "he",
    "she",
    "it",
    "we",
    "they",
    "me",
    "him",
    "her",
    "us",
    "them",
    "my",
    "your",
    "his",
    "her",
    "its",
    "our",
    "their",
    "mine",
    "yours",
    "hers",
    "ours",
    "theirs",
  ]);

  return words.filter(
    (word) => word.length > 2 && !stopwords.has(word) && !/^\d+$/.test(word)
  );
}

// API Routes

// Get all jobs
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await readJobs();
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch jobs" });
  }
});

// Add a new job
app.post("/api/jobs", async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ error: "Title and description are required" });
    }

    const jobs = await readJobs();
    const newJob = { title, description };
    jobs.push(newJob);

    const success = await writeJobs(jobs);
    if (success) {
      res.status(201).json(newJob);
    } else {
      res.status(500).json({ error: "Failed to save job" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to add job" });
  }
});

// Clear all jobs
app.delete("/api/jobs", async (req, res) => {
  try {
    const success = await writeJobs([]);
    if (success) {
      res.json({ message: "All jobs cleared successfully" });
    } else {
      res.status(500).json({ error: "Failed to clear jobs" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to clear jobs" });
  }
});

// Update jobs (used for deleting individual jobs)
app.put("/api/jobs/update", async (req, res) => {
  try {
    const updatedJobs = req.body;
    if (!Array.isArray(updatedJobs)) {
      return res.status(400).json({ error: "Jobs must be an array" });
    }

    const success = await writeJobs(updatedJobs);
    if (success) {
      res.json({ message: "Jobs updated successfully" });
    } else {
      res.status(500).json({ error: "Failed to update jobs" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to update jobs" });
  }
});

// Enhanced keyword analysis with AI-like insights
app.get("/api/analyze", async (req, res) => {
  try {
    const jobs = await readJobs();

    if (jobs.length === 0) {
      return res.json({
        keywords: {},
        aiInsights: {},
        recommendations: [],
        entities: {},
      });
    }

    // Validate job objects and filter out invalid ones
    const validJobs = jobs.filter(
      (job) =>
        job &&
        typeof job === "object" &&
        job.title &&
        job.description &&
        typeof job.title === "string" &&
        typeof job.description === "string"
    );

    if (validJobs.length === 0) {
      return res.json({
        keywords: {},
        aiInsights: {},
        recommendations: [],
        entities: {},
      });
    }

    // Process all job descriptions
    const keywordCount = {};
    const allText = validJobs.map((job) => job.description).join(" ");
    const allKeywords = extractKeywords(allText);

    // Count keyword frequency
    allKeywords.forEach((word) => {
      keywordCount[word] = (keywordCount[word] || 0) + 1;
    });

    // Extract entities using pattern matching
    const entities = {
      skills: extractSkills(validJobs),
      technologies: extractTechnologies(validJobs),
      experience: extractExperienceLevels(validJobs),
      industries: extractIndustries(validJobs),
    };

    // Generate AI-like insights
    const aiInsights = {
      totalJobs: validJobs.length,
      averageDescriptionLength: Math.round(allText.length / validJobs.length),
      mostCommonRole: getMostCommonRole(validJobs),
      skillGaps: analyzeSkillGaps(validJobs),
      trendingTechnologies: getTrendingTechnologies(keywordCount, validJobs),
      industryFocus: getIndustryFocus(validJobs),
    };

    // Generate recommendations
    const recommendations = generateRecommendations(
      validJobs,
      keywordCount,
      aiInsights
    );

    // Sort keywords by frequency
    const sortedKeywords = Object.entries(keywordCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 50)
      .reduce((r, [k, v]) => ({ ...r, [k]: v }), {});

    res.json({
      keywords: sortedKeywords,
      aiInsights,
      recommendations,
      entities,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "Failed to analyze keywords" });
  }
});

// AI-powered job analysis endpoint
app.post("/api/analyze-job-ai", async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ error: "Title and description are required" });
    }

    if (!aiService.isConfigured()) {
      return res.status(400).json({
        error:
          "OpenAI API not configured. Please set your API key in config.js",
      });
    }

    const aiAnalysis = await aiService.analyzeJobWithAI(title, description);

    res.json({
      success: true,
      analysis: {
        ...aiAnalysis,
        optimization: normalizeOptimization(aiAnalysis?.optimization),
      },
      message: "Job analyzed successfully with AI",
    });
  } catch (error) {
    console.error("AI analysis error:", error);
    res.status(500).json({
      error: "Failed to analyze job with AI",
      details: error.message,
    });
  }
});

// AI-powered job optimization endpoint
app.post("/api/optimize-job-ai", async (req, res) => {
  try {
    const { title, description, targetAudience } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ error: "Title and description are required" });
    }

    if (!aiService.isConfigured()) {
      return res.status(400).json({
        error:
          "OpenAI API not configured. Please set your API key in config.js",
      });
    }

    const optimization = await aiService.optimizeJobDescription(
      title,
      description,
      targetAudience || "developers"
    );

    res.json({
      success: true,
      optimization: normalizeOptimization(optimization),
      message: "Job optimized successfully with AI",
    });
  } catch (error) {
    console.error("AI optimization error:", error);
    res.status(500).json({
      error: "Failed to optimize job with AI",
      details: error.message,
    });
  }
});

// AI-powered market insights endpoint
app.get("/api/market-insights-ai", async (req, res) => {
  try {
    const jobs = await readJobs();

    if (jobs.length === 0) {
      return res.json({
        message: "No jobs available for market analysis",
        insights: {},
      });
    }

    if (!aiService.isConfigured()) {
      return res.status(400).json({
        error:
          "OpenAI API not configured. Please set your API key in config.js",
      });
    }

    const marketInsights = await aiService.generateMarketInsights(jobs);

    // normalize fields to arrays where appropriate
    const normalizeArray = (value) => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      if (typeof value === "string") return [value];
      if (value.items && Array.isArray(value.items)) return value.items;
      if (value.tips && Array.isArray(value.tips)) return value.tips;
      if (value.list && Array.isArray(value.list)) return value.list;
      const arrays = Object.values(value).filter(Array.isArray);
      return arrays.flat();
    };

    res.json({
      success: true,
      insights: {
        ...marketInsights,
        jobSeekerTips: normalizeArray(marketInsights?.jobSeekerTips),
      },
      message: "Market insights generated successfully with AI",
    });
  } catch (error) {
    console.error("AI market insights error:", error);
    res.status(500).json({
      error: "Failed to generate market insights with AI",
      details: error.message,
    });
  }
});

// AI-powered skills extraction endpoint
app.post("/api/extract-skills-ai", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text content is required" });
    }

    if (!aiService.isConfigured()) {
      return res.status(400).json({
        error:
          "OpenAI API not configured. Please set your API key in config.js",
      });
    }

    const skills = await aiService.extractSkillsWithAI(text);

    res.json({
      success: true,
      skills,
      message: "Skills extracted successfully with AI",
    });
  } catch (error) {
    console.error("AI skills extraction error:", error);
    res.status(500).json({
      error: "Failed to extract skills with AI",
      details: error.message,
    });
  }
});

// Check AI service status
app.get("/api/ai-status", (req, res) => {
  const status = {
    configured: aiService.isConfigured(),
    model: config.openai.model,
    features: {
      jobAnalysis: config.ai.enableAdvancedAnalysis,
      jobOptimization: config.ai.enableJobOptimization,
      skillMatching: config.ai.enableSkillMatching,
      marketInsights: config.ai.enableMarketInsights,
    },
  };

  res.json(status);
});

// Helper functions for entity extraction
function extractSkills(jobs) {
  if (!Array.isArray(jobs) || jobs.length === 0) {
    return [];
  }

  const skillPatterns = [
    /(?:experience|knowledge|proficiency|expertise|skills?|abilities?)\s+(?:in|with|of)\s+(\w+)/gi,
    /(\w+)\s+(?:developer|engineer|specialist|analyst|manager)/gi,
    /(?:strong|excellent|good)\s+(\w+)/gi,
  ];

  const skills = new Set();
  jobs.forEach((job) => {
    if (!job || !job.description || typeof job.description !== "string") {
      return;
    }
    const text = job.description.toLowerCase();
    skillPatterns.forEach((pattern) => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 2) {
          skills.add(match[1]);
        }
      }
    });
  });

  return Array.from(skills).slice(0, 15);
}

function extractTechnologies(jobs) {
  if (!Array.isArray(jobs) || jobs.length === 0) {
    return [];
  }

  const techKeywords = [
    "react",
    "angular",
    "vue",
    "node",
    "python",
    "java",
    "javascript",
    "typescript",
    "aws",
    "azure",
    "docker",
    "kubernetes",
    "sql",
    "mongodb",
    "redis",
    "git",
    "html",
    "css",
    "php",
    "c#",
    "ruby",
    "go",
    "rust",
    "swift",
    "kotlin",
  ];

  const found = new Set();
  jobs.forEach((job) => {
    if (!job || !job.description || typeof job.description !== "string") {
      return;
    }
    const text = job.description.toLowerCase();
    techKeywords.forEach((tech) => {
      if (text.includes(tech)) {
        found.add(tech);
      }
    });
  });

  return Array.from(found);
}

function extractExperienceLevels(jobs) {
  const levels = [
    "senior",
    "junior",
    "mid",
    "lead",
    "principal",
    "architect",
    "entry",
    "experienced",
  ];
  const found = new Set();

  jobs.forEach((job) => {
    const text = job.title.toLowerCase() + " " + job.description.toLowerCase();
    levels.forEach((level) => {
      if (text.includes(level)) {
        found.add(level);
      }
    });
  });

  return Array.from(found);
}

function extractIndustries(jobs) {
  const industries = [
    "tech",
    "finance",
    "healthcare",
    "education",
    "retail",
    "manufacturing",
    "consulting",
  ];
  const found = new Set();

  jobs.forEach((job) => {
    const text = job.description.toLowerCase();
    industries.forEach((industry) => {
      if (text.includes(industry)) {
        found.add(industry);
      }
    });
  });

  return Array.from(found);
}

function getMostCommonRole(jobs) {
  const roles = [
    "developer",
    "engineer",
    "specialist",
    "analyst",
    "manager",
    "designer",
    "consultant",
  ];
  const roleCount = {};

  jobs.forEach((job) => {
    const text = (job.title + " " + job.description).toLowerCase();
    roles.forEach((role) => {
      if (text.includes(role)) {
        roleCount[role] = (roleCount[role] || 0) + 1;
      }
    });
  });

  const sorted = Object.entries(roleCount).sort(([, a], [, b]) => b - a);
  return sorted[0]?.[0] || "professional";
}

function analyzeSkillGaps(jobs) {
  const skills = extractSkills(jobs);
  return {
    totalSkills: skills.length,
    mostRequired: skills.slice(0, 5),
  };
}

function getTrendingTechnologies(keywordCount, jobs) {
  const techKeywords = extractTechnologies(jobs);
  return techKeywords
    .map((tech) => ({
      technology: tech,
      frequency: keywordCount[tech] || 0,
    }))
    .sort((a, b) => b.frequency - a.frequency);
}

function getIndustryFocus(jobs) {
  const industries = extractIndustries(jobs);
  return industries
    .map((industry) => ({
      industry,
      count: jobs.filter((job) =>
        job.description.toLowerCase().includes(industry)
      ).length,
    }))
    .sort((a, b) => b.count - a.count);
}

function generateRecommendations(jobs, keywordCount, insights) {
  const recommendations = [];

  if (insights.averageDescriptionLength < 200) {
    recommendations.push({
      type: "optimization",
      message:
        "Consider adding more detailed job descriptions for better candidate matching",
      priority: "medium",
    });
  }

  if (insights.skillGaps.totalSkills < 5) {
    recommendations.push({
      type: "skills",
      message:
        "Diversify skill requirements to attract a broader candidate pool",
      priority: "high",
    });
  }

  const topTech = insights.trendingTechnologies?.slice(0, 3) || [];
  if (topTech.length > 0) {
    recommendations.push({
      type: "trends",
      message: `Focus on trending technologies: ${topTech
        .map((t) => t.technology)
        .join(", ")}`,
      priority: "medium",
    });
  }

  if (insights.industryFocus && insights.industryFocus.length > 0) {
    const topIndustry = insights.industryFocus[0];
    recommendations.push({
      type: "industry",
      message: `Your job postings show focus on ${topIndustry.industry} sector`,
      priority: "low",
    });
  }

  return recommendations;
}

// Normalize various AI response shapes to an array of items
function normalizeOptimization(optimization) {
  if (!optimization) return [];
  if (Array.isArray(optimization)) return optimization;
  if (typeof optimization === "string") return [optimization];
  if (optimization.items && Array.isArray(optimization.items))
    return optimization.items;
  if (optimization.suggestions && Array.isArray(optimization.suggestions))
    return optimization.suggestions;
  if (
    optimization.recommendations &&
    Array.isArray(optimization.recommendations)
  )
    return optimization.recommendations;
  if (optimization.steps && Array.isArray(optimization.steps))
    return optimization.steps;
  const arrays = Object.values(optimization).filter((v) => Array.isArray(v));
  return arrays.flat();
}

app.get("/api/profile-insights", async (req, res) => {
  try {
    const jobs = await readJobs();
    if (!Array.isArray(jobs) || jobs.length === 0) {
      return res.json({
        success: true,
        headline: [],
        overviewBullets: [],
        skillTags: [],
        portfolioIdeas: [],
        proposalTemplate: "",
      });
    }

    const validJobs = jobs.filter(
      (j) =>
        j && typeof j.title === "string" && typeof j.description === "string"
    );

    const allText = (
      validJobs.map((j) => `${j.title} ${j.description}`).join(" ") || ""
    ).toLowerCase();

    // Extract skill tags and technologies using existing helpers
    const skillTags = Array.from(
      new Set([
        ...extractSkills(validJobs),
        ...extractTechnologies(validJobs),
        ...extractExperienceLevels(validJobs),
      ])
    )
      .filter(Boolean)
      .slice(0, 25);

    // Headline suggestions based on common roles/tech
    const commonRole = getMostCommonRole(validJobs);
    const topTech =
      getTrendingTechnologies({}, validJobs)[0]?.technology || "React";
    const headline = [
      `${
        commonRole
          ? commonRole.charAt(0).toUpperCase() + commonRole.slice(1)
          : "Software Developer"
      } | ${topTech} | Clean, Reliable, On-Time Delivery`,
      `${topTech} ${
        commonRole || "Developer"
      } | Fast Turnaround | Clear Communication`,
      `${
        commonRole || "Full-Stack Developer"
      } | ${topTech} | Scalable & Maintainable Code`,
    ];

    // Overview bullets focused on client value
    const overviewBullets = [
      "Translate vague requirements into clear, deliverable milestones",
      "Ship production-ready code with tests, documentation, and CI-friendly structure",
      "Unblock projects quickly: clear updates, async-friendly communication",
      "Performance-first mindset: profiling, caching, and sensible optimizations",
      "Developer experience: clean architecture, readable code, and maintainability",
    ];

    // Portfolio ideas derived from recurring needs
    const portfolioIdeas = [
      "Mini SaaS dashboard (auth, CRUD, charts, responsive UI)",
      "API-first microservice with caching and rate-limiting",
      "Job board or marketplace prototype with search & filters",
      "Stripe-powered checkout + webhook processing",
      "CI/CD pipeline demo with automated tests and preview builds",
    ];

    // Proposal template tailored to extracted context
    const primaryIndustry = getIndustryFocus(validJobs)[0]?.industry || "tech";
    const proposalTemplate = `Hi there!\n\nI've helped ${primaryIndustry} clients ship ${topTech}-based features quickly and reliably. Based on your description, here's how I'd approach it:\n\n1) Clarify scope into 2-3 milestones (demoable each week)\n2) Implement core features with clean, testable code\n3) Add polish: performance tweaks, accessibility, mobile responsiveness\n4) Handover: documentation, quick Loom walkthrough, and support window\n\nStack: ${topTech} + best-practice tooling. Communication: async-friendly, daily updates if needed.\n\nHappy to do a quick call or start with a small paid test task.\n\nBest,\nYour Name`;

    res.json({
      success: true,
      headline,
      overviewBullets,
      skillTags,
      portfolioIdeas,
      proposalTemplate,
    });
  } catch (error) {
    console.error("Profile insights error:", error);
    res.status(500).json({ error: "Failed to generate profile insights" });
  }
});

// Initialize the app
initializeJobsFile().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
