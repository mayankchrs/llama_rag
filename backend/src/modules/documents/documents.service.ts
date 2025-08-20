import { Injectable, Logger } from '@nestjs/common';
import { VectorStoreIndex, Document as LlamaDocument, Settings } from 'llamaindex';
import { OpenAI, OpenAIEmbedding } from '@llamaindex/openai';
import { Document, DocumentStatus, DocumentUploadResponse } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import { join } from 'path';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private documents: Map<string, Document> = new Map();
  private index: VectorStoreIndex;
  
  constructor() {
    this.initializeSettings();
    this.initializeVectorStore();
  }

  private initializeSettings() {
    // Configure LlamaIndex global settings
    Settings.llm = new OpenAI({
      model: 'gpt-4o',
      temperature: 0.1,
      maxTokens: 1000,
    });

    Settings.embedModel = new OpenAIEmbedding({
      model: 'text-embedding-3-small',
      dimensions: 1536, // Optional: can be 512, 1536, or omitted for default
    });
  }

  private async initializeVectorStore() {
    try {
      // For MVP: Use LlamaIndex's default vector store (no external ChromaDB needed)
      // This will use the built-in storage mechanism
      this.logger.log('Vector store initialized (using LlamaIndex default storage)');
    } catch (error) {
      this.logger.error('Failed to initialize vector store', error);
    }
  }

  async uploadDocument(file: Express.Multer.File): Promise<DocumentUploadResponse> {
    const documentId = uuidv4();
    
    const document: Document = {
      id: documentId,
      filename: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      fileType: file.mimetype,
      status: DocumentStatus.PROCESSING,
      uploadedAt: new Date().toISOString(),
    };

    this.documents.set(documentId, document);
    
    // Start processing asynchronously
    this.processDocument(document).catch((error) => {
      this.logger.error(`Failed to process document ${documentId}`, error);
      document.status = DocumentStatus.FAILED;
      document.error = error.message;
    });

    return {
      id: documentId,
      filename: file.originalname,
      status: DocumentStatus.PROCESSING,
      message: 'Document uploaded and processing started',
    };
  }

  private async processDocument(document: Document): Promise<void> {
    this.logger.log(`Processing document: ${document.filename}`);
    
    try {
      // Create document directly from file content
      const fileContent = await fs.readFile(document.filePath, 'utf-8');
      const documents = [new LlamaDocument({ 
        text: fileContent, 
        id_: document.id,
        metadata: {
          filename: document.filename,
          filePath: document.filePath,
          fileType: document.fileType
        }
      })];

      if (!documents || documents.length === 0) {
        throw new Error('No content extracted from document');
      }

      // Create or update vector store index
      if (!this.index) {
        this.index = await VectorStoreIndex.fromDocuments(documents);
      } else {
        // Insert new documents into existing index
        for (const doc of documents) {
          await this.index.insert(doc);
        }
      }

      // Persist the index to storage (skip for now - will be handled by LlamaIndex internally)
      // await this.index.storageContext.persist('./storage');

      // Update document status
      document.status = DocumentStatus.READY;
      document.processedAt = new Date().toISOString();
      
      this.logger.log(`Document processed successfully: ${document.filename}`);
    } catch (error) {
      this.logger.error(`Document processing failed: ${document.filename}`, error);
      document.status = DocumentStatus.FAILED;
      document.error = error.message;
      throw error;
    }
  }

  async getDocumentStatus(id: string) {
    const document = this.documents.get(id);
    if (!document) {
      throw new Error('Document not found');
    }

    return {
      id: document.id,
      filename: document.filename,
      status: document.status,
      error: document.error,
      uploadedAt: document.uploadedAt,
      processedAt: document.processedAt,
    };
  }

  async listDocuments() {
    return Array.from(this.documents.values()).map((doc) => ({
      id: doc.id,
      filename: doc.filename,
      status: doc.status,
      uploadedAt: doc.uploadedAt,
      processedAt: doc.processedAt,
      fileSize: doc.fileSize,
      fileType: doc.fileType,
    }));
  }

  getVectorIndex(): VectorStoreIndex {
    return this.index;
  }
}