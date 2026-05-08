import type { EmailMessage } from '../types';

declare const gapi: any;
declare const google: any;

const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest'];
const GMAIL_SCOPES = 'https://www.googleapis.com/auth/gmail.modify';

let tokenClient: any = null;

async function loadGapiAndGsi(): Promise<void> {
  await loadScript('https://apis.google.com/js/api.js');
  await loadScript('https://accounts.google.com/gsi/client');
}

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

/**
 * Initializes the Google API client library with a Client ID.
 * This does NOT trigger a popup.
 */
export async function initializeGmailClient(clientId: string): Promise<void> {
  await loadGapiAndGsi();

  return new Promise((resolve, reject) => {
    gapi.load('client', async () => {
      try {
        // According to the GSI migration guide, we should NOT pass clientId or scopes 
        // to gapi.client.init. We use GSI (google.accounts.oauth2) for auth instead.
        await gapi.client.init({
          discoveryDocs: DISCOVERY_DOCS,
        });

        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: GMAIL_SCOPES,
          callback: (response: any) => {
            if (response.error) {
              console.error('GSI Callback Error:', response.error, response);
            }
          },
        });

        resolve();
      } catch (err: any) {
        const errorDetail = typeof err === 'object' ? JSON.stringify(err) : String(err);
        console.error('GAPI Init Error detail:', errorDetail, err);
        reject(new Error(err?.details || err?.message || 'GAPI initialization failed. Check your Client ID and network.'));
      }
    });
  });
}

/**
 * Triggers the Google OAuth popup to get a NEW token.
 * MUST be called within a user-gesture handler (e.g. onClick).
 */
export async function requestNewToken(): Promise<string> {
  if (!tokenClient) throw new Error('Gmail client not initialized. Call initializeGmailClient first.');

  return new Promise((resolve, reject) => {
    // Override the callback for this specific request
    const originalCallback = (tokenClient as any).callback;
    (tokenClient as any).callback = (response: any) => {
      if (response.error) {
        reject(new Error(response.error_description || response.error));
      } else {
        gapi.client.setToken(response);
        resolve(response.access_token);
      }
      // Restore callback
      (tokenClient as any).callback = originalCallback;
    };
    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

/**
 * Sets an existing token into the GAPI client.
 * Does NOT trigger a popup.
 */
export function setAccessToken(token: string) {
  gapi.client.setToken({ access_token: token });
}

export async function refreshGmailToken(): Promise<string> {
  if (!tokenClient) {
    throw new Error('Token client not initialized');
  }
  return new Promise((resolve, reject) => {
    const originalCallback = tokenClient.callback;
    tokenClient.callback = (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        if (gapi.client.setToken) {
          gapi.client.setToken({ access_token: response.access_token });
        }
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
  const response = await gapi.client.gmail.users.messages.list({
    userId: 'me',
    maxResults: options.maxResults || 100,
    pageToken: options.pageToken,
    q: options.query,
    includeSpamTrash: false,
  });

  const messages = response.result.messages || [];
  const emails: EmailMessage[] = [];

  // Fetch in batches of 10 to avoid rate limiting
  for (let i = 0; i < messages.length; i += 10) {
    const batch = messages.slice(i, i + 10);
    const batchResults = await Promise.all(
      batch.map(async (msg: any) => {
        try {
          const detail = await gapi.client.gmail.users.messages.get({
            userId: 'me',
            id: msg.id,
            format: 'metadata',
            metadataHeaders: ['From', 'Subject', 'Date', 'List-Unsubscribe'],
          });
          const headers = detail.result.payload.headers;
          const from = extractHeader(headers, 'From');
          return {
            id: detail.result.id,
            threadId: detail.result.threadId,
            from,
            fromEmail: extractEmailAddress(from).toLowerCase(),
            subject: extractHeader(headers, 'Subject'),
            snippet: detail.result.snippet || '',
            date: extractHeader(headers, 'Date'),
            labelIds: detail.result.labelIds || [],
            unsubscribeUrl: extractUnsubscribeUrl(detail.result.payload.headers),
          } as EmailMessage;
        } catch (err) {
          console.error('Error fetching email:', msg.id, err);
          return null;
        }
      })
    );
    emails.push(...batchResults.filter((e): e is EmailMessage => e !== null));
  }

  return {
    emails,
    nextPageToken: response.result.nextPageToken,
  };
}

export async function trashEmail(emailId: string): Promise<boolean> {
  try {
    await gapi.client.gmail.users.messages.trash({
      userId: 'me',
      id: emailId,
    });
    return true;
  } catch (err) {
    console.error('Error trashing email:', emailId, err);
    return false;
  }
}

export async function getTrashCount(): Promise<number> {
  try {
    const response = await gapi.client.gmail.users.labels.get({
      userId: 'me',
      id: 'TRASH',
    });
    return response.result.messagesTotal || 0;
  } catch (err) {
    console.error('Error fetching trash count', err);
    return 0;
  }
}

export async function batchTrashEmails(emailIds: string[]): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;

  // Process in batches of 5 to avoid rate limiting
  for (let i = 0; i < emailIds.length; i += 5) {
    const batch = emailIds.slice(i, i + 5);
    const results = await Promise.all(batch.map((id) => trashEmail(id)));
    success += results.filter(Boolean).length;
    failed += results.filter((r) => !r).length;
    // Small delay between batches
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return { success, failed };
}

export async function batchDeleteEmails(emailIds: string[]): Promise<{ success: number; failed: number }> {
  let success = 0;
  let failed = 0;

  try {
    // Gmail API allows up to 1000 IDs in batchDelete
    for (let i = 0; i < emailIds.length; i += 500) {
      const batch = emailIds.slice(i, i + 500);
      await gapi.client.request({
        path: 'https://gmail.googleapis.com/gmail/v1/users/me/messages/batchDelete',
        method: 'POST',
        body: {
          ids: batch
        }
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
  const response = await gapi.client.gmail.users.getProfile({ userId: 'me' });
  return {
    emailAddress: response.result.emailAddress,
    messagesTotal: response.result.messagesTotal,
    threadsTotal: response.result.threadsTotal,
  };
}

function extractUnsubscribeUrl(headers: any[]): string {
  const listUnsub = headers.find((h: any) => h.name.toLowerCase() === 'list-unsubscribe');
  const val = listUnsub ? listUnsub.value : '';
  if (!val) return '';
  
  // List-Unsubscribe can have multiple links like <mailto:...>, <https://...>
  const links = val.split(',').map((s: string) => s.trim());
  const httpLink = links.find((l: string) => l.startsWith('<http'));
  if (httpLink) {
    return httpLink.replace(/[<>]/g, '');
  }
  
  // Fallback to mailto if no http link
  const mailtoLink = links.find((l: string) => l.startsWith('<mailto'));
  if (mailtoLink) {
    return mailtoLink.replace(/[<>]/g, '');
  }
  
  return '';
}

export async function unsubscribeFromEmail(emailId: string): Promise<boolean> {
  try {
    const detail = await gapi.client.gmail.users.messages.get({
      userId: 'me',
      id: emailId,
      format: 'metadata',
      metadataHeaders: ['List-Unsubscribe'],
    });
    
    const unsubscribeUrl = extractUnsubscribeUrl(detail.result.payload.headers);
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
