# 🤖 MailSweep AI - Automated Gmail Manager

> **Reclaim your inbox with privacy-first, AI-powered email management.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19.2.3-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7.2.4-purple?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1.17-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)

An intelligent email cleanup tool that uses **local AI** (LM Studio) to automatically categorize, organize, and delete unwanted emails from your Gmail account. All AI processing happens on your machine - **no data is sent to external services**.

**Perfect for:** Email overload, subscription cleanup, spam management, automated inbox organization.

## 🎯 Features

- **🤖 AI-Powered Email Analysis**: Uses LM Studio (local LLM) to intelligently classify emails as DELETE, KEEP, or UNSURE
- **📧 Secure Gmail Integration**: Direct integration with Gmail API using OAuth 2.0
- **📋 Smart Rules Engine**: Create deletion rules based on sender, domain, subject keywords, or labels
- **✅ Approval Queue**: Review AI-recommended deletions before they're permanently removed
- **🧪 Dry Run Mode**: Test your rules and AI classifications without actually deleting emails
- **📊 Activity Tracking**: Complete history of all scans, deletions, and rule creations with timestamps
- **🗂️ Deleted Emails Archive**: View all deleted emails with deletion reasons and restore information
- **🎚️ Adjustable Confidence**: Set custom confidence thresholds to control deletion aggressiveness (0-100%)
- **🔒 Privacy First**: All AI analysis happens locally on your machine - no cloud services
- **⚡ Fast & Efficient**: Process hundreds of emails in minutes with intelligent batch processing
- **💾 Persistent Configuration**: All preferences saved securely in browser localStorage
- **🎨 Beautiful UI**: Modern, responsive interface built with React and Tailwind CSS

## ⚡ Quick Start (5 minutes)

```bash
# 1. Clone and install
git clone https://github.com/yourusername/mailsweep-ai.git
cd mailsweep-ai
npm install

# 2. Setup environment (copy template)
cp .env.example .env.local
# Edit .env.local with your Gmail Client ID

# 3. Start LM Studio
# Download from https://lmstudio.ai/ → Load a model → Start API server

# 4. Run the app
npm run dev
# Opens at http://localhost:5173
```

That's it! Configure your Gmail credentials in the Settings page.

## 📋 Prerequisites

Before running this project, ensure you have:

### 1. **Node.js & npm**
- **Minimum**: Node.js v16 or higher
- **Check version**: `node --version`
- **Install**: Download from [nodejs.org](https://nodejs.org/)

### 2. **LM Studio** (Local AI Model)
Essential for email analysis. This is what powers the AI classification.

- **Download**: [https://lmstudio.ai/](https://lmstudio.ai/)
- **Setup Steps**:
  1. Install LM Studio
  2. Open the application
  3. Load a model (recommended: Mistral 7B, Llama 2, or similar)
  4. Start the API server (usually automatic, default: `http://localhost:1234`)
  5. Verify it's running at `http://localhost:1234/v1/models` (should return JSON)

**Popular Models**:
- **Mistral 7B** - Fastest, good accuracy (recommended for most users)
- **Llama 2 7B** - Good balance of speed and quality
- **Neural Chat** - Optimized for conversation, decent classification
- **Orca** - Higher accuracy, slower (better hardware needed)

### 3. **Gmail API Credentials**
Required for secure OAuth authentication with your Gmail account.

**Step-by-step setup**:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Search for "Gmail API" and enable it
4. Go to "Credentials" → "Create Credentials" → "OAuth Client ID"
5. Choose "Web application"
6. Add authorized redirect URIs: `http://localhost:5173`
7. Copy your **Client ID** (looks like: `123456789.apps.googleusercontent.com`)
8. Save it - you'll need it in the app's Settings page

**Important**: 
- The Client ID itself is not highly sensitive (it's meant to be public)
- The app uses OAuth flow - you'll approve the connection via Google's login
- Your actual Gmail credentials are never sent to this app

## 🚀 Getting Started (Detailed)

### Step 1: Clone & Install

```bash
# Clone the repository
git clone https://github.com/yourusername/mailsweep-ai.git
cd mailsweep-ai

# Install dependencies
npm install
```

### Step 2: Configure Environment

```bash
# Copy the example environment file
cp .env.example .env.local

# Edit .env.local and add:
# VITE_GMAIL_CLIENT_ID=your_client_id_here
# VITE_LM_STUDIO_URL=http://localhost:1234
```

See `.env.example` for all available configuration options.

### Step 3: Start LM Studio

**Prerequisite**: LM Studio must be running and have a model loaded

1. Open LM Studio
2. Load a model (Mistral 7B recommended)
3. Start the API server (button usually on right side)
4. Verify: Visit `http://localhost:1234/v1/models` in your browser
   - You should see a JSON response with available models
5. Keep LM Studio open while using MailSweep

### Step 4: Start the Development Server

```bash
npm run dev
```

The application opens at `http://localhost:5173`

### Step 5: Initial Configuration

On first launch:

1. **Welcome Screen** appears - click "Connect Your Gmail"
2. **Settings Page** opens automatically
3. **Enter Gmail Client ID** (from Google Cloud Console)
4. **Click "Connect to Gmail"**
   - Opens Google login
   - Approve the requested permissions
   - Returns to app with active connection
5. **Verify LM Studio** connection
   - Should auto-detect your loaded model
   - Select model if multiple available
6. **Adjust Settings** (optional)
   - Confidence threshold: Higher = more aggressive deletion
   - Dry run mode: Test before actual deletion
7. **Done!** Return to Dashboard to start scanning

## 📖 How to Use

### 📊 Dashboard
Your home page with overall statistics and quick actions.

**Displays**:
- 📧 Total emails in inbox
- 🗑️ Total in Gmail trash
- 📋 Active rules count
- ⏳ Pending approvals
- 📈 Emails scanned & deleted today
- 🔌 Connection status (Gmail & LM Studio)

**Actions**:
- Start new email scan
- Quick access to all features
- Manual sync with Gmail
- View recent activity

**Pro Tips**:
- Check connection status before scanning
- Review recent activity for audit trail
- Use sync button to refresh email counts

### 🔍 Email Scan
Core feature - AI analyzes your emails and makes recommendations.

**How it works**:
1. Click "Scan Emails" on Dashboard
2. App fetches emails from inbox
3. AI classifies each email (takes ~5-30 seconds per email depending on model)
4. Shows results with AI confidence and reasoning
5. Creates suggested deletion rules automatically

**During scan**:
- Progress bar shows completion
- ETA updates as scanning progresses
- Can review results in real-time
- Pause not available (planned for v2)

**After scan**:
- Review each email's classification
- See AI's reasoning (e.g., "Newsletter subscription")
- Approval queue auto-populates with UNSURE/DELETE emails
- New rules appear in Rules Manager

**Tips**:
- Start with small batch (10-20 emails) to test AI behavior
- Use Dry Run mode first to see what would be deleted
- Adjust confidence threshold if too many false positives
- Larger models = better accuracy but slower

### 📋 Rules Manager
Create and manage automatic deletion rules.

**Types of Rules**:
- **Sender**: Match exact email address (e.g., `newsletter@company.com`)
- **Domain**: Match entire domain (e.g., `@marketing.com`)
- **Subject Keyword**: Match text in subject (e.g., `unsubscribe me`)
- **Label**: Match Gmail label (e.g., `Promotions`, `Social`)

**Actions**:
- ✅ Enable/disable rules without deleting
- ✏️ Edit rule patterns
- 🗑️ Delete rules
- 📥 Import/export rules as JSON

**Rule Sources**:
- **AI-Suggested**: Auto-created during scans
- **User-Created**: Manually added in this section

**Best Practices**:
- Start with email from known senders (newsletters)
- Test in Dry Run mode first
- Domain rules are broader, sender rules are precise
- Keep rules organized with clear patterns
- Review and disable rules you no longer need
- Back up important rules (use export)

### ✅ Approval Queue
Review all pending deletions before they happen.

**Shows**:
- Email from, subject, date
- Full email preview
- AI confidence score and reason
- Unsubscribe option (if available)

**Actions**:
- ✅ **Approve**: Move email to trash immediately
- ❌ **Reject**: Keep email in inbox, remember decision
- **Approve All**: Delete all pending (use with caution!)
- **Reject All**: Keep all pending emails

**Safety Features**:
- Review before deletion (not instant)
- Bulk actions require confirmation
- Can reject individual emails
- Email goes to trash (not permanently deleted)

**Tips**:
- Always review high-uncertainty emails (confidence 60-70%)
- Set confidence threshold high if you're cautious
- Use approval queue to train AI preferences
- Rejected emails help AI learn what NOT to delete

### 📊 Activity Log
Complete audit trail of all actions.

**Logged Events**:
- Email scans (count, results)
- Deletions (bulk and individual)
- Rule creation/modification/deletion
- Connection events
- Errors and warnings

**Features**:
- Search and filter by type
- Group by date and action
- Export for compliance/backup
- Clear old entries

**Use Cases**:
- Verify what was deleted
- Track rule creation dates
- Audit AI behavior
- Debug connection issues
- Compliance reporting

### 🗑️ Deleted Emails
Archive of all deleted emails - use this to restore if needed.

**Information Shown**:
- Sender, subject, date
- Deletion timestamp
- Why it was deleted (rule or AI reason)
- Original email snippet

**Features**:
- Filter by date range
- Search by sender or subject
- View full email details
- Bulk restore (back to inbox)
- Export deleted emails list

**Important**:
- This is just a record - emails are actually in Gmail trash
- From trash, you can restore to inbox within 30 days
- Email counts help verify deletions are working
- Keep for compliance/audit purposes

### ⚙️ Settings
Configure app behavior and connections.

**Gmail Settings**:
- Client ID input
- Connection status
- Manual reconnect button
- Account info display

**LM Studio Settings**:
- API URL configuration
- Model selection
- Available models display
- Connection test button

**Scan Settings**:
- **Confidence Threshold**: 0-100%
  - Higher = fewer deletions (safer)
  - Lower = more aggressive (more cleanup)
  - Default: 80% (good balance)
- **Dry Run Mode**: Test before actual deletion
  - Enable to see what would be deleted
  - Disables actual deletions
  - Useful for first-time users

**Data Management**:
- Export all data (rules, logs)
- Clear all data and reset
- View storage usage

**Tips**:
- Test with 80-85% confidence first
- Use Dry Run for first week
- Increase confidence if too many false positives
- Decrease if not aggressive enough
- Backup rules before major changes

## 🏗️ Project Architecture

### Directory Structure

```
📦 mailsweep-ai/
├── 📄 index.html                 # App entry point (HTML shell)
├── 📄 package.json              # Dependencies & scripts
├── 📄 tsconfig.json             # TypeScript configuration
├── 📄 vite.config.ts            # Vite bundler config
├── 📄 .env.example              # Environment variables template
├── 📄 .gitignore                # Git ignore rules
├── 📄 README.md                 # This file
├── 📄 SECURITY.md               # Security policies
├── 📄 CONTRIBUTING.md           # Contributing guidelines
│
├── 📁 src/
│   ├── 📄 main.tsx              # React app entry point
│   ├── 📄 App.tsx               # Main app component & routing
│   ├── 📄 types.ts              # TypeScript type definitions
│   ├── 📄 index.css             # Global styles (Tailwind)
│   │
│   ├── 📁 components/           # React UI components
│   │   ├── App.tsx              # Layout & page routing
│   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   ├── Dashboard.tsx        # Stats & overview
│   │   ├── EmailScan.tsx        # Email scanning interface
│   │   ├── RulesManager.tsx     # Rule creation & management
│   │   ├── ApprovalQueue.tsx    # Deletion approval interface
│   │   ├── ActivityLog.tsx      # Activity history
│   │   ├── DeletedEmails.tsx    # Deleted emails archive
│   │   ├── Settings.tsx         # Configuration page
│   │   ├── WelcomeScreen.tsx    # Initial welcome page
│   │   └── CongratsModal.tsx    # Success celebration modal
│   │
│   ├── 📁 services/             # External API integrations
│   │   ├── gmail.ts             # Gmail API client
│   │   │   ├── loadGapiAndGsi() - Load Google APIs
│   │   │   ├── initializeGmailClient() - OAuth init
│   │   │   ├── getEmailProfile() - User profile
│   │   │   ├── getInboxEmails() - Fetch inbox
│   │   │   ├── moveEmailsToTrash() - Delete emails
│   │   │   └── getTrashCount() - Trash stats
│   │   │
│   │   └── lmstudio.ts          # LM Studio API client
│   │       ├── testConnection() - Check connectivity
│   │       ├── analyzeEmails() - AI classification
│   │       └── generateRules() - Auto-rule creation
│   │
│   └── 📁 utils/                # Helper utilities
│       └── cn.ts                # CSS class merging helper
│
└── 📁 dist/                     # Build output (gitignored)
    └── (compiled app)
```

### Data Flow

```
User Input (Settings)
    ↓
App.tsx (State Management)
    ├→ Components (UI Rendering)
    ├→ Services (API Calls)
    │  ├→ Gmail API (Email fetching/deletion)
    │  └→ LM Studio (AI Classification)
    └→ localStorage (Persistence)
```

### Component Hierarchy

```
App
├── Sidebar (Navigation)
├── Dashboard (Page)
│   ├── StatsCard
│   └── RecentActivity
├── EmailScan (Page)
│   ├── ScanProgress
│   └── ResultsList
├── RulesManager (Page)
│   ├── RuleForm
│   └── RulesList
├── ApprovalQueue (Page)
│   ├── EmailCard
│   └── Actions
├── ActivityLog (Page)
│   └── LogEntries
├── DeletedEmails (Page)
│   └── EmailList
├── Settings (Page)
│   ├── GmailConfig
│   ├── LMStudioConfig
│   └── Preferences
└── WelcomeScreen (Initial page)
```

### Key Data Structures

**Email Message**:
```typescript
{
  id: string;
  from: string;
  subject: string;
  snippet: string;
  date: string;
  labelIds: string[];
  // ... more fields
}
```

**Deletion Rule**:
```typescript
{
  id: string;
  type: 'sender' | 'domain' | 'subject_keyword' | 'label';
  pattern: string;
  action: 'DELETE' | 'KEEP';
  enabled: boolean;
  source: 'ai' | 'user';
}
```

**AI Response**:
```typescript
{
  classifications: [
    {
      emailId: string;
      action: 'DELETE' | 'KEEP' | 'UNSURE';
      confidence: number; // 0-100
      reason: string;
    }
  ],
  suggestedRules: [
    {
      type: string;
      pattern: string;
      action: 'DELETE' | 'KEEP';
    }
  ]
}
```

---

## 🗺️ Roadmap

### v1.0 (Current - MVP)
- ✅ Basic email scanning & classification
- ✅ Gmail API integration
- ✅ LM Studio integration
- ✅ Rules management
- ✅ Approval queue
- ✅ Activity logging
- ✅ Settings management

### v1.1 (Planned)
- 🔄 Improved UI/UX
- 🔄 Better error messages
- 🔄 Performance optimization
- 🔄 Mobile UI improvements

### v2.0 (Future)
- 🔲 Cloud sync (sync data across devices)
- 🔲 Scheduled scans (run on timer)
- 🔲 Bulk email operations
- 🔲 Email templates/signatures
- 🔲 Advanced filtering
- 🔲 Multi-account support

### v3.0+ (Long-term)
- 🔲 Mobile native apps
- 🔲 Browser extensions
- 🔲 Outlook/Yahoo email support
- 🔲 Custom AI model training
- 🔲 API for integrations
- 🔲 Collaborative teams

## 🛠️ Build & Deployment

### Development

```bash
# Start dev server with hot reload
npm run dev

# Server runs at: http://localhost:5173
# HMR (Hot Module Reload) enabled for instant updates
# Full source maps for debugging
```

### Production Build

```bash
# Create optimized production build
npm run build

# Output directory: dist/
# Optimizations:
# - Tree-shaking (unused code removed)
# - Minification (smaller file sizes)
# - Code splitting (lazy loading)
# - Source maps for debugging

# Check build output
ls -la dist/
# typical sizes: ~500KB total
```

### Preview Production Build

```bash
# Preview the production build locally
npm run preview

# Useful to test:
# - Build output correctness
# - Production performance
# - Asset loading
```

### Deploy Options

**Option 1: Static Hosting (Recommended)**
- Netlify: `npm run build` → drag & drop `dist/`
- Vercel: Connect GitHub repo
- GitHub Pages: Store `dist/` in gh-pages branch
- AWS S3 + CloudFront: Upload `dist/` contents

**Option 2: Docker**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
RUN npm install -g serve
CMD ["serve", "-s", "dist", "-l", "3000"]
```

**Option 3: Self-Hosted**
```bash
# Build
npm run build

# Copy dist/ to web server (nginx, apache, etc)
# Serve static files from dist/ directory
# Ensure .env.local configured on deployment machine
```

### Pre-deployment Checklist

- [ ] Run `npm audit` - no critical vulnerabilities
- [ ] Run `npm run build` - no build errors
- [ ] Test at `npm run preview` - works correctly
- [ ] `.env.local` created (never commit!)
- [ ] All secrets in `.env.local`, not in code
- [ ] `.gitignore` properly configured
- [ ] Recent changes tested thoroughly
- [ ] Consider caching strategy (service workers)
- [ ] Performance optimized (lighthouse check)
- [ ] Security headers configured on server

## 🔒 Security & Privacy

- **Local AI Processing**: All email analysis is performed locally using LM Studio - no data is sent to external AI services
- **Gmail OAuth**: Uses OAuth 2.0 for secure Gmail authentication
- **Local Storage**: Configuration and rules are stored in browser localStorage
- **No External Dependencies**: No reliance on cloud AI services

## 🧬 Technology Stack

### Frontend
- **React 19.2.3** - Modern UI library with hooks
- **TypeScript 5.9.3** - Type-safe JavaScript
- **Vite 7.2.4** - Lightning-fast build tool
- **Tailwind CSS 4.1.17** - Utility-first styling
- **Lucide React 1.8.0** - Beautiful icon library

### APIs & Services
- **Gmail API v1** - Email management and OAuth
- **LM Studio** - Local LLM via OpenAI-compatible API
- **Browser APIs** - localStorage, crypto, fetch

### Infrastructure
- **Development**: Vite dev server with HMR
- **Build**: Vite bundler with Tree-shaking
- **Storage**: Browser localStorage (no server needed)
- **Authentication**: OAuth 2.0 with Google

### Key Dependencies
```json
{
  "react": "19.2.3",
  "react-dom": "19.2.3",
  "vite": "7.2.4",
  "typescript": "5.9.3",
  "tailwindcss": "4.1.17",
  "lucide-react": "1.8.0",
  "clsx": "2.1.1",
  "tailwind-merge": "3.4.0"
}
```

## 📝 Available Scripts

All scripts are run using `npm run <script>`:

| Script | Purpose | Usage |
|--------|---------|-------|
| `dev` | Start development server with HMR | Daily development |
| `build` | Create production build | Before deployment |
| `preview` | Preview production build locally | Test production build |
| `audit` | Check for npm vulnerabilities | Security check |
| `audit fix` | Auto-fix vulnerabilities | Security patching |
| `update` | Update dependencies safely | Maintenance |

**Development Workflow**:
```bash
npm run dev          # Start coding
npm run build        # Build for production
npm run preview      # Test production build
npm audit            # Check security
```

**Detailed Commands**:
```bash
# Start development (watches for changes, auto-reload)
npm run dev

# Build for production (optimized, minified)
npm run build

# Preview production build (test before deploying)
npm run preview

# Check dependency security
npm audit

# Fix security issues (may update versions)
npm audit fix

# Update all dependencies to latest
npm update

# Check outdated packages
npm outdated

# Clean npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules && npm install
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📄 License

This project is open source and available under the MIT License.

## ❓ Frequently Asked Questions

### Data & Privacy

**Q: Where is my Gmail data stored?**  
A: Nowhere! Your Gmail access token is stored only in your browser's localStorage on YOUR machine. We never send emails to external servers. All analysis happens locally with your LM Studio instance.

**Q: Can you see my emails?**  
A: No. We have zero access to your emails. The app runs entirely on your machine. You control the Gmail API credentials.

**Q: Is my data sent to any cloud service?**  
A: No. Everything happens locally:
- Email analysis: Your LM Studio instance (local)
- Storage: Your browser (local)
- No cloud services involved
- No data collection

**Q: What about the emails I mark for deletion?**  
A: They go to Gmail's Trash folder. From there, you can restore them within 30 days. They're not permanently deleted unless you empty trash.

---

### Usage & Features

**Q: How does the AI know what to delete?**  
A: The LLM analyzes email content, sender, subject, and metadata. It looks for patterns like:
- Newsletter-like content
- Promotional messages
- Spam indicators
- Known marketing domains

**Q: Can I trust the AI?**  
A: Start with Dry Run mode and small batches. Review emails in the Approval Queue before deletion. Set higher confidence thresholds (85%+) initially. The more you use it, the better the AI learns from your rejections.

**Q: How long does scanning take?**  
A: Depends on:
- Model size: Mistral 7B ≈ 30-60s per email (CPU), 5-10s (GPU)
- Number of emails: 50 emails = 25-50 minutes
- Your hardware: GPU much faster than CPU

**Q: Can I pause a scan?**  
A: Not currently. Plan for future versions. For now, refresh the page to stop (results will be lost).

**Q: What models work best?**  
A: Recommended ranking:
1. **Mistral 7B** - Best balance (fast & accurate)
2. **Llama 2 7B** - Good quality
3. **Neural Chat** - Fast but less accurate
4. **Larger models** - More accurate but slow

**Q: Can I use a remote LM Studio?**  
A: Yes! In Settings, change the LM Studio URL from `localhost` to your server IP/domain. Make sure it's accessible from your browser.

---

### Technical

**Q: What's the difference between Dry Run and Approval Queue?**  
A: 
- **Dry Run**: No deletions happen at all. Shows what WOULD be deleted.
- **Approval Queue**: Deletions are pending. You approve/reject each one.

Use Dry Run to test behavior. Use Approval Queue when confident.

**Q: Can I export my rules?**  
A: Yes! In Rules Manager, click "Export Rules" to download as JSON. You can import them later or share with others.

**Q: How much storage does this use?**  
A: Minimal:
- App code: ~500KB
- Settings & rules: <1MB typically
- Activity log: ~100KB per 100 entries
- Browser localStorage limit: Usually 5-10MB

**Q: Can I use this on multiple devices?**  
A: Not yet. The app stores data in one browser's localStorage. Plan for cloud sync in future versions.

**Q: Is there a mobile app?**  
A: Not yet. You can access the web app on mobile, but it's optimized for desktop. Mobile version planned.

**Q: Can I schedule automatic scans?**  
A: Not in current version. You manually start scans. Background scheduling planned for v2.

---

### Troubleshooting

**Q: "Client ID is invalid" error**  
A: 
1. Verify you copied the full Client ID from Google Cloud Console
2. It should look like: `123456789.apps.googleusercontent.com`
3. Not the Client Secret! Make sure it's the Client ID.

**Q: My approval queue is empty after scan**  
A: This means the AI only found emails to KEEP. Either:
1. Adjust confidence threshold lower (more deletions)
2. Try scanning promotional emails specifically
3. Use a better model

**Q: "No models available" in LM Studio**  
A:
1. Open LM Studio
2. Go to "Models" tab
3. Load a model (search "Mistral" or "Llama 2")
4. Wait for download to complete
5. Restart the API server
6. Refresh the app

---

## 📚 Additional Resources

- **[SECURITY.md](SECURITY.md)** - Security policies and practices
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Development guidelines
- **[Google Cloud Console](https://console.cloud.google.com/)** - Gmail API setup
- **[LM Studio](https://lmstudio.ai/)** - Download and documentation
- **[Gmail API Docs](https://developers.google.com/gmail/api)** - Official API reference
- **[React Docs](https://react.dev/)** - Framework documentation

---

## 💡 Tips & Tricks

### Getting Better Results

1. **Start conservative**: Set confidence to 90% for first week
2. **Review carefully**: Read approval queue items before confirming
3. **Test with Dry Run**: Always test new settings in dry run mode
4. **Use rule types well**:
   - Domains for broad categories (newsletters@xxx.com)
   - Senders for precise matches (billing@company.com)
   - Keywords for specific subjects (Unsubscribe)
5. **Batch similar emails**: Scan one type at a time for better rules

### Optimizing Performance

1. **Use GPU**: LM Studio with GPU is 5-10x faster
2. **Smaller model**: Mistral 7B much faster than 13B
3. **Fewer emails**: Scan 20-30 at a time rather than 100+
4. **Close other apps**: Free up RAM for LM Studio

### Staying Safe

1. **Backup important emails**: Export important conversations first
2. **Use approval queue**: Never auto-delete without review
3. **Start small**: Test with 10 emails first
4. **Review activity log**: Check what gets deleted
5. **Export rules regularly**: Backup your rule configuration

### Advanced Usage

1. **Combine rules**: Create both domain and sender rules
2. **Label-based cleanup**: Use Gmail labels for categorization
3. **Dry run regularly**: Test before changing settings
4. **Monitor trends**: Check activity log for patterns
5. **Iterate rules**: Refine rules based on results

## 🐛 Troubleshooting

### Gmail Connection Issues

**Problem**: "Failed to connect to Gmail"

**Solutions**:
1. Verify Client ID is correct (copy-paste from Google Cloud Console)
2. Check Gmail API is enabled:
   - Go to Google Cloud Console
   - Search "Gmail API"
   - Ensure it shows "API is enabled"
3. Configure OAuth consent screen:
   - In Google Cloud Console → "OAuth consent screen"
   - Add test users or publish app
   - Some users need their email added as test user
4. Verify redirect URI:
   - Google Cloud Console → Credentials → OAuth 2.0 Client ID
   - Authorized redirect URIs should include `http://localhost:5173`
5. Check browser console for errors:
   - Press F12 → Console tab
   - Look for error messages
   - Share detailed errors when seeking help

**Check Gmail Connection**:
```bash
# Verify Gmail API is accessible
curl https://www.googleapis.com/gmail/v1/users/me/profile \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### LM Studio Connection Issues

**Problem**: "Cannot connect to LM Studio"

**Solutions**:
1. Verify LM Studio is running:
   - Open LM Studio application
   - Check for API server indicator (usually shows "Server running")
   - Default should be `http://localhost:1234`

2. Check if API server is started:
   - Look for "Start Local Server" button in LM Studio
   - Click it if not already started
   - Wait for confirmation message

3. Verify a model is loaded:
   - In LM Studio, go to "Models" tab
   - Load a model if none selected (Mistral 7B recommended)
   - Model must be loaded before starting server

4. Test connectivity:
   ```bash
   # Test if LM Studio is running
   curl http://localhost:1234/v1/models
   # Should return JSON with available models
   ```

5. Check custom URL:
   - If you use custom URL in settings, verify it's correct
   - Common issues: typo, wrong port, firewall blocking

6. Check browser DevTools:
   - Press F12 → Network tab
   - Attempt connection
   - Look for failed requests to `http://localhost:1234`
   - Check CORS errors (less likely for localhost)

---

### Slow Email Scanning

**Problem**: Scanning takes too long

**Causes & Solutions**:
1. **Large model** (Orca, Mistral 13B)
   - Use smaller, faster model (Mistral 7B, Neural Chat)
   - Faster = less accurate trade-off

2. **Many emails**
   - Start with smaller batches (10-20 emails)
   - Scan more after understanding behavior

3. **Low-end hardware**
   - Use quantized models (Q4, Q5 instead of FP16)
   - Close other applications
   - More RAM needed for larger models

4. **Network latency**
   - If LM Studio on different machine, network speed matters
   - Use localhost if possible

5. **GPU not used**
   - Check LM Studio settings for GPU acceleration
   - Ensure GPU drivers are up to date
   - Restart LM Studio after GPU setup

**Typical Speed**:
- Mistral 7B on CPU: 30-60 seconds/email
- Mistral 7B on GPU: 5-10 seconds/email
- Smaller models: Faster but less accurate

---

### High False Positive Rate

**Problem**: Too many emails marked for deletion that shouldn't be

**Solutions**:
1. **Increase confidence threshold**:
   - Go to Settings
   - Increase from 80% to 85-90%
   - More conservative = fewer deletions

2. **Use better model**:
   - Switch to more capable model (Mistral > Neural Chat > Smaller models)
   - Retrain with better model in mind

3. **Review AI feedback**:
   - Check approval queue carefully
   - Reject emails that shouldn't be deleted
   - This trains the system

4. **Check email content**:
   - Some emails are genuinely similar to spam
   - Read email previews before approving

---

### Gmail API Rate Limiting

**Problem**: "Rate limit exceeded" errors

**Info**:
- Gmail API has quota limits:
  - Default: 250 requests/minute
  - Each email = multiple API calls

**Solutions**:
1. Scan fewer emails per session
2. Space out scanning (not continuously)
3. Request quota increase from Google Cloud Console
4. Optimize code (cache results, batch requests)

---

### Data Not Saving

**Problem**: Settings/rules not persisting after refresh

**Solutions**:
1. Check browser localStorage is enabled:
   - Chrome: Settings → Privacy → Clear browsing data (don't check localStorage)
   - Firefox: Settings → Privacy → Cookies (allow for localhost)
   - Safari: Privacy tab → Local storage enabled

2. Check browser private/incognito mode:
   - localStorage doesn't persist in private mode
   - Use normal window

3. Browser storage limit:
   - localStorage limit usually 5-10MB
   - If lots of data, clear old activity logs in Settings

4. Check browser console for errors:
   - Press F12 → Console
   - Look for "QuotaExceededError"

---

### App Not Starting

**Problem**: `npm run dev` fails

**Solutions**:
1. Check Node version: `node --version` (need v16+)
2. Clear npm cache: `npm cache clean --force`
3. Reinstall dependencies: `rm -rf node_modules && npm install`
4. Check for port conflicts: `npm run dev` uses port 5173
5. Try different port: `npm run dev -- --port 3000`

---

### Need More Help?

1. **Check the docs**:
   - See [SECURITY.md](SECURITY.md) for security questions
   - See [CONTRIBUTING.md](CONTRIBUTING.md) for development help

2. **Enable debug mode**:
   - Open browser DevTools (F12)
   - Console shows detailed error messages
   - Network tab shows API calls

3. **Check GitHub Issues**:
   - Browse existing issues for similar problems
   - Search error messages online

4. **Report a bug**:
   - Include error message from console
   - Include LM Studio model name
   - Include steps to reproduce
   - Include browser and OS
---

## 🔒 Security & Privacy Guarantee

### Your Data is Private

✅ **Local Processing**: All emails analyzed on YOUR machine, never sent to cloud  
✅ **No Tracking**: Zero analytics, no user tracking, no telemetry  
✅ **No Collection**: We don't collect, store, or analyze your data  
✅ **No Servers**: App runs entirely in your browser, no backend  
✅ **Open Source**: Code is public, fully auditable  
✅ **No Ads**: No advertising, no sponsored content  
✅ **No Selling**: Your data is never sold or shared  

For complete security documentation, see [SECURITY.md](SECURITY.md).

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Development guidelines
- Setup instructions
- Code standards
- Pull request process
- Security-first practices

Quick Start:
```bash
git checkout -b feature/your-feature
npm install && npm run dev
# Make changes...
git commit -m "Description"
git push origin feature/your-feature
```

---

## 📄 License

MIT License - free to use commercially, modify, and distribute. See LICENSE file for details.

---

## 🎉 Get Started Today!

**Ready to reclaim your inbox?**

1. [⬇️ Download LM Studio](https://lmstudio.ai/)
2. [🔐 Get Gmail API Credentials](https://console.cloud.google.com/)
3. [📚 Follow the Quick Start](#-quick-start-5-minutes)
4. [🚀 Deploy and enjoy!](#-build--deployment)

---

**Made with ❤️ for email sanity everywhere**  
Questions? Check [Troubleshooting](#-troubleshooting) or open a GitHub issue!
