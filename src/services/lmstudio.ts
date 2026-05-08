import type { EmailMessage, DeletionRule, AIAnalysisResponse, LMStudioModel, AIRuleSuggestion } from '../types';

const SYSTEM_PROMPT = `You are an intelligent email cleanup assistant. Your job is to analyze emails and determine which ones are unwanted/spam/promotional and should be deleted.

The user will provide you with a JSON object containing:
- "emails": array of email objects with id, from, fromEmail, subject, snippet, date, labelIds
- "existingRules": array of existing rules the user has already created

For EACH email, you must classify it and provide rules.

Respond ONLY with a valid JSON object (no markdown, no code blocks, just raw JSON) with this exact structure:
{
  "classifications": [
    {
      "emailId": "the-email-id",
      "action": "DELETE" or "KEEP" or "UNSURE",
      "reason": "brief explanation",
      "summary": "3-5 word high-level summary of email content",
      "confidence": 85
    }
  ],
  "suggestedRules": [
    {
      "type": "sender" or "subject_keyword" or "domain",
      "pattern": "the pattern to match",
      "action": "DELETE" or "KEEP",
      "reason": "why this rule makes sense"
    }
  ]
}

CLASSIFICATION GUIDELINES:
- DELETE (confidence 80-100): Clearly unwanted - spam, old promotional emails, marketing newsletters the user clearly doesn't engage with, notification emails from apps/services, automated emails with no personal value, deal/coupon emails
- KEEP (confidence 80-100): Important - personal emails from real people, work/career related, financial/banking, security alerts, order confirmations, shipping notifications, government/legal, healthcare
- UNSURE (confidence 40-79): When you can't be fully confident - could be important promotional, new sender, ambiguous content. Better safe than sorry.

RULE GUIDELINES:
- Look for patterns across multiple emails (same sender domain, similar subjects)
- Create rules for senders/domains that send multiple emails classified as DELETE
- Be specific with patterns - prefer exact sender emails or domains over vague keywords
- Don't create rules that are too broad (e.g., don't delete all emails with "newsletter" in subject)
- Consider Gmail labels: PROMOTIONS and SOCIAL categories are often deletable
- NEVER suggest rules that would delete emails from financial institutions, government, or healthcare domains`;

export async function testConnection(url: string): Promise<{ connected: boolean; models: LMStudioModel[]; error?: string }> {
  try {
    let baseUrl = url.endsWith('/v1') ? url : `${url}/v1`;
    
    // If it's a local connection, attempt to use the Vite proxy to bypass CORS
    if (baseUrl.includes('localhost:1234') || baseUrl.includes('127.0.0.1:1234')) {
      baseUrl = '/lmstudio-proxy/v1';
    }

    const response = await fetch(`${baseUrl}/models`);
    
    if (!response.ok) {
      return { connected: false, models: [], error: `HTTP ${response.status}: ${response.statusText}` };
    }
    const data = await response.json();
    const models = data.data || [];
    return { connected: true, models };
  } catch (err: any) {
    let msg = err.message || 'Connection failed';
    if (msg === 'Failed to fetch') {
      msg = 'Connection failed: Check if LM Studio server is started. (CORS might be blocking the browser; trying proxy...).';
    }
    return { connected: false, models: [], error: msg };
  }
}

export async function analyzeEmails(
  url: string,
  emails: EmailMessage[],
  rules: DeletionRule[],
  onProgress?: (status: string) => void,
  preferredModelId?: string
): Promise<AIAnalysisResponse> {
  const BATCH_SIZE = 10;
  const totalEmails = emails.length;
  const results: AIAnalysisResponse = { classifications: [], suggestedRules: [] };

  let baseUrl = url.endsWith('/v1') ? url : `${url}/v1`;
  if (baseUrl.includes('localhost:1234') || baseUrl.includes('127.0.0.1:1234')) {
    baseUrl = '/lmstudio-proxy/v1';
  }

  // Get available model
  onProgress?.('Identifying AI model...');
  const modelsResponse = await fetch(`${baseUrl}/models`);
  if (!modelsResponse.ok) throw new Error(`Could not fetch models: ${modelsResponse.status}`);
  const modelsData = await modelsResponse.json();
  const models = modelsData.data || [];
  
  // Choose model: preferred if exists, else first available
  const modelId = preferredModelId && models.find((m: LMStudioModel) => m.id === preferredModelId)
    ? preferredModelId
    : models[0]?.id;
  
  if (!modelId) {
    throw new Error('No model loaded in LM Studio. Please load a model first.');
  }

  // Process in batches
  for (let i = 0; i < totalEmails; i += BATCH_SIZE) {
    const batch = emails.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(totalEmails / BATCH_SIZE);
    
    onProgress?.(`Batch ${batchNum}/${totalBatches}: Analyzing ${batch.length} emails...`);

    // Prepare context for this batch
    const rulesSummary = rules
      .filter(r => r.enabled)
      .map(r => ({ type: r.type, pattern: r.pattern, action: r.action, reason: r.reason }));

    const batchData = batch.map(e => ({
      id: e.id,
      from: e.from,
      fromEmail: e.fromEmail,
      subject: e.subject,
      snippet: e.snippet?.substring(0, 200) || '',
      date: e.date,
    }));

    const userMessage = JSON.stringify({
      emails: batchData,
      existingRules: rulesSummary,
      instructions: `Analyze this batch. Respond ONLY with valid JSON.`
    });

    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: 'user', content: `${SYSTEM_PROMPT}\n\n${userMessage}` },
          ],
          temperature: 0.1,
          max_tokens: 2048,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`LM Studio API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) throw new Error('No response from AI model');

      let jsonStr = content.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }
      
      const parsed = JSON.parse(jsonStr);
      
      // Merge results
      if (parsed.classifications) {
        results.classifications.push(...parsed.classifications);
      }
      if (parsed.suggestedRules) {
        // Only keep new patterns to avoid duplicates
        const existingPatterns = new Set(results.suggestedRules.map(r => r.pattern));
        parsed.suggestedRules.forEach((rule: AIRuleSuggestion) => {
          if (!existingPatterns.has(rule.pattern)) {
            results.suggestedRules.push(rule);
            existingPatterns.add(rule.pattern);
          }
        });
      }
    } catch (err: any) {
      console.error(`Batch ${batchNum} failed:`, err);
      // If one batch fails, we continue with others if possible, or throw if it's a fatal network error
      if (err.message?.includes('Failed to fetch')) throw err;
    }
  }

  // Final cleanup and filtering
  const broadPatterns = ['newsletter', 'email', 'mail', 'notification', 'update', 'news', 'info'];
  results.suggestedRules = results.suggestedRules.filter((rule: AIRuleSuggestion) => {
    if (rule.type === 'subject_keyword' && broadPatterns.some(p => rule.pattern.toLowerCase().includes(p))) {
      return false;
    }
    return true;
  });

  return results;
}

export async function analyzeSingleEmail(
  url: string,
  email: EmailMessage,
  rules: DeletionRule[]
): Promise<{ action: 'DELETE' | 'KEEP' | 'UNSURE'; reason: string; confidence: number }> {
  const result = await analyzeEmails(url, [email], rules);
  if (result.classifications.length > 0) {
    return result.classifications[0];
  }
  return { action: 'UNSURE', reason: 'Could not analyze email', confidence: 0 };
}
