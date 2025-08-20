import { Injectable, Logger } from '@nestjs/common';
import { DocumentsService } from '../documents/documents.service';
import { QueryRequest, QueryResponse, SourceReference } from '../../shared/types';
import { openai } from '@llamaindex/openai';
import { MetadataMode } from 'llamaindex';

@Injectable()
export class QueryService {
  private readonly logger = new Logger(QueryService.name);

  constructor(private readonly documentsService: DocumentsService) {}

  async processQuery(queryRequest: QueryRequest): Promise<QueryResponse> {
    const startTime = Date.now();
    this.logger.log(`Processing query: ${queryRequest.query}`);

    try {
      // Get the vector store index from documents service
      const index = this.documentsService.getVectorIndex();
      
      if (!index) {
        throw new Error('No documents have been indexed yet. Please upload documents first.');
      }

      // Configure LLM for query processing
      const llm = openai({
        model: 'gpt-3.5-turbo',
        temperature: 0.1,
        maxTokens: 500,
      });

      // Create query engine
      const queryEngine = index.asQueryEngine({
        similarityTopK: queryRequest.options?.maxSources || 5,
      });

      // Execute query
      const response = await queryEngine.query({
        query: queryRequest.query,
      });
      
      // Process source nodes
      const sources: SourceReference[] = response.sourceNodes?.map((sourceNode, index) => ({
        document: sourceNode.node.metadata.file_name || `Document ${index + 1}`,
        chunk: sourceNode.node.getContent(MetadataMode.NONE).substring(0, 200) + '...', // Truncate for preview
        similarity: sourceNode.score || 0,
        metadata: {
          filename: sourceNode.node.metadata.file_name,
          page: sourceNode.node.metadata.page_number,
          section: sourceNode.node.metadata.section,
        },
      })) || [];

      const processingTime = Date.now() - startTime;
      
      const result: QueryResponse = {
        answer: response.response,
        sources,
        processingTime,
        metadata: {
          totalChunks: sources.length,
          model: 'gpt-3.5-turbo',
          timestamp: new Date().toISOString(),
        },
      };

      this.logger.log(`Query processed in ${processingTime}ms`);
      return result;

    } catch (error) {
      this.logger.error('Query processing failed', error);
      throw new Error(`Failed to process query: ${error.message}`);
    }
  }
}