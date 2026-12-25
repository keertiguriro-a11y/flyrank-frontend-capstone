# AI-Assisted Workflow Drill: Round 1 vs. Round 2

## Overview
For this drill, I built a Profile & Delivery Settings form for my clothing store capstone project across two separate branches using two different AI tools. Round 1 was generated in Cursor (Grok) using a vague one-sentence prompt (`round-1-vague`). After hitting Cursor's free usage limit, I ran Round 2 in Claude web using a detailed, constraint-driven prompt (`round-2-detailed`).

## Round 1: Vague Prompt (`round-1-vague`)
- **Prompt:** `"Make a settings form."`
- **What happened:** Cursor generated a React component (`SettingsForm.jsx` and `SettingsForm.css`). At first, opening the file threw `ERR_CONNECTION_REFUSED` until I started the local server with `npm run dev`.
- **Correctness & Edge Cases:** Surprisingly, Round 1 produced a polished layout because it read my existing project context. When I tested an invalid email (`kirtu$90gmail.com`), it blocked saving and displayed `"Enter a valid email, like name@email.com."` Once corrected, it saved the data and persisted it across page refreshes using `localStorage` under `const STORAGE_KEY = "flyrank-settings"`. However, it built generic settings rather than clothing-store delivery fields (missing phone number and delivery address).

## Round 2: Detailed Prompt (`round-2-detailed`)
- **Prompt:** A structured specification requesting four specific fields (Full Name, Email Address, Phone Number, Delivery Address), inline red error messages, 375px mobile responsiveness, and automated verification tests.
- **What happened:** Claude generated both the HTML/CSS/JS form and a separate Python verification script (`settings-form.test.py`). Visually, the layout was simpler than Round 1's styled React UI, though it included the exact four delivery fields I requested. While typing my surname ("Goriro"), my browser/OS triggered an emoji/autocomplete suggestion ("gorilla"), highlighting the importance of proper HTML `autocomplete` attributes.

## Key AI Mistakes Caught & Review Effort
1. **Uninstalled Test Dependency (Round 2):** When asked to write and run tests, Claude generated a Python Playwright script (`from playwright.sync_api import sync_playwright`) that crashed with `ModuleNotFoundError: No module named 'playwright'` because Playwright was not installed in my Node/React environment.
2. **Scope & File Placement:** Round 1 guessed generic settings instead of delivery details, while Round 2 placed the test file in the root directory instead of `src/components/`.
3. **Review Effort:** Round 1 required zero prompt effort, and Cursor's agentic IDE workflow felt faster than copying code manually from Claude web—but Round 2's detailed prompt ensured exact domain fields and explicit validation rules were included from the start.
