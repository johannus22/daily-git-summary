# Quick Installation Guide

## Step 1: Install Globally

From the `daily-git-summary` directory, run:

```bash
npm install -g .
```

This will make the `daily-summary` and `ds` commands available globally.

## Step 2: Test the Installation

Navigate to any git repository and run:

```bash
daily-summary
```

Or use the short alias:

```bash
ds
```

## Step 3: View Your Summary

The tool will create a file named `daily-summary-YYYY-MM-DD.md` in your current directory.

## Troubleshooting

### If the command is not found after installation:

1. Check your npm global bin directory:

   ```bash
   npm bin -g
   ```

2. Make sure this directory is in your PATH environment variable.

3. On Windows, you may need to restart your terminal or IDE.

### If you get permission errors on Unix/Mac:

```bash
sudo npm install -g .
```

Or configure npm to use a different directory:

```bash
npm config set prefix ~/.npm-global
# Add ~/.npm-global/bin to your PATH
```

## Uninstall

To uninstall the tool:

```bash
npm uninstall -g daily-git-summary
```

## Usage Tips

- Run `daily-summary --help` to see all options
- Use `daily-summary --no-file` to preview in terminal before saving
- Use `daily-summary --verbose` to debug any issues
- Use `daily-summary --date 2026-01-06` to generate summary for a past date
