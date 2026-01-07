import { CommitInfo, ParsedCommit, GroupedCommits } from './types';

// Conventional commit types and their display names
const COMMIT_TYPES: Record<string, string> = {
  feat: 'Features',
  fix: 'Bug Fixes',
  refactor: 'Refactoring',
  perf: 'Performance',
  style: 'Style',
  test: 'Tests',
  docs: 'Documentation',
  build: 'Build',
  ops: 'Operations',
  chore: 'Chores',
};

/**
 * Parses a conventional commit message
 * Format: type(scope)!: description
 */
export function parseCommitMessage(commit: CommitInfo): ParsedCommit {
  const message = commit.message.trim();
  
  // Regex to match conventional commit format
  // Matches: type(scope)!: description or type: description
  const conventionalRegex = /^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/;
  const match = message.match(conventionalRegex);
  
  let type = 'other';
  let scope: string | undefined;
  let description = message;
  let isBreaking = false;
  
  if (match) {
    type = match[1].toLowerCase();
    scope = match[2];
    isBreaking = match[3] === '!';
    description = match[4];
  }
  
  // Extract issue numbers (#123, #456)
  const issueRegex = /#(\d+)/g;
  const issueNumbers: string[] = [];
  let issueMatch;
  while ((issueMatch = issueRegex.exec(message)) !== null) {
    issueNumbers.push(issueMatch[1]);
  }
  
  return {
    type,
    scope,
    description,
    isBreaking,
    issueNumbers,
    raw: commit,
  };
}

/**
 * Groups parsed commits by their type
 */
export function groupCommitsByType(commits: ParsedCommit[]): GroupedCommits {
  const grouped: GroupedCommits = {};
  
  for (const commit of commits) {
    if (!grouped[commit.type]) {
      grouped[commit.type] = [];
    }
    grouped[commit.type].push(commit);
  }
  
  // Sort types by priority (feat, fix, refactor, etc., then other)
  const priorityOrder = ['feat', 'fix', 'refactor', 'perf', 'docs', 'style', 'test', 'build', 'ops', 'chore'];
  const sortedGrouped: GroupedCommits = {};
  
  // Add prioritized types first
  for (const type of priorityOrder) {
    if (grouped[type]) {
      sortedGrouped[type] = grouped[type];
    }
  }
  
  // Add remaining types
  for (const type in grouped) {
    if (!sortedGrouped[type]) {
      sortedGrouped[type] = grouped[type];
    }
  }
  
  return sortedGrouped;
}

/**
 * Gets the display name for a commit type
 */
export function getTypeDisplayName(type: string): string {
  return COMMIT_TYPES[type] || 'Other';
}

/**
 * Counts total files changed across all commits
 */
export function countTotalFilesChanged(commits: CommitInfo[]): number {
  const uniqueFiles = new Set<string>();
  
  for (const commit of commits) {
    for (const file of commit.filesChanged) {
      uniqueFiles.add(file);
    }
  }
  
  return uniqueFiles.size;
}

/**
 * Creates a frequency map of files changed
 */
export function getFileChangeFrequency(commits: CommitInfo[]): Map<string, number> {
  const frequency = new Map<string, number>();
  
  for (const commit of commits) {
    for (const file of commit.filesChanged) {
      frequency.set(file, (frequency.get(file) || 0) + 1);
    }
  }
  
  return frequency;
}

/**
 * Finds WIP (Work In Progress) commits
 */
export function findWIPCommits(commits: ParsedCommit[]): ParsedCommit[] {
  return commits.filter(commit => 
    commit.description.toLowerCase().includes('wip') ||
    commit.description.toLowerCase().startsWith('work in progress')
  );
}

/**
 * Extracts unique issue numbers from commits
 */
export function extractIssueNumbers(commits: ParsedCommit[]): string[] {
  const issues = new Set<string>();
  
  for (const commit of commits) {
    for (const issue of commit.issueNumbers) {
      issues.add(issue);
    }
  }
  
  return Array.from(issues).sort();
}


