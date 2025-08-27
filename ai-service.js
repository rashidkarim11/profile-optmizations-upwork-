const OpenAI = require("openai");
const config = require("./config");

class AIService {
  constructor() {
    this.openai = null;
    this.isConfiguredFlag = false;

    if (config.openai.apiKey && config.openai.apiKey.trim() !== "") {
      try {
        this.openai = new OpenAI({
          apiKey: config.openai.apiKey,
        });
        this.isConfiguredFlag = true;
      } catch (error) {
        console.error("Failed to initialize OpenAI:", error);
        this.isConfiguredFlag = false;
      }
    }
  }

  isConfigured() {
    return this.isConfiguredFlag && this.openai !== null;
  }

  async analyzeJobWithAI(title, description) {
    if (!this.isConfigured()) {
      throw new Error("OpenAI API not configured");
    }

    const prompt = `Analyze this job posting and provide insights:

Title: ${title}
Description: ${description}

Please provide:
1. Key requirements and skills needed
2. Experience level (junior/mid/senior)
3. Industry focus
4. Potential challenges
5. Optimization suggestions for the job description

Format as JSON with these keys: requirements, experienceLevel, industry, challenges, optimization`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: "system",
            content:
              "You are a job market analyst. Provide structured insights in JSON format.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from OpenAI");
      }

      // Try to parse JSON response
      try {
        return JSON.parse(response);
      } catch (parseError) {
        // If JSON parsing fails, return structured text
        return {
          requirements: "Analysis completed",
          experienceLevel: "Based on job description",
          industry: "Technology",
          challenges: "Standard development challenges",
          optimization: [response],
        };
      }
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  async optimizeJobDescription(
    title,
    description,
    targetAudience = "developers"
  ) {
    if (!this.isConfigured()) {
      throw new Error("OpenAI API not configured");
    }

    const prompt = `Optimize this job description for ${targetAudience}:

Title: ${title}
Description: ${description}

Please provide:
1. Improved title
2. Enhanced description with clear requirements
3. Specific skills and technologies to mention
4. Better structure and formatting
5. Action words and clear expectations

Format as JSON with these keys: improvedTitle, enhancedDescription, skills, structure, actionWords`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: "system",
            content:
              "You are a job description optimization expert. Provide structured improvements in JSON format.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from OpenAI");
      }

      try {
        return JSON.parse(response);
      } catch (parseError) {
        return {
          improvedTitle: title,
          enhancedDescription: description,
          skills: ["Based on analysis"],
          structure: "Improved structure",
          actionWords: ["Develop", "Implement", "Design"],
        };
      }
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  async generateMarketInsights(jobs) {
    if (!this.isConfigured()) {
      throw new Error("OpenAI API not configured");
    }

    const jobSummaries = jobs
      .map((job) => `${job.title}: ${job.description}`)
      .join("\n\n");

    const prompt = `Analyze these job postings and provide market insights:

${jobSummaries}

Please provide:
1. Market trends
2. Salary insights
3. Job seeker tips (as an array of strings)
4. In-demand skills
5. Industry focus

Format as JSON with these keys: marketTrends, salaryInsights, jobSeekerTips, inDemandSkills, industryFocus`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: "system",
            content:
              "You are a job market analyst. Provide structured insights in JSON format.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from OpenAI");
      }

      try {
        return JSON.parse(response);
      } catch (parseError) {
        return {
          marketTrends: "Market analysis completed",
          salaryInsights: "Based on job requirements",
          jobSeekerTips: [
            "Focus on in-demand skills",
            "Build portfolio projects",
            "Network actively",
          ],
          inDemandSkills: ["Based on analysis"],
          industryFocus: "Technology sector",
        };
      }
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }

  async extractSkillsWithAI(text) {
    if (!this.isConfigured()) {
      throw new Error("OpenAI API not configured");
    }

    const prompt = `Extract technical skills and technologies from this text:

${text}

Please provide a JSON array of skills, technologies, and tools mentioned.`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: "system",
            content:
              "You are a skills extraction expert. Return a JSON array of skills.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: config.openai.maxTokens,
        temperature: config.openai.temperature,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from OpenAI");
      }

      try {
        return JSON.parse(response);
      } catch (parseError) {
        return ["Skills extracted from text"];
      }
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error(`OpenAI API error: ${error.message}`);
    }
  }
}

module.exports = AIService;
