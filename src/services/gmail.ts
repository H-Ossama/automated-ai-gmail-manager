import type { EmailMessage } from '../types';

declare const google: any;

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1';
const GMAIL_SCOPES = 'https://www.googleapis.com/auth/gmail.modify';

let accessToken: string | null = null;
let tokenClient: any = null;
let currentClientId: string | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
}

async function loadGsi(): Promise<void> {
  await loadScript('https://accounts.google.com/gsi/client');
}

let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 110;

async function rateLimitedFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < MIN_REQUEST_INTERVAL) {
    await new Promise(r => setTimeout(r, MIN_REQUEST_INTERVAL - elapsed));
  }
  lastRequestTime = Date.now();
  return fetch(url, options);
}

async function gmailApiRequest(endpoint: string, options: RequestInit = {}, retryOnAuthError = true, retries = 3): Promise<any> {
  if (!accessToken) {
    throw new Error('No access token. Please authenticate first.');
  }
  
  const response = await rateLimitedFetch(`${GMAIL_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (response.status === 401 && retryOnAuthError) {
    await refreshGmailToken();
    return gmailApiRequest(endpoint, options, false, retries);
  }
  
  if (response.status === 429 && retries > 0) {
    await new Promise(r => setTimeout(r, 2000));
    return gmailApiRequest(endpoint, options, retryOnAuthError, retries - 1);
  }
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API error: ${response.status}`);
  }
  
  return response.json();
}

export async function initializeGmailClient(clientId: string): Promise<void> {
  await loadGsi();
  currentClientId = clientId;
  
  return new Promise((resolve, reject) => {
    try {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: GMAIL_SCOPES,
        callback: (response: any) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error));
          } else {
            accessToken = response.access_token;
            resolve();
          }
        },
      });
      resolve();
    } catch (err: any) {
      reject(new Error(err?.message || 'GIS initialization failed'));
    }
  });
}

export function setAccessToken(token: string) {
  accessToken = token;
}

export async function requestNewToken(): Promise<string> {
  if (!tokenClient) throw new Error('Gmail client not initialized. Call initializeGmailClient first.');
  
  return new Promise((resolve, reject) => {
    const originalCallback = tokenClient.callback;
    tokenClient.callback = (response: any) => {
      if (response.error) {
        reject(new Error(response.error_description || response.error));
      } else {
        accessToken = response.access_token;
        resolve(response.access_token);
      }
      tokenClient.callback = originalCallback;
    };
    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

export async function refreshGmailToken(): Promise<string> {
  if (!currentClientId) throw new Error('Token client not initialized');
  
  if (!tokenClient) {
    await initializeGmailClient(currentClientId);
  }
  
  return new Promise((resolve, reject) => {
    const originalCallback = tokenClient.callback;
    tokenClient.callback = (response: any) => {
      if (response.error) {
        reject(new Error(response.error_description || response.error));
      } else {
        accessToken = response.access_token;
        resolve(response.access_token);
      }
      tokenClient.callback = originalCallback;
    };
    tokenClient.requestAccessToken({ prompt: '' });
  });
}

function extractHeader(headers: any[], name: string): string {
  const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
  return header ? header.value : '';
}

function extractEmailAddress(from: string): string {
  const match = from.match(/<(.+?)>/);
  return match ? match[1] : from;
}

export interface FetchEmailsOptions {
  maxResults?: number;
  pageToken?: string;
  query?: string;
}

export async function fetchEmails(options: FetchEmailsOptions = {}): Promise<{ emails: EmailMessage[]; nextPageToken?: string }> {
  const params = new URLSearchParams({
    maxResults: String(options.maxResults || 100),
    includeSpamTrash: 'false',
  });
  if (options.pageToken) params.set('pageToken', options.pageToken);
  if (options.query) params.set('q', options.query);
  
  const response = await gmailApiRequest(`/users/me/messages?${params}`);
  
  const messages = response.messages || [];
  const emails: EmailMessage[] = [];
  
  for (const msg of messages) {
    try {
      const detail = await gmailApiRequest(`/users/me/messages/${msg.id}`, {
        method: 'GET',
      });
      const headers = detail.payload.headers;
      const from = extractHeader(headers, 'From');
      emails.push({
        id: detail.id,
        threadId: detail.threadId,
        from,
        fromEmail: extractEmailAddress(from).toLowerCase(),
        subject: extractHeader(headers, 'Subject'),
        snippet: detail.snippet || '',
        date: extractHeader(headers, 'Date'),
        labelIds: detail.labelIds || [],
        unsubscribeUrl: extractUnsubscribeUrl(headers),
      } as EmailMessage);
    } catch (err) {
      console.error('Error fetching email:', msg.id, err);
    }
  }
  
  return {
    emails,
    nextPageToken: response.nextPageToken,
  };
}

export async function trashEmail(emailId: string): Promise<boolean> {
  try {
    await gmailApiRequest(`/users/me/messages/${emailId}/trash`, { method: 'POST' });
    return true;
  } catch (err) {
    console.error('Error trashing email:', emailId, err);
    return false;
  }
}

export async function getTrashCount(): Promise<number> {
  try {
    const response = await gmailApiRequest('/users/me/labels/TRASH');
    return response.messagesTotal || 0;
  } catch (err) {
    console.error('Error fetching trash count', err);
    return 0;
  }
}

export async function batchTrashEmails(emailIds: string[]): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;
  
  for (const id of emailIds) {
    const result = await trashEmail(id);
    if (result) success++;
    else failed++;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  
  return { success, failed };
}

export async function batchDeleteEmails(emailIds: string[]): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;
  
  try {
    for (let i = 0; i < emailIds.length; i += 500) {
      const batch = emailIds.slice(i, i + 500);
      await gmailApiRequest('/users/me/messages/batchDelete', {
        method: 'POST',
        body: JSON.stringify({ ids: batch }),
      });
      success += batch.length;
    }
  } catch (err) {
    console.error('Error batch deleting emails:', err);
    failed = emailIds.length - success;
  }
  
  return { success, failed };
}

export async function getEmailProfile(): Promise<{ emailAddress: string; messagesTotal: number; threadsTotal: number }> {
  const response = await gmailApiRequest('/users/me/profile');
  return {
    emailAddress: response.emailAddress,
    messagesTotal: response.messagesTotal,
    threadsTotal: response.threadsTotal,
  };
}

function extractUnsubscribeUrl(headers: any[]): string {
  const listUnsub = headers.find((h: any) => h.name.toLowerCase() === 'list-unsubscribe');
  const val = listUnsub ? listUnsub.value : '';
  if (!val) return '';
  
  const links = val.split(',').map((s: string) => s.trim());
  const httpLink = links.find((l: string) => l.startsWith('<http'));
  if (httpLink) {
    return httpLink.replace(/[<>]/g, '');
  }
  
  const mailtoLink = links.find((l: string) => l.startsWith('<mailto'));
  if (mailtoLink) {
    return mailtoLink.replace(/[<>]/g, '');
  }
  
  return '';
}

export async function unsubscribeFromEmail(emailId: string): Promise<boolean> {
  try {
    const detail = await gmailApiRequest(`/users/me/messages/${emailId}`, {
      method: 'GET',
    });
    
    const unsubscribeUrl = extractUnsubscribeUrl(detail.payload.headers);
    if (!unsubscribeUrl) {
      console.warn('No unsubscribe link found for email:', emailId);
      return false;
    }
    
    if (unsubscribeUrl.startsWith('mailto:')) {
      window.location.href = unsubscribeUrl;
      return true;
    } else {
      window.open(unsubscribeUrl, '_blank');
      return true;
    }
  } catch (err) {
    console.error('Error unsubscribing:', err);
    return false;
  }
}