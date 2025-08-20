import { Injectable, Logger } from '@nestjs/common';
import { HealthStatus, ServiceStatus } from '../../shared/types';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  async checkHealth(): Promise<HealthStatus> {
    const timestamp = new Date().toISOString();
    
    // Check all services
    const services = {
      database: await this.checkDatabase(),
      openai: await this.checkOpenAI(),
      chroma: await this.checkChroma(),
    };

    // Determine overall status
    const hasErrors = Object.values(services).some(service => service.status === 'error');
    
    return {
      status: hasErrors ? 'error' : 'ok',
      timestamp,
      services,
    };
  }

  private async checkDatabase(): Promise<ServiceStatus> {
    try {
      // For now, we're using in-memory storage, so always ok
      return {
        status: 'ok',
        responseTime: 1,
      };
    } catch (error) {
      this.logger.error('Database health check failed', error);
      return {
        status: 'error',
        error: error.message,
      };
    }
  }

  private async checkOpenAI(): Promise<ServiceStatus> {
    try {
      const startTime = Date.now();
      
      // Check if OpenAI API key is configured
      if (!process.env.OPENAI_API_KEY) {
        return {
          status: 'error',
          error: 'OpenAI API key not configured',
        };
      }

      // Simple connectivity check could be added here
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'ok',
        responseTime,
      };
    } catch (error) {
      this.logger.error('OpenAI health check failed', error);
      return {
        status: 'error',
        error: error.message,
      };
    }
  }

  private async checkChroma(): Promise<ServiceStatus> {
    try {
      const startTime = Date.now();
      
      // Basic ChromaDB connectivity check
      // This is a simplified check - in production you'd ping the ChromaDB server
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'ok',
        responseTime,
      };
    } catch (error) {
      this.logger.error('ChromaDB health check failed', error);
      return {
        status: 'error',
        error: error.message,
      };
    }
  }
}