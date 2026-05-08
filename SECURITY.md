# Security Policy

## 🔒 Data Protection & Privacy

### What Data is Stored Locally
- **Browser Local Storage Only**: All user preferences, rules, and configuration are stored in your browser's localStorage
- **No Cloud Storage**: No data is sent to external servers
- **No Data Collection**: We do not collect, store, or analyze user data

### Sensitive Information Management

#### Gmail API Credentials
- **Client ID**: User-provided in Settings. Never committed to the repository.
- **Access Tokens**: Stored only in browser localStorage, cleared when user disconnects.
- **OAuth Flow**: Uses standard Google OAuth 2.0. Never send credentials to untrusted services.

#### LM Studio Connection
- **API URL**: Configured locally (default: http://localhost:1234)
- **No Authentication Tokens**: LM Studio runs locally without authentication
- **Data Sent to LM Studio**: Only email content necessary for analysis

### Best Practices for Users

1. **Never commit sensitive credentials**
   - `.env` files with real credentials should not be committed
   - Use `.env.example` as a template instead

2. **Use OAuth for Gmail**
   - Always use official Google OAuth login
   - Never enter your Google password directly into the app

3. **Keep LM Studio Secure**
   - Run LM Studio on localhost only
   - Do not expose LM Studio to the internet

4. **Regular Security Updates**
   - Keep dependencies up to date: `npm audit fix`
   - Monitor for security vulnerabilities

5. **Backup Important Rules**
   - Export your rules regularly from RulesManager
   - Keep backups of your deletion rules in case of browser data loss

## 🚨 Reporting Security Issues

If you discover a security vulnerability:

1. **Do NOT create a public GitHub issue**
2. **Contact the maintainer privately** with:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if applicable)

## 🛡️ What We Don't Do

- ❌ Store Gmail credentials on servers
- ❌ Send emails to external services
- ❌ Collect user data or usage analytics
- ❌ Track user behavior
- ❌ Use third-party cloud AI services
- ❌ Store API keys or tokens

## 🔐 Technologies Used for Security

- **OAuth 2.0**: Secure Google Gmail authentication
- **HTTPS**: All external communications use HTTPS
- **Local Processing**: All AI analysis happens locally via LM Studio
- **localStorage**: Browser's secure storage mechanism for user preferences

## 📋 Environment Variables

Create a `.env.local` file (never commit this):
```
VITE_GMAIL_CLIENT_ID=your_actual_client_id
VITE_LM_STUDIO_URL=http://localhost:1234
```

See `.env.example` for all available options.

## 🔄 Dependency Management

This project uses:
- React 19.2.3
- Vite 7.2.4
- Tailwind CSS 4.1.17
- Lucide React 1.8.0

All dependencies should be kept updated:
```bash
npm update
npm audit fix
```

## 💡 Tips for Development

1. **Never log sensitive data** in the console
2. **Sanitize user inputs** before processing
3. **Clear tokens** when user disconnects
4. **Test with dummy data** during development
5. **Use browser DevTools** only in trusted environments

---

**Last Updated**: May 8, 2026
