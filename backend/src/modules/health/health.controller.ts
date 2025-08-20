import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';
import { HealthStatus, ApiResponse } from '../../shared/types';

@Controller('api/health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async checkHealth(): Promise<ApiResponse<HealthStatus>> {
    const healthStatus = await this.healthService.checkHealth();
    return {
      success: true,
      data: healthStatus,
    };
  }
}