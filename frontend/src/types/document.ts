export interface ImportantDate {
  event: string;
  date: string;
  page: number;
  source_text: string;
}

export interface EligibilityItem {
  condition: string;
  category: string;
  page: number;
  source_text: string;
}

export interface RequirementItem {
  requirement: string;
  description: string;
  page: number;
  source_text: string;
}

export interface FinancialDetail {
  item: string;
  amount: string;
  details: string;
  page: number;
  source_text: string;
}

export interface OtherInfoItem {
  label: string;
  value: string;
  page: number;
  source_text: string;
}

export interface ImportantClause {
  title: string;
  category: string;
  explanation: string;
  importance: string;
  page: number;
  source_text: string;
  suggested_action: string;
}

export type ActionSourceType = 'document_derived' | 'suggested';

export interface ActionItem {
  id: string;
  task: string;
  description: string;
  page: number | null;
  source_type: ActionSourceType;
  source_text: string;
}

export interface DocumentAnalysis {
  document_type: string;
  document_title: string;
  purpose: string;
  summary: string;
  key_points: string[];
  important_dates: ImportantDate[];
  eligibility: EligibilityItem[];
  requirements: RequirementItem[];
  financial_details: FinancialDetail[];
  other_information: OtherInfoItem[];
  important_clauses: ImportantClause[];
  action_items: ActionItem[];
  missing_information: string[];
  suggested_questions: string[];
}

export interface DocumentMetadata {
  document_id: string;
  filename: string;
  file_size_bytes: number;
  page_count: number;
  extracted_characters: number;
  analyzed_at: string;
}

export interface AnalyzeResponse {
  document_id: string;
  metadata: DocumentMetadata;
  analysis: DocumentAnalysis;
}

export interface ChatCitation {
  page: number;
  excerpt: string;
}

export interface ChatResponse {
  document_id: string;
  answer: string;
  found_in_document: boolean;
  citations: ChatCitation[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: ChatCitation[];
  foundInDocument?: boolean;
  timestamp: string;
  isError?: boolean;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  gemini_configured: boolean;
  gemini_model: string;
  active_sessions: number;
}

export interface HistoryEntry {
  document_id: string;
  title: string;
  document_type: string;
  filename: string;
  page_count: number;
  file_size_bytes: number;
  analyzed_at: string;
  data: AnalyzeResponse;
}

export type WorkspaceTab = 'overview' | 'key-info' | 'clauses' | 'ask' | 'checklist';
