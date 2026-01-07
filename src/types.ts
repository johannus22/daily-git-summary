export interface CommitInfo {
  hash: string;
  message: string;
  author: string;
  timestamp: Date;
  filesChanged: string[];
}

export interface ParsedCommit {
  type: string;
  scope?: string;
  description: string;
  isBreaking: boolean;
  issueNumbers: string[];
  raw: CommitInfo;
}

export interface GroupedCommits {
  [type: string]: ParsedCommit[];
}

export interface TimeRange {
  from: Date;
  to: Date;
}

export interface DailySummary {
  date: string;
  timeRange: TimeRange;
  commits: ParsedCommit[];
  groupedCommits: GroupedCommits;
  totalCommits: number;
  totalFilesChanged: number;
  currentBranch: string;
  fileChangeFrequency: Map<string, number>;
  timezone?: string;
}

export interface CLIOptions {
  date?: string;
  output?: string;
  file?: boolean;
  verbose?: boolean;
  startTime?: string;
  endTime?: string;
  timezone?: string;
  folder?: string | boolean;
}

export interface TimeConfig {
  startTime: string;  // HH:MM format
  endTime: string;    // HH:MM format
  timezone: string;   // IANA timezone string
}

