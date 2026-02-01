# @migrateforce/cli

CLI tool for managing MigrateForce skills and MCP servers.

## Installation

```bash
npm install -g @migrateforce/cli
```

Or use directly with npx:

```bash
npx @migrateforce/cli skill add patient-intake
```

## Commands

### Skills

```bash
# Add a skill from the library
migrateforce skill add patient-intake

# Initialize a new skill from template
migrateforce skill init my-new-skill

# Validate a skill file
migrateforce skill validate ./skills/my-skill/SKILL.md

# Validate all skills
migrateforce skill validate --all

# List available skills
migrateforce skill list
```

## Quick Start

### Add an existing skill

```bash
# Add the patient-intake skill to your project
npx @migrateforce/cli skill add patient-intake

# The skill is created at ./skills/patient-intake/SKILL.md
```

### Create a new skill

```bash
# Initialize a new skill from template
npx @migrateforce/cli skill init my-custom-skill

# Edit the generated SKILL.md
code ./skills/my-custom-skill/SKILL.md

# Validate your skill
npx @migrateforce/cli skill validate ./skills/my-custom-skill/SKILL.md
```

## Directory Structure

After adding skills, your project will have:

```
your-project/
├── skills/
│   ├── patient-intake/
│   │   └── SKILL.md
│   └── my-custom-skill/
│       └── SKILL.md
└── package.json
```

## SKILL.md Format

Skills use YAML frontmatter + Markdown:

```yaml
---
name: my-skill
description: What the skill does and when to use it
license: MIT
metadata:
  industry: healthcare
  complexity: medium
---

## Summary

Detailed description...

## Inputs

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| field | string | yes | Description |

## Outputs

| Field | Type | Description |
|-------|------|-------------|
| result | object | Description |
```

## Using with Agents

Skills provide context for AI agents:

```typescript
import { loadSkill } from '@migrateforce/skills';

const skill = await loadSkill('./skills/patient-intake/SKILL.md');

// Use skill.body as context for your agent
const systemPrompt = `You are an AI assistant with the following skill:

${skill.body}

Use this skill when the user's request matches the described use case.`;
```

## Links

- [Skills Library](https://github.com/migrateforce/migrateforce-skills)
- [MCP Generator](https://github.com/migrateforce/migrateforce-mcp)
- [Documentation](https://migrateforce.com/docs)

## License

MIT
