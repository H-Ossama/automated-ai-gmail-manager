# Automated AI Gmail Manager

An intelligent email cleanup tool that uses local AI (LM Studio) to automatically categorize, organize, and delete unwanted emails from your Gmail account. Powered by a React + TypeScript frontend with Vite.

## 🎯 Features

- **AI-Powered Email Analysis**: Uses LM Studio (local LLM) to intelligently classify emails as DELETE, KEEP, or UNSURE
- **Gmail Integration**: Direct integration with Gmail API for secure email management
- **Smart Rules Engine**: Create and manage deletion rules based on sender, domain, subject keywords, or labels
- **Approval Queue**: Review AI-recommended deletions before they're permanently removed
- **Dry Run Mode**: Test your rules and AI classifications without actually deleting emails
- **Activity Log**: Complete history of all scans, deletions, and rule creations
- **Deleted Emails Archive**: View all emails that have been deleted with timestamps
- **Confidence Thresholds**: Adjust AI confidence thresholds to control deletion aggressiveness
- **Local Processing**: All AI analysis happens locally on your machine for privacy

## 📋 Prerequisites

Before running this project, you'll need:

1. **Node.js** (v16 or higher)
2. **LM Studio** installed and running with a model loaded
   - Download from [LM Studio](https://lmstudio.ai/)
   - Start LM Studio and load a model (e.g., Mistral, Llama 2)
   - Ensure the API server is running (default: `http://localhost:1234`)
3. **Gmail API Credentials**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project
   - Enable the Gmail API
   - Create an OAuth 2.0 Client ID (Web application)
   - Copy the Client ID for use in the Settings page

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 3. Configure the Application

When you first launch the app:

1. **Connect to Gmail**:
   - Go to Settings
   - Enter your Gmail API Client ID
   - Click "Connect to Gmail"
   - Authorize the application to access your Gmail

2. **Connect to LM Studio**:
   - Ensure LM Studio is running with a model loaded
   - In Settings, verify the LM Studio URL (default: `http://localhost:1234`)
   - The app will auto-detect available models

3. **Set Preferences**:
   - Adjust confidence threshold (default: 80%)
   - Enable/disable dry run mode for testing

## 📖 How to Use

### Dashboard
View overall statistics including:
- Total emails scanned
- Total emails deleted
- Gmail trash count
- Active rules

### Email Scan
1. Click "Scan Emails" to analyze your inbox
2. The AI will classify each email and suggest deletion rules
3. Review the scan results
4. Approve or modify suggestions

### Rules Manager
- View all existing deletion rules (both user-created and AI-suggested)
- Create custom rules for common patterns
- Enable/disable rules
- Delete rules you no longer need

### Approval Queue
- Review all emails pending deletion
- Approve individual deletions
- Reject emails to keep them
- Batch approve multiple emails

### Activity Log
- Complete history of all actions
- Track when rules were created
- Monitor scan results and deletions
- Debug issues with activity details

### Deleted Emails
- View archive of all deleted emails
- Filter by date range
- See deletion reasons

### Settings
- Gmail API configuration
- LM Studio connection settings
- Model selection
- Confidence threshold adjustment
- Dry run mode toggle

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ActivityLog.tsx       # Activity history display
│   ├── ApprovalQueue.tsx     # Approval management interface
│   ├── CongratsModal.tsx     # Success celebration modal
│   ├── Dashboard.tsx         # Main statistics dashboard
│   ├── DeletedEmails.tsx     # Archive of deleted emails
│   ├── EmailScan.tsx         # Email scanning interface
│   ├── RulesManager.tsx      # Rule creation and management
│   ├── Settings.tsx          # Configuration page
│   ├── Sidebar.tsx           # Navigation sidebar
│   └── WelcomeScreen.tsx     # Initial welcome screen
├── services/
│   ├── gmail.ts              # Gmail API integration
│   └── lmstudio.ts           # LM Studio AI integration
├── utils/
│   └── cn.ts                 # Utility functions
├── App.tsx                   # Main application component
├── types.ts                  # TypeScript type definitions
├── index.css                 # Global styles
└── main.tsx                  # Application entry point
```

## 🛠️ Build & Deploy

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

## 🔒 Security & Privacy

- **Local AI Processing**: All email analysis is performed locally using LM Studio - no data is sent to external AI services
- **Gmail OAuth**: Uses OAuth 2.0 for secure Gmail authentication
- **Local Storage**: Configuration and rules are stored in browser localStorage
- **No External Dependencies**: No reliance on cloud AI services

## 🧬 Technology Stack

- **Frontend**: React 19.2.3 with TypeScript
- **Build Tool**: Vite 7.2.4
- **Styling**: Tailwind CSS 4.1.17
- **UI Icons**: Lucide React 1.8.0
- **Local LLM**: LM Studio (via OpenAI-compatible API)
- **Gmail API**: Google Gmail API v1

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📄 License

This project is open source and available under the MIT License.

## ⚠️ Important Notes

- **Dry Run Mode**: Always test with dry run mode enabled first before allowing actual deletions
- **Backup**: Ensure you have backups of important emails before running automatic deletions
- **API Quotas**: Be aware of Gmail API quota limits (default 250 calls/minute)
- **Model Performance**: AI classification quality depends on the LM Studio model used

## 🐛 Troubleshooting

### Gmail Connection Issues
- Verify your Client ID is correct
- Ensure the Gmail API is enabled in Google Cloud Console
- Check that OAuth consent screen is configured

### LM Studio Connection Issues
- Ensure LM Studio is running: `http://localhost:1234`
- Verify a model is loaded in LM Studio
- Check the LM Studio URL in Settings

### Slow Scanning
- This depends on your LM Studio model performance
- Consider using a faster, smaller model
- Larger models provide better accuracy but are slower

## 📞 Support

For issues and questions, please open an issue on the project repository.
