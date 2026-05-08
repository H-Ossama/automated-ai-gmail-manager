# Contributing Guidelines

## 🔒 Security-First Development

### Before You Commit
1. **Never commit sensitive data**
   - API keys, tokens, credentials
   - Private configuration files
   - `.env` files with real values
   - AWS keys, database passwords, etc.

2. **Check your commits**
   ```bash
   git diff --cached  # Review all staged changes before committing
   git status        # Check for accidentally staged files
   ```

3. **Use `.env.example` as template**
   - Copy `.env.example` to `.env.local`
   - Fill in your actual values
   - `.env.local` is in `.gitignore` and won't be committed

### Environment Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

### Gmail API Setup

1. Create OAuth 2.0 credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create new project or use existing
   - Enable Gmail API
   - Create OAuth 2.0 Client ID (Web application)
   - Copy Client ID to `.env.local`

2. **Never share your Client ID publicly** (though it's less sensitive than access tokens)

### LM Studio Setup

1. Download and run [LM Studio](https://lmstudio.ai/)
2. Load a model (e.g., Mistral, Llama 2)
3. Start the API server (default: `http://localhost:1234`)

## 📋 Development Workflow

### Before Creating a Pull Request

1. **Run security checks**
   ```bash
   npm audit  # Check for vulnerable dependencies
   ```

2. **Verify no secrets in code**
   ```bash
   git diff origin/main  # Review your changes
   # Look for: API_KEY, SECRET, password, token, credentials
   ```

3. **Test with dummy data**
   - Use test email addresses
   - Use fake API keys (for testing error handling)
   - Never test with real credentials

4. **Update documentation**
   - Update README if behavior changes
   - Document new environment variables
   - Add security notes if relevant

## 📝 Code Guidelines

### Sensitive Data Handling

```typescript
// ✓ GOOD - Use environment variables
const clientId = import.meta.env.VITE_GMAIL_CLIENT_ID;

// ✓ GOOD - Store in localStorage (user-provided)
localStorage.setItem('gmailToken', userProvidedToken);

// ✗ WRONG - Never hardcode credentials
const clientId = "123456789.apps.googleusercontent.com";

// ✗ WRONG - Never log sensitive data
console.log('Token:', accessToken);
```

### Error Handling

```typescript
// ✓ GOOD - Log safely
console.error('Gmail connection failed');

// ✗ WRONG - Exposes user data
console.error('Failed to connect:', error, userData);
```

## 🔍 Code Review Checklist

Before submitting PR, verify:
- [ ] No hardcoded API keys or credentials
- [ ] No console.logs of sensitive data
- [ ] All dependencies are from trusted sources
- [ ] No new `node_modules` dependencies without justification
- [ ] All tests pass
- [ ] `.env` files not committed
- [ ] SECURITY.md updated if needed

## 🐛 Reporting Security Issues

**Do NOT create public issues for security vulnerabilities!**

Please report privately to the project maintainers with:
- Vulnerability description
- Steps to reproduce
- Potential impact
- Suggested fix (if applicable)

## 📚 Resources

- [OWASP Security Guidelines](https://owasp.org/)
- [npm Security Documentation](https://docs.npmjs.com/cli/v8/using-npm/security)
- [GitHub Security Best Practices](https://docs.github.com/en/code-security)
- [React Security](https://react.dev/reference/react-dom/dangerouslySetInnerHTML)

## 🙏 Thank You

Thank you for helping keep this project secure and trustworthy!
