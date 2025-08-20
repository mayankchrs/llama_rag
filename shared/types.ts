// Shared TypeScript interfaces for RAG Knowledge Base System

// Document related types
export interface Document {
  id: string;
  filename: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  status: DocumentStatus;
  uploadedAt: string;
  processedAt?: string;
  error?: string;
}

export enum DocumentStatus {
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed'
}

export interface DocumentUploadRequest {
  file: File;
}

export interface DocumentUploadResponse {
  id: string;
  filename: string;
  status: DocumentStatus;
  message?: string;
}

// Query related types
export interface QueryRequest {
  query: string;
  options?: QueryOptions;
}

export interface QueryOptions {
  maxSources?: number;
  similarityThreshold?: number;
}

export interface QueryResponse {
  answer: string;
  sources: SourceReference[];
  processingTime: number;
  metadata?: {
    totalChunks: number;
    model: string;
    timestamp: string;
  };
}

export interface SourceReference {
  document: string;
  chunk: string;
  similarity: number;
  metadata?: {
    filename?: string;
    page?: number;
    section?: string;
  };
}

// LlamaIndex response types
export interface LlamaIndexResponse {
  response: string;
  sourceNodes: Array<{
    node: {
      getText(): string;
      metadata: {
        file_name?: string;
        file_path?: string;
        [key: string]: any;
      };
    };
    score?: number;
  }>;
}

// API response wrappers
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
}

// Configuration types
export interface AppConfig {
  openai: {
    apiKey: string;
    model: string;
    temperature: number;
    maxTokens: number;
  };
  chroma: {
    url: string;
    collection: string;
  };
  upload: {
    maxFileSize: number;
    allowedTypes: string[];
    uploadPath: string;
  };
}

// Health check types
export interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  services: {
    database: ServiceStatus;
    openai: ServiceStatus;
    chroma: ServiceStatus;
  };
}

export interface ServiceStatus {
  status: 'ok' | 'error';
  responseTime?: number;
  error?: string;
}

// File processing types
export interface ProcessingJob {
  documentId: string;
  filename: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  startedAt: string;
  completedAt?: string;
  error?: string;
}

// Constants
export const SUPPORTED_FILE_TYPES = [
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json'
] as const;

export const FILE_EXTENSIONS = [
  '.pdf',
  '.txt',
  '.csv',
  '.json'
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_CHUNK_SIZE = 1024;
export const CHUNK_OVERLAP = 200;
export const DEFAULT_SIMILARITY_TOP_K = 5;