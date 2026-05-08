# MailSweep

MailSweep is a desktop web application that connects to your Gmail account and uses a local language model (via LM Studio) to analyze, classify, and clean your inbox automatically.

---

## Overview

MailSweep runs entirely on your machine. Emails are processed locally — nothing is sent to external services. Gmail authentication uses OAuth 2.0, and AI classification is handled by a model you run yourself through LM Studio.

---

## Features

- **Local AI classification** — Uses your own LM Studio model to classify emails as DELETE, KEEP, or UNSURE
- **Gmail OAuth integration** — Secure connection to your Gmail account via the official API
- **Rule engine** — Create and manage deletion rules based on sender, domain, subject keywords, or labels
- **Approval queue** — Review AI recommendations before any emails are permanently deleted
- **Dry run mode** — Test your rules without making any changes
- **Activity log** — Complete audit trail of all scans, deletions, and rule changes
- **Deleted emails archive** — Review what was flagged and why, with timestamps
- **Confidence threshold** — Adjust how aggressive the AI should be (0–100%)
- **Export/import** — Backup and restore your rules and settings as JSON

---

## Prerequisites

- **Node.js** 16 or higher
- **LM Studio** with a model loaded and the API server running (default: `http://localhost:1234`)
- **Google Cloud project** with the Gmail API enabled and an OAuth 2.0 Client ID configured

### Gmail API Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Gmail API**
4. Go to **Credentials** and create an **OAuth 2.0 Client ID** (Web application)
5. Add `http://localhost:5173` as an authorized redirect URI
6. Copy the Client ID — you will paste it into the app's Settings page

### LM Studio Setup

1. Download [LM Studio](https://lmstudio.ai/)
2. Open the app and download a chat model (Mistral 7B recommended for speed and accuracy)
3. Load the model
4. Click **Start Server** to enable the local API (default port: 1234)

---

## Quick Start

```bash
git clone https://github.com/H-Ossama/automated-ai-gmail-manager.git
cd automated-ai-gmail-manager
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

On the welcome screen, click **Open Settings** and enter your Gmail Client ID. The app will auto-detect LM Studio if it's running with a model loaded.

---

## Usage Guide

### Dashboard

The home screen shows your inbox statistics, connection status, active rules, and pending approvals. From here you can start a scan, manage rules, or review the approval queue.

### Email Scan

Click **Start Scan** to begin analyzing emails. The AI processes each email through your local LM Studio model and classifies it. Results are split into three categories:

- **Delete** — High confidence, auto-flagged for deletion
- **Unsure** — Medium confidence, sent to the approval queue
- **Keep** — Low confidence, left in the inbox

Run in **Dry Run mode** to preview what would happen without making any changes.

### Rules Manager

Create custom rules to automatically flag emails:

- **Sender** — Match a specific email address
- **Domain** — Match an entire domain (e.g., `@newsletter.example`)
- **Subject keyword** — Match text anywhere in the subject line
- **Label** — Match a Gmail label

Each rule can be toggled on or off. Rules can be exported and imported as JSON.

### Approval Queue

Emails flagged as "unsure" appear here with the AI's reasoning and confidence score. Approve to move them to trash, reject to keep them, or create a new rule based on the pattern.

### Activity Log

A chronological feed of all actions — scans, deletions, rule changes, and connection events. Use it to audit what MailSweep has done and debug issues.

### Deleted Emails

An archive of every email that has been moved to trash, including the reason, timestamp, and what triggered the deletion.

### Settings

- Gmail Client ID — update or reconnect your account
- LM Studio URL — default is `http://localhost:1234`
- Model selection — choose which loaded model to use
- Confidence threshold — control how aggressive deletions are
- Dry run mode — toggle test mode on or off
- Reset all — clear all data and start fresh

---

## Project Structure

```
src/
  components/
    ActivityLog.tsx     — Activity history feed
    ApprovalQueue.tsx   — Review pending deletions
    CongratsModal.tsx   — Scan completion modal
    Dashboard.tsx       — Main dashboard
    DeletedEmails.tsx   — Trash archive
    EmailScan.tsx       — Scan interface
    RulesManager.tsx    — Rule creation and management
    Settings.tsx        — App configuration
    Sidebar.tsx         — Navigation
    WelcomeScreen.tsx   — First-run landing page
  services/
    gmail.ts            — Gmail API integration
    lmstudio.ts         — LM Studio API client
  App.tsx               — Root component and state management
  types.ts              — TypeScript interfaces
  index.css             — Global styles
  main.tsx              — Application entry point
```

---

## Technology Stack

- **React 19** with TypeScript
- **Vite 7** for development and builds
- **Tailwind CSS 4** for styling
- **Lucide React** for icons
- **Gmail API v1** for email access
- **LM Studio** as the local LLM backend

---

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Create production build
npm run preview  # Preview production build locally
```

---

## Security & Privacy

All email processing happens on your own machine through LM Studio. No email data is transmitted to external services. Gmail authentication uses OAuth 2.0 — the app never stores your password. Configuration and rules are stored in your browser's localStorage and never leave your device.

---

## Troubleshooting

### Gmail connection fails
- Verify your Client ID is correct
- Ensure the Gmail API is enabled in Google Cloud Console
- Check that the OAuth consent screen is fully configured
- Confirm the redirect URI includes `http://localhost:5173`

### LM Studio not detected
- Make sure LM Studio is running with a model loaded
- Confirm the API server is active (default: `http://localhost:1234`)
- Check the URL in Settings matches your LM Studio configuration
- Visit `http://localhost:1234/v1/models` in your browser — it should return JSON

### Slow scanning
- Use a smaller model (7B instead of 13B+)
- Enable GPU acceleration in LM Studio settings
- Close other applications to free up memory and VRAM
- Scan in batches rather than all at once

---

## Contributing

Contributions are welcome. Please open an issue or submit a pull request with a clear description of the change. Make sure to test your changes before submitting.

---

## License

MIT