import {
  Controller,
  Post,
  Get,
  Param,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { DocumentsService } from './documents.service';
import { DocumentUploadResponse, ApiResponse } from '../../shared/types';

@Controller('api/documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        const allowedTypes = [
          'application/pdf',
          'text/plain',
          'text/csv',
          'application/json',
        ];
        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Unsupported file type'), false);
        }
      },
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  async uploadDocument(@UploadedFile() file: Express.Multer.File): Promise<ApiResponse<DocumentUploadResponse>> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    try {
      const result = await this.documentsService.uploadDocument(file);
      return {
        success: true,
        data: result,
        message: 'File uploaded successfully',
      };
    } catch (error) {
      throw new BadRequestException(`Upload failed: ${error.message}`);
    }
  }

  @Get(':id/status')
  async getDocumentStatus(@Param('id') id: string): Promise<ApiResponse> {
    try {
      const status = await this.documentsService.getDocumentStatus(id);
      return {
        success: true,
        data: status,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get status: ${error.message}`);
    }
  }

  @Get()
  async listDocuments(): Promise<ApiResponse> {
    try {
      const documents = await this.documentsService.listDocuments();
      return {
        success: true,
        data: { documents },
      };
    } catch (error) {
      throw new BadRequestException(`Failed to list documents: ${error.message}`);
    }
  }
}