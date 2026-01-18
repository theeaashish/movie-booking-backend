/**
 * GitHub API operations using Octokit
 */

import { Octokit } from "@octokit/rest";
import type { ExistingPRResult, CreatePRResult } from "./types.js";

/** Initialized Octokit instance */
let octokit: Octokit;

/**
 * Initialize the GitHub client
 * @param token - GitHub personal access token
 * @returns Initialized Octokit instance
 */
export function initializeOctokit(token: string): Octokit {
  octokit = new Octokit({
    auth: token,
  });
  return octokit;
}

/**
 * Verify that the GitHub token has required permissions
 * @param owner - Repository owner
 * @param repo - Repository name
 * @throws Error if token lacks required permissions
 */
export async function verifyTokenPermissions(
  owner: string,
  repo: string,
): Promise<void> {
  try {
    // Try to get repo info - this will fail if token doesn't have repo access
    await octokit.repos.get({ owner, repo });
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 401) {
      throw new Error(
        "GitHub token is invalid or expired. Please check your GITHUB_TOKEN.",
      );
    }
    if (error instanceof Error && "status" in error && error.status === 404) {
      throw new Error(
        `Repository ${owner}/${repo} not found. Check GITHUB_OWNER and GITHUB_REPO, ` +
          `or ensure your token has access to this repository.`,
      );
    }
    throw error;
  }
}

/**
 * Check if a pull request already exists for the given branch
 * @param owner - Repository owner
 * @param repo - Repository name
 * @param headBranch - The branch to check for existing PRs
 * @returns Object indicating if PR exists and its URL if found
 */
export async function checkPRExists(
  owner: string,
  repo: string,
  headBranch: string,
): Promise<ExistingPRResult> {
  try {
    const { data: prs } = await octokit.pulls.list({
      owner,
      repo,
      head: `${owner}:${headBranch}`,
      state: "open",
    });

    if (prs.length > 0) {
      return {
        exists: true,
        url: prs[0].html_url,
        number: prs[0].number,
      };
    }

    return { exists: false };
  } catch (error) {
    throw new Error(
      `Failed to check for existing PRs: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Create a pull request on GitHub
 * @param owner - Repository owner
 * @param repo - Repository name
 * @param title - PR title
 * @param body - PR description body
 * @param headBranch - Source branch
 * @param baseBranch - Target branch
 * @returns Created PR information
 */
export async function createPR(
  owner: string,
  repo: string,
  title: string,
  body: string,
  headBranch: string,
  baseBranch: string,
): Promise<CreatePRResult> {
  try {
    const { data: pr } = await octokit.pulls.create({
      owner,
      repo,
      title,
      body,
      head: headBranch,
      base: baseBranch,
    });

    return {
      success: true,
      url: pr.html_url,
      number: pr.number,
    };
  } catch (error) {
    // Handle specific error cases
    if (error instanceof Error) {
      const errorMessage = error.message.toLowerCase();

      if (errorMessage.includes("already exists")) {
        throw new Error(
          "A pull request already exists for this branch. Use the existing PR.",
        );
      }

      if (errorMessage.includes("no commits between")) {
        throw new Error(
          `No commits between ${baseBranch} and ${headBranch}. Nothing to create a PR for.`,
        );
      }

      if ("status" in error && error.status === 422) {
        throw new Error(
          `Cannot create PR: ${error.message}. The branch may already be merged or have no changes.`,
        );
      }
    }

    throw new Error(
      `Failed to create pull request: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Get repository information
 * @param owner - Repository owner
 * @param repo - Repository name
 * @returns Repository data
 */
export async function getRepoInfo(
  owner: string,
  repo: string,
): Promise<{ defaultBranch: string; fullName: string }> {
  try {
    const { data } = await octokit.repos.get({ owner, repo });
    return {
      defaultBranch: data.default_branch,
      fullName: data.full_name,
    };
  } catch (error) {
    throw new Error(
      `Failed to get repository info: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
