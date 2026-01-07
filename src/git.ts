import simpleGit, { SimpleGit, LogResult, DefaultLogFields } from 'simple-git';
import { CommitInfo, TimeRange } from './types';

/**
 * Fetches git commits within a specific time range for the current user
 */
export async function fetchCommits(
  repoPath: string,
  timeRange: TimeRange
): Promise<CommitInfo[]> {
  const git: SimpleGit = simpleGit(repoPath);
  
  // Check if we're in a git repository
  const isRepo = await git.checkIsRepo();
  if (!isRepo) {
    throw new Error('Not a git repository');
  }
  
  // Get current user info
  const userName = await git.getConfig('user.name');
  const userEmail = await git.getConfig('user.email');
  
  if (!userName.value && !userEmail.value) {
    throw new Error('Git user not configured');
  }
  
  // Format dates for git log
  const fromStr = timeRange.from.toISOString();
  const toStr = timeRange.to.toISOString();
  
  // Fetch commits with detailed information
  const author = userEmail.value || userName.value || '';
  const log: LogResult = await git.log([
    '--all',
    `--author=${author}`,
    `--after=${fromStr}`,
    `--before=${toStr}`,
  ]);
  
  // Transform to our CommitInfo format
  const commits: CommitInfo[] = await Promise.all(
    log.all.map(async (commit: DefaultLogFields) => {
      // Get files changed in this commit
      const diffSummary = await git.diffSummary([`${commit.hash}^`, commit.hash]);
      const filesChanged = diffSummary.files.map(f => f.file);
      
      return {
        hash: commit.hash,
        message: commit.message,
        author: commit.author_name,
        timestamp: new Date(commit.date),
        filesChanged,
      };
    })
  );
  
  // Sort by timestamp (oldest first)
  commits.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  
  return commits;
}

/**
 * Gets the current branch name
 */
export async function getCurrentBranch(repoPath: string): Promise<string> {
  const git: SimpleGit = simpleGit(repoPath);
  
  try {
    const branch = await git.branch();
    return branch.current;
  } catch (error) {
    return 'unknown';
  }
}

/**
 * Checks if the current directory is a git repository
 */
export async function isGitRepository(repoPath: string): Promise<boolean> {
  const git: SimpleGit = simpleGit(repoPath);
  return await git.checkIsRepo();
}

