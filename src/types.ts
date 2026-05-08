export interface EmailMessage {
  id: string;
  threadId: string;
  from: string;
  fromEmail: string;
  subject: string;
  snippet: string;
  date: string;
  labelIds: string[];
  summary?: string;
  unsubscribeUrl?: string;
}

export interface DeletionRule {
  id: string;
  type: 'sender' | 'subject_keyword' | 'domain' | 'label';
  pattern: string;
  action: 'DELETE' | 'KEEP';
  reason: string;
  enabled: boolean;
  createdAt: string;
  source: 'ai' | 'user';
}

export interface ApprovalItem {
  id: string;
  email: EmailMessage;
  aiReason: string;
  confidence: number;
  timestamp: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  action: string;
  details: string;
  type: 'delete' | 'rule_created' | 'scan' | 'connect' | 'error' | 'approve' | 'reject' | 'info';
}

export interface ScanResult {
  totalScanned: number;
  deleted: number;
  kept: number;
  unsure: number;
  rulesCreated: number;
  deletedEmailsList?: EmailMessage[];
}

export type Page = 'dashboard' | 'scan' | 'rules' | 'approval' | 'activity' | 'settings' | 'deleted';

export interface DeletedEmailItem {
  id: string;
  email: EmailMessage;
  deletedAt: string;
}

export interface AIEmailClassification {
  emailId: string;
  action: 'DELETE' | 'KEEP' | 'UNSURE';
  reason: string;
  summary: string;
  confidence: number;
}

export interface AIRuleSuggestion {
  type: 'sender' | 'subject_keyword' | 'domain' | 'label';
  pattern: string;
  action: 'DELETE' | 'KEEP';
  reason: string;
}

export interface AIAnalysisResponse {
  classifications: AIEmailClassification[];
  suggestedRules: AIRuleSuggestion[];
}

export interface LMStudioModel {
  id: string;
  object: string;
  owned_by: string;
}
