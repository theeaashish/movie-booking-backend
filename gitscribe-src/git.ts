/**
 * Git operations using simple-git library
 */

import simpleGit, { SimpleGit } from "simple-git";
import type { GitInfo } from "./types.js";

/** Initialized simple-git instance */
let git: SimpleGit;

/**
 * Initialize the git client for the current directory
 * @param repoPath - Path to the git repository (defaults to current directory)
 * @returns Initialized SimpleGit instance
 */
export function initializeGit(repoPath: string = process.cwd()): SimpleGit {
  git = simpleGit(repoPath);
  return git;
}

/**
 * Get the current branch name
 * @returns Current branch name
 * @throws Error if not in a git repository or cannot determine branch
 */
export async function getCurrentBranch(): Promise<string> {
  try {
    const branchSummary = await git.branch();
    return branchSummary.current;
  } catch (error) {
    throw new Error(
      `Failed to get current branch. Are you in a git repository?\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Get the diff between current branch and base branch
 * @param baseBranch - The base branch to compare against
 * @returns Git diff as a string
 * @throws Error if unable to get diff
 */
export async function getDiff(baseBranch: string): Promise<string> {
  try {
    // Get the merge base to compare properly
    const mergeBase = await git.raw(["merge-base", baseBranch, "HEAD"]);
    const diff = await git.diff([mergeBase.trim(), "HEAD"]);
    return diff;
  } catch (error) {
    throw new Error(
      `Failed to get diff against ${baseBranch}. Does the branch exist?\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Get commit messages from current branch that are ahead of base branch
 * @param baseBranch - The base branch to compare against
 * @returns Array of commit messages
 */
export async function getCommitMessages(baseBranch: string): Promise<string[]> {
  try {
    const log = await git.log([`${baseBranch}..HEAD`]);
    return log.all.map((commit) => `${commit.message}`);
  } catch (error) {
    throw new Error(
      `Failed to get commit messages.\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Get the number of commits ahead of base branch
 * @param baseBranch - The base branch to compare against
 * @returns Number of commits ahead
 */
export async function getCommitsAhead(baseBranch: string): Promise<number> {
  try {
    const log = await git.log([`${baseBranch}..HEAD`]);
    return log.total;
  } catch (error) {
    throw new Error(
      `Failed to count commits ahead of ${baseBranch}.\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Check if there are uncommitted changes in the repository
 * @returns True if there are uncommitted changes
 */
export async function hasUncommittedChanges(): Promise<boolean> {
  try {
    const status = await git.status();
    return !status.isClean();
  } catch (error) {
    throw new Error(
      `Failed to check git status.\n${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Get all git information needed for PR creation
 * @param baseBranch - The base branch to compare against
 * @returns Complete git information
 */
export async function getGitInfo(baseBranch: string): Promise<GitInfo> {
  const currentBranch = await getCurrentBranch();
  const diff = await getDiff(baseBranch);
  const commitMessages = await getCommitMessages(baseBranch);
  const commitsAhead = await getCommitsAhead(baseBranch);

  return {
    currentBranch,
    diff,
    commitMessages,
    commitsAhead,
  };
}
