import * as fs from 'fs';
import * as path from 'path';

const DEFAULT_SUMMARY_FOLDER = '.daily-git-summary';

/**
 * Ensures a directory exists, creating it if necessary
 */
export function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Gets the output file path based on options
 */
export function getOutputPath(
  cwd: string,
  dateStr: string,
  options: {
    output?: string;
    folder?: string;
    useFolder?: boolean;
  }
): string {
  // If custom output is specified, use it directly
  if (options.output) {
    return path.resolve(cwd, options.output);
  }
  
  const filename = `daily-summary-${dateStr}.md`;
  
  // If folder usage is disabled, save in current directory
  if (options.useFolder === false) {
    return path.resolve(cwd, filename);
  }
  
  // Use specified folder or default
  const folderName = options.folder || DEFAULT_SUMMARY_FOLDER;
  const folderPath = path.resolve(cwd, folderName);
  
  // Ensure the folder exists
  ensureDirectoryExists(folderPath);
  
  return path.join(folderPath, filename);
}

/**
 * Checks if a pattern exists in .gitignore
 */
export function isInGitignore(repoPath: string, pattern: string): boolean {
  const gitignorePath = path.join(repoPath, '.gitignore');
  
  if (!fs.existsSync(gitignorePath)) {
    return false;
  }
  
  const content = fs.readFileSync(gitignorePath, 'utf-8');
  const lines = content.split('\n').map(line => line.trim());
  
  // Check for exact match or pattern match
  return lines.some(line => {
    if (line === pattern) return true;
    if (line === `/${pattern}`) return true;
    if (line === `${pattern}/`) return true;
    if (line === `/${pattern}/`) return true;
    return false;
  });
}

/**
 * Adds a pattern to .gitignore if it doesn't exist
 */
export function addToGitignore(repoPath: string, pattern: string): { added: boolean; message: string } {
  const gitignorePath = path.join(repoPath, '.gitignore');
  
  // Check if already in gitignore
  if (isInGitignore(repoPath, pattern)) {
    return {
      added: false,
      message: `${pattern} is already in .gitignore`
    };
  }
  
  try {
    let content = '';
    
    // Read existing content if file exists
    if (fs.existsSync(gitignorePath)) {
      content = fs.readFileSync(gitignorePath, 'utf-8');
      
      // Ensure there's a newline at the end
      if (content.length > 0 && !content.endsWith('\n')) {
        content += '\n';
      }
    }
    
    // Add comment and pattern
    content += `\n# Daily git summary files\n${pattern}/\n`;
    
    // Write back to file
    fs.writeFileSync(gitignorePath, content, 'utf-8');
    
    return {
      added: true,
      message: `Added ${pattern}/ to .gitignore`
    };
  } catch (error) {
    throw new Error(`Failed to update .gitignore: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Gets the relative path for display purposes
 */
export function getRelativePath(from: string, to: string): string {
  const relativePath = path.relative(from, to);
  return relativePath || path.basename(to);
}


