/**
 * Gemini AI integration for PR description generation
 */

import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import type { PRDescription } from "./types.js";

/** Initialized Gemini model */
let model: GenerativeModel;

/**
 * Initialize the Gemini AI client
 * @param apiKey - Gemini API key
 * @returns Initialized GenerativeModel instance
 */
export function initializeGemini(apiKey: string): GenerativeModel {
  const genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-preview-09-2025",
  });
  return model;
}

/**
 * Build the prompt for Gemini to generate PR description
 * @param diff - Git diff content
 * @param commitMessages - Array of commit messages
 * @returns Formatted prompt string
 */
function buildPrompt(diff: string, commitMessages: string[]): string {
  // Truncate diff if too long to avoid token limits
  const maxDiffLength = 15000;
  const truncatedDiff =
    diff.length > maxDiffLength
      ? diff.substring(0, maxDiffLength) + "\n... [diff truncated for length]"
      : diff;

  return `You are a technical writer creating a GitHub Pull Request description.
Analyze this git diff and create a PR.

GIT DIFF:
${truncatedDiff}

COMMIT MESSAGES:
${commitMessages.join("\n")}

Generate:
1. A title following conventional commits (e.g., "feat: add user authentication", "fix: resolve login issue")
   - Maximum 50 characters
   - Use lowercase
   - Be specific but concise

2. A detailed description in markdown with:
   - Brief overview (2-3 sentences explaining what this PR does and why)
   - "## Changes Made" section with bullet points of key changes
   - "## Files Modified" section listing the key files that were changed

Keep it professional, concise, and developer-friendly.
Focus on WHAT changed and WHY, not HOW (the code shows the how).

Respond in EXACTLY this format (including the markers):
TITLE: [your title here]
DESCRIPTION:
[your description here]`;
}

/**
 * Parse Gemini response into structured PR description
 * @param response - Raw response from Gemini
 * @returns Parsed PRDescription object
 * @throws Error if response cannot be parsed
 */
export function parsePRResponse(response: string): PRDescription {
  // Extract title
  const titleMatch = response.match(/TITLE:\s*(.+?)(?:\n|DESCRIPTION:)/s);
  if (!titleMatch) {
    throw new Error(
      "Failed to parse PR title from AI response. Expected 'TITLE:' marker.",
    );
  }
  const title = titleMatch[1].trim();

  // Extract description
  const descMatch = response.match(/DESCRIPTION:\s*([\s\S]+)$/);
  if (!descMatch) {
    throw new Error(
      "Failed to parse PR description from AI response. Expected 'DESCRIPTION:' marker.",
    );
  }
  const body = descMatch[1].trim();

  // Validate title length
  if (title.length > 72) {
    console.warn(
      `⚠ Generated title is ${title.length} chars (recommended: ≤50). Consider shortening.`,
    );
  }

  return { title, body };
}

/**
 * Generate PR description using Gemini AI
 * @param diff - Git diff content
 * @param commitMessages - Array of commit messages
 * @param verbose - Enable verbose logging
 * @returns Generated PR title and description
 * @throws Error if generation fails
 */
export async function generatePRDescription(
  diff: string,
  commitMessages: string[],
  verbose: boolean = false,
): Promise<PRDescription> {
  if (!model) {
    throw new Error(
      "Gemini client not initialized. Call initializeGemini first.",
    );
  }

  const prompt = buildPrompt(diff, commitMessages);

  if (verbose) {
    console.log("\n📝 Prompt being sent to Gemini:");
    console.log("─".repeat(50));
    console.log(prompt.substring(0, 500) + "...");
    console.log("─".repeat(50));
  }

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    if (verbose) {
      console.log("\n🤖 Raw Gemini response:");
      console.log("─".repeat(50));
      console.log(text);
      console.log("─".repeat(50));
    }

    return parsePRResponse(text);
  } catch (error) {
    if (error instanceof Error && error.message.includes("429")) {
      throw new Error(
        "Gemini API rate limit exceeded. Please wait a moment and try again.",
      );
    }
    throw new Error(
      `Failed to generate PR description: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
