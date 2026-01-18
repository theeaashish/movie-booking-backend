/**
 * TypeScript type definitions for GitScribe
 */

/**
 * Configuration from environment variables
 */
export interface Config {
  /** GitHub personal access token */
  githubToken: string;
  /** Repository owner username */
  githubOwner: string;
  /** Repository name */
  githubRepo: string;
  /** Gemini API key */
  geminiApiKey: string;
  /** Base branch to create PR against (default: main) */
  baseBranch: string;
}

/**
 * Git repository information
 */
export interface GitInfo {
  /** Current branch name */
  currentBranch: string;
  /** Diff between current branch and base branch */
  diff: string;
  /** Commit messages on current branch ahead of base */
  commitMessages: string[];
  /** Number of commits ahead of base branch */
  commitsAhead: number;
}

/**
 * Generated PR description from AI
 */
export interface PRDescription {
  /** PR title (conventional commit style) */
  title: string;
  /** PR body in markdown format */
  body: string;
}

/**
 * Command line options
 */
export interface CLIOptions {
  /** If true, show what would be created without actually creating PR */
  dryRun: boolean;
  /** If true, enable verbose logging for debugging */
  verbose: boolean;
}

/**
 * Result of checking for existing PR
 */
export interface ExistingPRResult {
  /** Whether a PR exists for the branch */
  exists: boolean;
  /** URL of existing PR if found */
  url?: string;
  /** PR number if found */
  number?: number;
}

/**
 * Result of creating a new PR
 */
export interface CreatePRResult {
  /** Whether PR was created successfully */
  success: boolean;
  /** URL of the created PR */
  url: string;
  /** PR number */
  number: number;
}
