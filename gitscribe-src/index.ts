#!/usr/bin/env bun
/**
 * GitScribe - AI-Powered GitHub PR Automation
 *
 * Main entry point that orchestrates the PR creation workflow:
 * 1. Validate environment and prerequisites
 * 2. Get git diff and commit information
 * 3. Generate PR description using Gemini AI
 * 4. Create PR on GitHub
 */

import "dotenv/config";
import type { Config, CLIOptions } from "./types.js";
import { initializeGit, getGitInfo, hasUncommittedChanges } from "./git.js";
import { initializeGemini, generatePRDescription } from "./gemini.js";
import {
  initializeOctokit,
  verifyTokenPermissions,
  checkPRExists,
  createPR,
} from "./github.js";

// ANSI color codes for console output
const colors = {
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  reset: "\x1b[0m",
  dim: "\x1b[2m",
};

/**
 * Print a success message with checkmark
 */
function success(message: string): void {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

/**
 * Print an error message with X
 */
function error(message: string): void {
  console.log(`${colors.red}✗${colors.reset} ${message}`);
}

/**
 * Print an info message
 */
function info(message: string): void {
  console.log(`${colors.cyan}ℹ${colors.reset} ${message}`);
}

/**
 * Print a warning message
 */
function warn(message: string): void {
  console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
}

/**
 * Parse command line arguments
 * @returns CLIOptions object
 */
function parseArgs(): CLIOptions {
  const args = process.argv.slice(2);
  return {
    dryRun: args.includes("--dry-run") || args.includes("-d"),
    verbose: args.includes("--verbose") || args.includes("-v"),
  };
}

/**
 * Validate and load environment variables
 * @returns Config object with validated values
 * @throws Error if required variables are missing
 */
function loadConfig(): Config {
  const required = [
    "GITHUB_TOKEN",
    "GITHUB_OWNER",
    "GITHUB_REPO",
    "GEMINI_API_KEY",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n` +
        missing.map((k) => `  - ${k}`).join("\n") +
        `\n\nCreate a .env file based on .env.example and fill in the values.`,
    );
  }

  return {
    githubToken: process.env.GITHUB_TOKEN!,
    githubOwner: process.env.GITHUB_OWNER!,
    githubRepo: process.env.GITHUB_REPO!,
    geminiApiKey: process.env.GEMINI_API_KEY!,
    baseBranch: process.env.BASE_BRANCH || "main",
  };
}

/**
 * Main execution function
 */
async function main(): Promise<void> {
  console.log("\n🚀 GitScribe - AI-Powered PR Automation\n");

  const options = parseArgs();

  if (options.dryRun) {
    info("Running in DRY-RUN mode - no PR will be created\n");
  }

  // Step 1: Load and validate configuration
  let config: Config;
  try {
    config = loadConfig();
    success("Configuration loaded");
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 2: Initialize clients
  try {
    initializeGit();
    success("Git repository initialized");

    initializeOctokit(config.githubToken);
    await verifyTokenPermissions(config.githubOwner, config.githubRepo);
    success("GitHub token verified");

    initializeGemini(config.geminiApiKey);
    success("Gemini AI initialized");
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 3: Check for uncommitted changes
  try {
    const hasChanges = await hasUncommittedChanges();
    if (hasChanges) {
      warn("You have uncommitted changes. Consider committing them first.");
    }
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 4: Get git information
  let gitInfo;
  try {
    gitInfo = await getGitInfo(config.baseBranch);
    success(
      `Current branch: ${colors.cyan}${gitInfo.currentBranch}${colors.reset}`,
    );

    // Validate branch
    if (
      gitInfo.currentBranch === config.baseBranch ||
      gitInfo.currentBranch === "main" ||
      gitInfo.currentBranch === "master"
    ) {
      error(
        `Cannot create PR from ${gitInfo.currentBranch}. Switch to a feature branch first.`,
      );
      process.exit(1);
    }

    if (gitInfo.commitsAhead === 0) {
      error(
        `No commits ahead of ${config.baseBranch}. Nothing to create a PR for.`,
      );
      process.exit(1);
    }

    success(
      `Found ${colors.cyan}${gitInfo.commitsAhead}${colors.reset} commits ahead of ${config.baseBranch}`,
    );

    if (options.verbose) {
      console.log("\n📋 Commit messages:");
      gitInfo.commitMessages.forEach((msg) => console.log(`   - ${msg}`));
      console.log();
    }
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 5: Check if PR already exists
  try {
    const existingPR = await checkPRExists(
      config.githubOwner,
      config.githubRepo,
      gitInfo.currentBranch,
    );

    if (existingPR.exists) {
      warn(`PR already exists for this branch`);
      info(`URL: ${existingPR.url}`);
      process.exit(0);
    }
    success("No existing PR found for this branch");
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 6: Generate PR description with AI
  let prDescription;
  try {
    info("Analyzing changes with AI...");
    prDescription = await generatePRDescription(
      gitInfo.diff,
      gitInfo.commitMessages,
      options.verbose,
    );
    success("Generated PR description");

    if (options.verbose || options.dryRun) {
      console.log(`\n${colors.dim}${"─".repeat(50)}${colors.reset}`);
      console.log(`${colors.cyan}Title:${colors.reset} ${prDescription.title}`);
      console.log(`${colors.dim}${"─".repeat(50)}${colors.reset}`);
      console.log(
        `${colors.cyan}Description:${colors.reset}\n${prDescription.body}`,
      );
      console.log(`${colors.dim}${"─".repeat(50)}${colors.reset}\n`);
    }
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }

  // Step 7: Create PR (or show dry-run info)
  if (options.dryRun) {
    success("DRY-RUN complete - PR would be created with above details");
    console.log(
      `\nRun without --dry-run to create the PR:\n  ${colors.cyan}bun run create-pr${colors.reset}\n`,
    );
    process.exit(0);
  }

  try {
    info("Creating pull request...");
    const result = await createPR(
      config.githubOwner,
      config.githubRepo,
      prDescription.title,
      prDescription.body,
      gitInfo.currentBranch,
      config.baseBranch,
    );

    success("PR created successfully!");
    console.log(`\n🔗 ${colors.cyan}URL: ${result.url}${colors.reset}\n`);
  } catch (err) {
    error((err as Error).message);
    process.exit(1);
  }
}

// Run the main function
main().catch((err) => {
  error(`Unexpected error: ${err.message}`);
  process.exit(1);
});
