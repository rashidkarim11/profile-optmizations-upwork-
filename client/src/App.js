import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [keywords, setKeywords] = useState({});
  const [aiInsights, setAiInsights] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [entities, setEntities] = useState({});
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // New AI-related state
  const [aiStatus, setAiStatus] = useState({ configured: false });
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiOptimization, setAiOptimization] = useState(null);
  const [marketInsights, setMarketInsights] = useState(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [showAiFeatures, setShowAiFeatures] = useState(false);

  // Profile insights state
  const [profileInsights, setProfileInsights] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  // Fetch jobs on component mount
  useEffect(() => {
    fetchJobs();
    checkAIStatus();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch("/api/jobs");
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      });

      if (response.ok) {
        setTitle("");
        setDescription("");
        fetchJobs();
      }
    } catch (error) {
      console.error("Error adding job:", error);
    }
  };

  const clearAllJobs = async () => {
    if (window.confirm("Are you sure you want to clear all jobs?")) {
      try {
        const response = await fetch("/api/jobs", {
          method: "DELETE",
        });

        if (response.ok) {
          setJobs([]);
          setKeywords({});
          setAiInsights({});
          setRecommendations([]);
          setEntities({});
          setShowAnalysis(false);
        }
      } catch (error) {
        console.error("Error clearing jobs:", error);
      }
    }
  };

  const deleteJob = async (index) => {
    if (window.confirm("Are you sure you want to delete this job?")) {
      try {
        const updatedJobs = jobs.filter((_, i) => i !== index);
        const response = await fetch("/api/jobs/update", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedJobs),
        });

        if (response.ok) {
          setJobs(updatedJobs);
          // Clear analysis if no jobs left
          if (updatedJobs.length === 0) {
            setKeywords({});
            setAiInsights({});
            setRecommendations([]);
            setEntities({});
            setShowAnalysis(false);
          }
        }
      } catch (error) {
        console.error("Error deleting job:", error);
      }
    }
  };

  const analyzeKeywords = async () => {
    if (jobs.length === 0) {
      alert("No jobs to analyze!");
      return;
    }

    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/analyze");
      const data = await response.json();
      setKeywords(data.keywords);
      setAiInsights(data.aiInsights || {});
      setRecommendations(data.recommendations || []);
      setEntities(data.entities || {});
      setShowAnalysis(true);
    } catch (error) {
      console.error("Error analyzing keywords:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // AI-powered job analysis
  const analyzeJobWithAI = async (jobTitle, jobDescription) => {
    setIsAiAnalyzing(true);
    try {
      const response = await fetch("/api/analyze-job-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: jobTitle, description: jobDescription }),
      });
      const data = await response.json();
      if (data.success) {
        setAiAnalysis(data.analysis);
        setShowAiFeatures(true);
      } else {
        alert("AI analysis failed: " + data.error);
      }
    } catch (error) {
      console.error("Error analyzing job with AI:", error);
      alert("Failed to analyze job with AI");
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // AI-powered job optimization
  const optimizeJobWithAI = async (jobTitle, jobDescription) => {
    setIsOptimizing(true);
    try {
      const response = await fetch("/api/optimize-job-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: jobTitle,
          description: jobDescription,
          targetAudience: "developers",
        }),
      });
      const data = await response.json();
      if (data.success) {
        setAiOptimization(data.optimization);
        setShowAiFeatures(true);
      } else {
        alert("AI optimization failed: " + data.error);
      }
    } catch (error) {
      console.error("Error optimizing job with AI:", error);
      alert("Failed to optimize job with AI");
    } finally {
      setIsOptimizing(false);
    }
  };

  // Generate market insights with AI
  const generateMarketInsights = async () => {
    if (jobs.length === 0) {
      alert("No jobs to analyze for market insights!");
      return;
    }

    setIsGeneratingInsights(true);
    try {
      const response = await fetch("/api/market-insights-ai");
      const data = await response.json();
      if (data.success) {
        setMarketInsights(data.insights);
        setShowAiFeatures(true);
      } else {
        alert("Market insights generation failed: " + data.error);
      }
    } catch (error) {
      console.error("Error generating market insights:", error);
      alert("Failed to generate market insights");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // Check AI service status
  const checkAIStatus = async () => {
    try {
      const response = await fetch("/api/ai-status");
      const data = await response.json();
      setAiStatus(data);
    } catch (error) {
      console.error("Error checking AI status:", error);
    }
  };

  const getProfileInsights = async () => {
    setIsProfileLoading(true);
    try {
      const res = await fetch("/api/profile-insights");
      const data = await res.json();
      setProfileInsights(data);
    } catch (e) {
      console.error("Error fetching profile insights:", e);
    } finally {
      setIsProfileLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
          Job Post Manager
        </h1>

        {/* AI Status Indicator */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">
                🤖 AI Assistant Status
              </h2>
              <p className="text-gray-600">
                {aiStatus.configured
                  ? "ChatGPT integration is active and ready to enhance your job analysis!"
                  : "ChatGPT integration is not configured. Set your OpenAI API key to unlock AI features."}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  aiStatus.configured ? "bg-green-500" : "bg-red-500"
                }`}
              ></div>
              <span
                className={`text-sm font-medium ${
                  aiStatus.configured ? "text-green-600" : "text-red-600"
                }`}
              >
                {aiStatus.configured ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          {!aiStatus.configured && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <h3 className="font-semibold text-yellow-800 mb-2">
                Setup Instructions:
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-700">
                <li>
                  Get your OpenAI API key from{" "}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    OpenAI Platform
                  </a>
                </li>
                <li>
                  Edit the{" "}
                  <code className="bg-yellow-100 px-1 rounded">config.js</code>{" "}
                  file in your server directory
                </li>
                <li>
                  Replace{" "}
                  <code className="bg-yellow-100 px-1 rounded">
                    'your_openai_api_key_here'
                  </code>{" "}
                  with your actual API key
                </li>
                <li>Restart your server</li>
              </ol>
            </div>
          )}
        </div>

        {/* Job Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Add New Job
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Job Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter job title"
                required
              />
            </div>
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Job Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter job description"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Save Job
            </button>
          </form>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={analyzeKeywords}
            disabled={isAnalyzing || jobs.length === 0}
            className="bg-green-600 text-white py-2 px-6 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? "Analyzing..." : "Keyword Analysis"}
          </button>

          {/* AI-powered buttons */}
          {aiStatus.configured && (
            <>
              <button
                onClick={() =>
                  jobs.length > 0 &&
                  analyzeJobWithAI(jobs[0].title, jobs[0].description)
                }
                disabled={isAiAnalyzing || jobs.length === 0}
                className="bg-purple-600 text-white py-2 px-6 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAiAnalyzing ? "AI Analyzing..." : "🤖 AI Job Analysis"}
              </button>

              <button
                onClick={() =>
                  jobs.length > 0 &&
                  optimizeJobWithAI(jobs[0].title, jobs[0].description)
                }
                disabled={isOptimizing || jobs.length === 0}
                className="bg-indigo-600 text-white py-2 px-6 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isOptimizing ? "AI Optimizing..." : "🚀 AI Job Optimization"}
              </button>

              <button
                onClick={generateMarketInsights}
                disabled={isGeneratingInsights || jobs.length === 0}
                className="bg-teal-600 text-white py-2 px-6 rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeneratingInsights
                  ? "Generating..."
                  : "📊 AI Market Insights"}
              </button>

              <button
                onClick={getProfileInsights}
                disabled={isProfileLoading || jobs.length === 0}
                className="bg-pink-600 text-white py-2 px-6 rounded-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProfileLoading ? "Creating..." : "💼 Profile Optimization"}
              </button>
            </>
          )}

          <button
            onClick={clearAllJobs}
            disabled={jobs.length === 0}
            className="bg-red-600 text-white py-2 px-6 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear All
          </button>
        </div>

        {profileInsights && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
              💼 Profile Optimization (Developer-focused)
            </h2>

            {/* Headline suggestions */}
            {Array.isArray(profileInsights.headline) &&
              profileInsights.headline.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Headline Ideas
                  </h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {profileInsights.headline.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Overview bullets */}
            {Array.isArray(profileInsights.overviewBullets) &&
              profileInsights.overviewBullets.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Overview Bullets
                  </h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {profileInsights.overviewBullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Skill tags */}
            {Array.isArray(profileInsights.skillTags) &&
              profileInsights.skillTags.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Suggested Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {profileInsights.skillTags.map((s, idx) => (
                      <span
                        key={idx}
                        className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {/* Portfolio ideas */}
            {Array.isArray(profileInsights.portfolioIdeas) &&
              profileInsights.portfolioIdeas.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Portfolio Ideas
                  </h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {profileInsights.portfolioIdeas.map((p, idx) => (
                      <li key={idx}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Proposal template */}
            {profileInsights.proposalTemplate && (
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">
                  Proposal Template
                </h3>
                <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded border border-gray-200 text-gray-700">
                  {profileInsights.proposalTemplate}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* AI-Powered Analysis Results */}
        {showAiFeatures && (
          <div className="space-y-6 mb-8">
            {/* AI Job Analysis Results */}
            {aiAnalysis && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  🤖 AI Job Analysis Results
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-blue-800">
                        Experience Level
                      </h3>
                      <p className="text-lg font-medium text-blue-600">
                        {aiAnalysis.experienceLevel || "Not specified"}
                      </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-green-800">
                        Salary Range
                      </h3>
                      <p className="text-lg font-medium text-green-600">
                        {aiAnalysis.salaryRange || "Not specified"}
                      </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-purple-800">
                        Market Demand
                      </h3>
                      <p className="text-lg font-medium text-purple-600">
                        {aiAnalysis.marketDemand || "Not specified"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-yellow-800">
                        Key Skills
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(aiAnalysis.skills || [])
                          .slice(0, 8)
                          .map((skill, index) => (
                            <span
                              key={index}
                              className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                      </div>
                    </div>
                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-indigo-800">
                        Related Titles
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(aiAnalysis.relatedTitles || [])
                          .slice(0, 5)
                          .map((title, index) => (
                            <span
                              key={index}
                              className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                            >
                              {title}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
                {aiAnalysis.optimization &&
                  aiAnalysis.optimization.length > 0 && (
                    <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        AI Suggestions
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                        {aiAnalysis.optimization.map((suggestion, index) => (
                          <li key={index}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            )}

            {/* AI Job Optimization Results */}
            {aiOptimization && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  🚀 AI Job Optimization Results
                </h2>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Original Title
                      </h3>
                      <p className="text-gray-600 bg-gray-50 p-3 rounded-md">
                        {jobs[0]?.title || "N/A"}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Optimized Title
                      </h3>
                      <p className="text-green-600 bg-green-50 p-3 rounded-md font-medium">
                        {aiOptimization.optimizedTitle || "N/A"}
                      </p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Optimized Description
                    </h3>
                    <div className="bg-green-50 p-4 rounded-md">
                      <p className="text-gray-700 leading-relaxed">
                        {aiOptimization.optimizedDescription || "N/A"}
                      </p>
                    </div>
                  </div>
                  {aiOptimization.improvements &&
                    aiOptimization.improvements.length > 0 && (
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-blue-800 mb-2">
                          Key Improvements Made
                        </h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
                          {aiOptimization.improvements.map(
                            (improvement, index) => (
                              <li key={index}>{improvement}</li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* AI Market Insights Results */}
            {marketInsights && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  📊 AI Market Insights
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-blue-800">
                        Trending Skills
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(marketInsights.trendingSkills || [])
                          .slice(0, 6)
                          .map((skill, index) => (
                            <span
                              key={index}
                              className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-green-800">
                        Market Trends
                      </h3>
                      <p className="text-sm text-green-700 mt-2">
                        {marketInsights.marketTrends ||
                          "Analysis not available"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-purple-800">
                        Salary Insights
                      </h3>
                      <p className="text-sm text-purple-700 mt-2">
                        {marketInsights.salaryInsights ||
                          "Analysis not available"}
                      </p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-yellow-800">
                        Job Seeker Tips
                      </h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {(Array.isArray(marketInsights?.jobSeekerTips)
                          ? marketInsights.jobSeekerTips
                          : marketInsights?.jobSeekerTips
                          ? Object.values(marketInsights.jobSeekerTips).flat()
                          : []
                        )
                          .slice(0, 3)
                          .map((tip, index) => (
                            <span
                              key={index}
                              className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                            >
                              {tip}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI-Powered Analysis Results */}
        {showAnalysis && (
          <div className="space-y-6 mb-8">
            {/* AI Insights Dashboard */}
            {Object.keys(aiInsights).length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  🤖 AI Insights Dashboard
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-blue-800">Total Jobs</h3>
                    <p className="text-2xl font-bold text-blue-600">
                      {aiInsights.totalJobs}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-green-800">
                      Avg Description Length
                    </h3>
                    <p className="text-2xl font-bold text-green-600">
                      {aiInsights.averageDescriptionLength} chars
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-purple-800">
                      Most Common Role
                    </h3>
                    <p className="text-2xl font-bold text-purple-600 capitalize">
                      {aiInsights.mostCommonRole}
                    </p>
                  </div>
                  {aiInsights.skillGaps && (
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h3 className="font-semibold text-yellow-800">
                        Skills Identified
                      </h3>
                      <p className="text-2xl font-bold text-yellow-600">
                        {aiInsights.skillGaps.totalSkills}
                      </p>
                    </div>
                  )}
                  {aiInsights.trendingTechnologies &&
                    aiInsights.trendingTechnologies.length > 0 && (
                      <div className="bg-indigo-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-indigo-800">
                          Top Technology
                        </h3>
                        <p className="text-2xl font-bold text-indigo-600 capitalize">
                          {aiInsights.trendingTechnologies[0]?.technology}
                        </p>
                      </div>
                    )}
                  {aiInsights.industryFocus &&
                    aiInsights.industryFocus.length > 0 && (
                      <div className="bg-pink-50 p-4 rounded-lg">
                        <h3 className="font-semibold text-pink-800">
                          Primary Industry
                        </h3>
                        <p className="text-2xl font-bold text-pink-600 capitalize">
                          {aiInsights.industryFocus[0]?.industry}
                        </p>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* AI Recommendations */}
            {recommendations.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  💡 AI Recommendations
                </h2>
                <div className="space-y-3">
                  {recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-l-4 ${
                        rec.priority === "high"
                          ? "border-red-500 bg-red-50"
                          : rec.priority === "medium"
                          ? "border-yellow-500 bg-yellow-50"
                          : "border-blue-500 bg-blue-50"
                      }`}
                    >
                      <div className="flex items-start">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            rec.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : rec.priority === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {rec.priority} priority
                        </span>
                        <p className="ml-3 text-sm text-gray-700">
                          {rec.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Entity Analysis */}
            {Object.keys(entities).length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center">
                  🔍 Entity Analysis
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {entities.skills && entities.skills.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Skills Mentioned
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {entities.skills.slice(0, 10).map((skill, index) => (
                          <span
                            key={index}
                            className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {entities.technologies &&
                    entities.technologies.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-700 mb-2">
                          Technologies
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {entities.technologies
                            .slice(0, 10)
                            .map((tech, index) => (
                              <span
                                key={index}
                                className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                  {entities.experience && entities.experience.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-700 mb-2">
                        Experience Levels
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {entities.experience.slice(0, 10).map((exp, index) => (
                          <span
                            key={index}
                            className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded-full"
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Keyword Frequency Table */}
            {Object.keys(keywords).length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                  📊 Keyword Frequency Analysis
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Keyword
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Frequency
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {Object.entries(keywords).map(([keyword, count]) => (
                        <tr key={keyword} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {keyword}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {count}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Job List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Job Posts ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No jobs posted yet. Add your first job above!
            </p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-600 leading-relaxed">
                        {job.description}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteJob(index)}
                      className="ml-4 bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors text-sm"
                      title="Delete this job"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
