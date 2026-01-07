#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import { calculateTimeRange, calculateTimeRangeForDate, getDateString, isValidTimezone, parseTimeString } from './time';
import { fetchCommits, getCurrentBranch, isGitRepository } from './git';
import { 
  parseCommitMessage, 
  groupCommitsByType, 
  countTotalFilesChanged, 
  getFileChangeFrequency 
} from './parser';
import { generateMarkdown, formatForTerminal } from './markdown';
import { DailySummary, CLIOptions, TimeConfig } from './types';
import { getOutputPath, addToGitignore, getRelativePath } from './fileManager';

const program = new Command();

program
  .name('daily-summary')
  .description('Generate a daily summary of git commits for standup meetings')
  .version('1.0.0')
  .option('-d, --date <YYYY-MM-DD>', 'generate summary for a specific date')
  .option('-o, --output <path>', 'custom output path for the markdown file')
  .option('--start-time <HH:MM>', 'custom start time in 24-hour format (default: 18:00)')
  .option('--end-time <HH:MM>', 'custom end time in 24-hour format (default: 18:00)')
  .option('--timezone <TZ>', 'custom timezone (default: Asia/Manila)')
  .option('--folder <path>', 'folder for summaries (default: .daily-git-summary)')
  .option('--no-folder', 'save in current directory instead of folder')
  .option('--no-file', 'print to terminal only, do not save to file')
  .option('-v, --verbose', 'show debug information')
  .parse(process.argv);

const options: CLIOptions = program.opts();

async function main() {
  try {
    const cwd = process.cwd();
    
    if (options.verbose) {
      console.log(chalk.gray(`Working directory: ${cwd}`));
    }
    
    // Check if in git repository
    const isRepo = await isGitRepository(cwd);
    if (!isRepo) {
      console.error(chalk.red('❌ Error: Not a git repository'));
      console.log(chalk.yellow('Please run this command from within a git repository.'));
      process.exit(1);
    }
    
    // Validate and build time configuration
    const timeConfig: Partial<TimeConfig> = {};
    
    if (options.startTime) {
      try {
        parseTimeString(options.startTime);
        timeConfig.startTime = options.startTime;
      } catch (error) {
        console.error(chalk.red(`❌ Error: ${error instanceof Error ? error.message : 'Invalid start time'}`));
        process.exit(1);
      }
    }
    
    if (options.endTime) {
      try {
        parseTimeString(options.endTime);
        timeConfig.endTime = options.endTime;
      } catch (error) {
        console.error(chalk.red(`❌ Error: ${error instanceof Error ? error.message : 'Invalid end time'}`));
        process.exit(1);
      }
    }
    
    if (options.timezone) {
      if (!isValidTimezone(options.timezone)) {
        console.error(chalk.red('❌ Error: Invalid timezone'));
        console.log(chalk.yellow('Please use a valid IANA timezone (e.g., Asia/Manila, America/New_York)'));
        process.exit(1);
      }
      timeConfig.timezone = options.timezone;
    }
    
    // Calculate time range
    let timeRange;
    let dateStr;
    const timezone = timeConfig.timezone || 'Asia/Manila';
    
    if (options.date) {
      // Validate date format
      if (!/^\d{4}-\d{2}-\d{2}$/.test(options.date)) {
        console.error(chalk.red('❌ Error: Invalid date format'));
        console.log(chalk.yellow('Please use YYYY-MM-DD format (e.g., 2026-01-07)'));
        process.exit(1);
      }
      timeRange = calculateTimeRangeForDate(options.date, timeConfig);
      dateStr = options.date;
    } else {
      timeRange = calculateTimeRange(undefined, timeConfig);
      dateStr = getDateString(undefined, timezone);
    }
    
    if (options.verbose) {
      console.log(chalk.gray(`Time range: ${timeRange.from.toISOString()} to ${timeRange.to.toISOString()}`));
      if (Object.keys(timeConfig).length > 0) {
        console.log(chalk.gray(`Time config: ${JSON.stringify(timeConfig)}`));
      }
    }
    
    // Fetch commits
    console.log(chalk.blue('🔍 Fetching commits...'));
    const commits = await fetchCommits(cwd, timeRange);
    
    if (options.verbose) {
      console.log(chalk.gray(`Found ${commits.length} commits`));
    }
    
    // Get current branch
    const currentBranch = await getCurrentBranch(cwd);
    
    // Parse commits
    const parsedCommits = commits.map(parseCommitMessage);
    
    // Group commits by type
    const groupedCommits = groupCommitsByType(parsedCommits);
    
    // Calculate statistics
    const totalFilesChanged = countTotalFilesChanged(commits);
    const fileChangeFrequency = getFileChangeFrequency(commits);
    
    // Create summary object
    const summary: DailySummary = {
      date: dateStr,
      timeRange,
      commits: parsedCommits,
      groupedCommits,
      totalCommits: commits.length,
      totalFilesChanged,
      currentBranch,
      fileChangeFrequency,
      timezone: timezone,
    };
    
    // Generate markdown
    const markdown = generateMarkdown(summary);
    
    // Save to file (unless --no-file is specified)
    if (options.file !== false) {
      // Determine if folder should be used
      const useFolder = options.folder !== false && !options.output;
      const folderPath = typeof options.folder === 'string' ? options.folder : undefined;
      
      const absolutePath = getOutputPath(cwd, dateStr, {
        output: options.output,
        folder: folderPath,
        useFolder: useFolder,
      });
      
      const relativePath = getRelativePath(cwd, absolutePath);
      
      fs.writeFileSync(absolutePath, markdown, 'utf-8');
      
      console.log(chalk.green(`✅ Summary saved to: ${chalk.bold(relativePath)}`));
      
      // Automatically add folder to gitignore if using folder mode
      if (useFolder) {
        const folderName = folderPath || '.daily-git-summary';
        try {
          const result = addToGitignore(cwd, folderName);
          if (result.added) {
            console.log(chalk.green(`✅ ${result.message}`));
          } else if (options.verbose) {
            console.log(chalk.gray(result.message));
          }
        } catch (error) {
          if (options.verbose) {
            console.log(chalk.yellow(`⚠️  ${error instanceof Error ? error.message : 'Could not update .gitignore'}`));
          }
        }
      }
    }
    
    // Print to terminal
    if (options.file === false || options.verbose) {
      console.log(formatForTerminal(summary, chalk));
    }
    
    // Summary stats
    if (summary.totalCommits === 0) {
      console.log(chalk.yellow('\n⚠️  No commits found in this time period.'));
    } else {
      console.log(chalk.gray(`\n📈 Stats: ${summary.totalCommits} commits, ${summary.totalFilesChanged} files changed`));
    }
    
  } catch (error) {
    if (error instanceof Error) {
      console.error(chalk.red(`❌ Error: ${error.message}`));
      
      if (options.verbose) {
        console.error(chalk.gray(error.stack));
      }
    } else {
      console.error(chalk.red('❌ An unknown error occurred'));
    }
    
    process.exit(1);
  }
}

main();

