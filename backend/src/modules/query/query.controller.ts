import {
  Controller,
  Post,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { QueryService } from './query.service';
import type { QueryRequest, ApiResponse, QueryResponse } from '../../shared/types';

@Controller('api/query')
export class QueryController {
  constructor(private readonly queryService: QueryService) {}

  @Post()
  async processQuery(@Body() queryRequest: QueryRequest): Promise<ApiResponse<QueryResponse>> {
    if (!queryRequest.query || queryRequest.query.trim().length === 0) {
      throw new BadRequestException('Query text is required');
    }

    try {
      const result = await this.queryService.processQuery(queryRequest);
      return {
        success: true,
        data: result,
        message: 'Query processed successfully',
      };
    } catch (error) {
      throw new BadRequestException(`Query processing failed: ${error.message}`);
    }
  }
}