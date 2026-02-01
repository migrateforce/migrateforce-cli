#!/usr/bin/env node
/**
 * @migrateforce/cli
 * CLI tool for managing MigrateForce skills and MCP servers
 */
import { Command } from 'commander';
import { mkdir, writeFile, readFile, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { execSync } from 'child_process';

const program = new Command();

const COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
  bold: '\x1b[1m',
};

function colorize(text: string, color: keyof typeof COLORS): string {
  return `${COLORS[color]}${text}${COLORS.reset}`;
}

function log(message: string): void {
  console.log(message);
}

function success(message: string): void {
  console.log(`${colorize('✓', 'green')} ${message}`);
}

function error(message: string): void {
  console.error(`${colorize('✗', 'red')} ${message}`);
}

function info(message: string): void {
  console.log(`${colorize('ℹ', 'blue')} ${message}`);
}

/**
 * Generate a SKILL.md template
 */
function generateSkillTemplate(name: string): string {
  return `---
name: ${name}
description: Add a brief description of what this skill does and when to use it
license: MIT
metadata:
  industry: general
  complexity: medium
  value_driver: efficiency
allowed-tools: Read, Write, Edit
---

## Summary

Describe what this skill accomplishes and the context in which it should be used.

## Inputs

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| input_field | string | yes | Description of this input |

## Outputs

| Field | Type | Description |
|-------|------|-------------|
| output_field | string | Description of this output |

## Workflow

1. **Step One**
   - First action
   - Second action

2. **Step Two**
   - Continue the workflow

## Example Usage

\`\`\`
Agent: I'll help you with ${name}...
\`\`\`
`;
}

program
  .name('migrateforce')
  .description('CLI for managing MigrateForce skills and MCP servers')
  .version('0.1.0');

// Skill commands
const skillCmd = program
  .command('skill')
  .description('Manage skills');

// skill add <name>
skillCmd
  .command('add <name>')
  .description('Add a skill from the migrateforce-skills library')
  .option('-d, --dir <directory>', 'Target directory', './skills')
  .action(async (name: string, options: { dir: string }) => {
    const targetDir = join(options.dir, name);
    const skillFile = join(targetDir, 'SKILL.md');

    log(`\n${colorize('MigrateForce CLI', 'bold')}\n`);
    info(`Adding skill: ${colorize(name, 'cyan')}`);

    // Check if skill already exists
    if (existsSync(skillFile)) {
      error(`Skill ${name} already exists at ${skillFile}`);
      process.exit(1);
    }

    try {
      // Try to fetch from GitHub
      const rawUrl = `https://raw.githubusercontent.com/migrateforce/migrateforce-skills/main/skills/${name}/SKILL.md`;

      info(`Fetching from migrateforce-skills repository...`);

      const response = await fetch(rawUrl);

      if (!response.ok) {
        if (response.status === 404) {
          error(`Skill "${name}" not found in migrateforce-skills library`);
          log(`\n${colorize('Available options:', 'gray')}`);
          log(`  - Browse skills at: https://github.com/migrateforce/migrateforce-skills/tree/main/skills`);
          log(`  - Create a new skill: ${colorize('migrateforce skill init ' + name, 'cyan')}`);
          process.exit(1);
        }
        throw new Error(`Failed to fetch skill: ${response.statusText}`);
      }

      const content = await response.text();

      // Create directory and write file
      await mkdir(targetDir, { recursive: true });
      await writeFile(skillFile, content, 'utf-8');

      success(`Created ${skillFile}`);
      log(`\n${colorize('Next steps:', 'gray')}`);
      log(`  1. Review the skill: ${colorize(`cat ${skillFile}`, 'cyan')}`);
      log(`  2. Customize as needed`);
      log(`  3. Use in your agent\n`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      error(`Failed to add skill: ${message}`);
      process.exit(1);
    }
  });

// skill init <name>
skillCmd
  .command('init <name>')
  .description('Initialize a new skill from template')
  .option('-d, --dir <directory>', 'Target directory', './skills')
  .action(async (name: string, options: { dir: string }) => {
    const targetDir = join(options.dir, name);
    const skillFile = join(targetDir, 'SKILL.md');

    log(`\n${colorize('MigrateForce CLI', 'bold')}\n`);
    info(`Initializing skill: ${colorize(name, 'cyan')}`);

    // Validate name
    const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!namePattern.test(name)) {
      error('Skill name must contain only lowercase letters, numbers, and hyphens');
      error('Example: patient-intake, lead-scoring, invoice-processing');
      process.exit(1);
    }

    // Check if exists
    if (existsSync(skillFile)) {
      error(`Skill ${name} already exists at ${skillFile}`);
      process.exit(1);
    }

    try {
      // Create directory and template
      await mkdir(targetDir, { recursive: true });
      await writeFile(skillFile, generateSkillTemplate(name), 'utf-8');

      success(`Created ${skillFile}`);
      log(`\n${colorize('Next steps:', 'gray')}`);
      log(`  1. Edit the skill: ${colorize(`code ${skillFile}`, 'cyan')}`);
      log(`  2. Add description, inputs, outputs, and workflow`);
      log(`  3. Validate: ${colorize('migrateforce skill validate ' + skillFile, 'cyan')}\n`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      error(`Failed to create skill: ${message}`);
      process.exit(1);
    }
  });

/**
 * Basic frontmatter validation (no external deps)
 */
function validateSkillContent(content: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check for frontmatter
  if (!content.startsWith('---')) {
    errors.push('SKILL.md must start with YAML frontmatter (---)');
    return { valid: false, errors };
  }

  const endIndex = content.indexOf('---', 3);
  if (endIndex === -1) {
    errors.push('SKILL.md frontmatter is not closed (missing ---)');
    return { valid: false, errors };
  }

  const frontmatter = content.substring(3, endIndex).trim();

  // Check for required fields
  if (!frontmatter.includes('name:')) {
    errors.push('Missing required field: name');
  }
  if (!frontmatter.includes('description:')) {
    errors.push('Missing required field: description');
  }

  // Validate name format
  const nameMatch = frontmatter.match(/name:\s*([^\n]+)/);
  if (nameMatch) {
    const name = nameMatch[1].trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      errors.push(`Invalid name format: "${name}" - must be lowercase with hyphens`);
    }
  }

  return { valid: errors.length === 0, errors };
}

// skill validate [file]
skillCmd
  .command('validate [file]')
  .description('Validate a skill file or all skills')
  .option('-a, --all', 'Validate all skills in skills/ directory')
  .action(async (file: string | undefined, options: { all?: boolean }) => {
    log(`\n${colorize('MigrateForce CLI', 'bold')}\n`);

    try {
      if (options.all) {
        info('Validating all skills in skills/ directory...');

        // Simple directory scan
        const { readdirSync, statSync } = await import('fs');
        const skillsDir = './skills';

        if (!existsSync(skillsDir)) {
          error('skills/ directory not found');
          process.exit(1);
        }

        const dirs = readdirSync(skillsDir).filter((d) => {
          const path = join(skillsDir, d);
          return statSync(path).isDirectory();
        });

        if (dirs.length === 0) {
          error('No skill directories found');
          process.exit(1);
        }

        let passed = 0;
        let failed = 0;

        for (const dir of dirs) {
          const skillFile = join(skillsDir, dir, 'SKILL.md');
          if (!existsSync(skillFile)) continue;

          const content = await readFile(skillFile, 'utf-8');
          const result = validateSkillContent(content);

          if (result.valid) {
            success(skillFile);
            passed++;
          } else {
            error(`${skillFile}: ${result.errors.join(', ')}`);
            failed++;
          }
        }

        log(`\n${passed} passed, ${failed} failed`);

        if (failed > 0) process.exit(1);
      } else if (file) {
        info(`Validating ${file}...`);
        const content = await readFile(file, 'utf-8');
        const result = validateSkillContent(content);

        if (result.valid) {
          success('Validation passed');
        } else {
          error('Validation failed');
          for (const e of result.errors) {
            log(`  ${colorize('✗', 'red')} ${e}`);
          }
          process.exit(1);
        }
      } else {
        error('Please specify a file or use --all');
        process.exit(1);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      error(`Validation failed: ${message}`);
      process.exit(1);
    }
  });

// skill list
skillCmd
  .command('list')
  .description('List available skills from the library')
  .option('--industry <industry>', 'Filter by industry')
  .action(async (options: { industry?: string }) => {
    log(`\n${colorize('MigrateForce Skills Library', 'bold')}\n`);

    try {
      const response = await fetch(
        'https://api.github.com/repos/migrateforce/migrateforce-skills/contents/skills'
      );

      if (!response.ok) {
        throw new Error('Failed to fetch skills list');
      }

      const data = await response.json() as Array<{ name: string; type: string }>;
      const skills = data
        .filter((item) => item.type === 'dir')
        .map((item) => item.name);

      if (skills.length === 0) {
        info('No skills found in the library');
        return;
      }

      log(`${colorize('Available skills:', 'gray')}\n`);
      for (const skill of skills) {
        log(`  ${colorize('•', 'cyan')} ${skill}`);
      }

      log(`\n${colorize('Total:', 'gray')} ${skills.length} skill(s)`);
      log(`\n${colorize('To add a skill:', 'gray')} migrateforce skill add <name>`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      error(`Failed to list skills: ${message}`);
      log(`\nBrowse online: https://github.com/migrateforce/migrateforce-skills/tree/main/skills`);
    }
  });

program.parse();
