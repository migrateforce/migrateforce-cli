# MigrateForce

**Turn your legacy systems into Skills that agents can use.**

We liberate enterprise knowledge from legacy SaaS and transform it into agent-ready capabilities that compound in value over time.

---

## What We Build

| Repository                                                                      | Description                               | License   |
| ------------------------------------------------------------------------------- | ----------------------------------------- | --------- |
| [**@migrateforce/skills**](https://github.com/migrateforce/migrateforce-skills) | Skills library + SKILL.md specification   | MIT       |
| [**@migrateforce/cli**](https://github.com/migrateforce/migrateforce-cli)       | End-user CLI: convert, lint, skills, auth | MIT       |
| migrateforce-agent                                                              | Reference agent implementation            | Coming Q2 |

---

## The Two Primitives

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│   SKILLS = What to do (knowledge, context, playbooks, constraints)  │
│   MCP    = How to do it (tools, actions, API calls, integrations)   │
│                                                                     │
│   Combined = Complete solutions that AI agents can execute          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Skills are portable.** SKILL.md works anywhere—not locked to any vendor.

**Skills are composable.** Agents combine Skills into complex workflows.

**Skills compound.** More Skills = more valuable platform.

---

## Quick Start

```bash
# Convert a REST API to an MCP server
npx @migrateforce/cli convert --spec openapi.yaml --base-url https://api.example.com

# Add a skill to your project
npx @migrateforce/cli skill add patient-intake

# Validate your skill
npx @migrateforce/cli skill validate
```

---

## The SKILL.md Format

Skills follow the Anthropic Agent Skills specification:

```yaml
---
name: patient-intake-automation
description: Automates patient intake for healthcare practices
metadata:
  industry: healthcare
  complexity: medium
  value_driver: cost_reduction
---

## Summary
Automates patient intake by extracting form data, validating insurance,
and pre-populating EHR records.

## Inputs Required
- patient_form: Completed intake form
- insurance_info: Policy details

## Outputs
- patient_record: Validated data for EHR
- eligibility_status: Insurance verification result
```

---

## Philosophy

| Principle                         | What It Means                                      |
| --------------------------------- | -------------------------------------------------- |
| **Open Source First**             | Core tools are MIT licensed—use anywhere           |
| **Sovereignty Over Subscription** | You own your Skills, no lock-in, no per-seat taxes |
| **Local-First**                   | Skills run in your VPC, not our cloud              |
| **Model Independence**            | Swap LLMs without changing Skills                  |

---

## Links

🌐 [migrateforce.com](https://www.migrateforce.com) — Skills Directory & Assessment Engine

📚 [Documentation](https://www.migrateforce.com/docs) — Guides and API reference

💬 [X](https://x.com/migrateforce) — Community

---

<p align="center">
  <sub>Built for enterprises escaping legacy SaaS prisons</sub>
</p>
