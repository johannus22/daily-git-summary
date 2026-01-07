# Quick Start Guide

## What This Tool Does

Scans your git commits (default: 6:00 PM yesterday to 6:00 PM today PHT) and creates a markdown summary perfect for your daily standup meetings. Automatically organizes files in a `.daily-git-summary/` folder and supports custom time ranges.

## Installation (One Time Setup)

```bash
cd daily-git-summary
npm install -g .
```

## Daily Usage

### Morning Standup Routine

1. Open your terminal
2. Navigate to your project directory
3. Run:
   ```bash
   daily-summary
   ```
4. Open the generated `.daily-git-summary/daily-summary-2026-01-07.md` file
5. Use it for your standup meeting!

**Note:** The `.daily-git-summary/` folder is automatically added to `.gitignore` so your summaries stay local.

### What You'll Get

A markdown file with:

- ✅ All your commits from yesterday (grouped by type)
- ✅ Files you changed the most
- ✅ Suggestions for what to work on today
- ✅ Current branch and related issues

### Example Workflow

```bash
# Monday morning - forgot what you did Friday?
cd my-project
daily-summary --date 2026-01-05

# Tuesday morning - generate today's summary
cd my-project
daily-summary

# Different work hours? (9 AM to 6 PM)
daily-summary --start-time 09:00 --end-time 18:00

# Working in a different timezone?
daily-summary --timezone "America/New_York"

# Need a quick preview without saving?
daily-summary --no-file

# Want files in a specific folder?
daily-summary --folder docs/daily-standups
```

## Understanding Your "Day"

Your "day" resets at **6:00 PM PHT by default**, which means:

- Commits from Monday 6:00 PM to Tuesday 6:00 PM = Tuesday's summary
- Perfect for next-day standup meetings where you discuss yesterday's work

**Customize it!** Use `--start-time` and `--end-time` to match your schedule:

```bash
# 9 AM to 5 PM workday
daily-summary --start-time 09:00 --end-time 17:00
```

## Tips

💡 **Quick Preview**: Use `ds --no-file` for instant terminal output

💡 **Custom Hours**: Set `--start-time` and `--end-time` to match your work schedule

💡 **Auto Gitignore**: The summary folder is automatically added to `.gitignore`

💡 **History**: Use `--date YYYY-MM-DD` to generate summaries for past dates

💡 **Multiple Repos**: Run it in each repository separately, or create a script to aggregate

💡 **Legacy Mode**: Use `--no-folder` if you prefer files in the root directory

## Troubleshooting

**"Not a git repository"**: Make sure you're inside a git project directory

**"No commits found"**: You may not have made any commits in the last 24 hours (6PM-6PM PHT)

**Need help?**: Run `daily-summary --help`
