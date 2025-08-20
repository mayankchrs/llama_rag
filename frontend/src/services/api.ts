import axios from 'axios'
import type { 
  DocumentUploadResponse, 
  QueryRequest, 
  QueryResponse, 
  ApiResponse,
  HealthStatus 
} from '../types'

const API_BASE_URL = 'http://localhost:3001'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export const documentApi = {
  // Upload document
  async uploadDocument(file: File): Promise<DocumentUploadResponse> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await api.post<ApiResponse<DocumentUploadResponse>>(
      '/api/documents/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Upload failed')
    }
    
    return response.data.data!
  },

  // Get document status
  async getDocumentStatus(documentId: string) {
    const response = await api.get<ApiResponse>(
      `/api/documents/${documentId}/status`
    )
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to get document status')
    }
    
    return response.data.data
  },

  // List documents
  async listDocuments() {
    const response = await api.get<ApiResponse>('/api/documents')
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to list documents')
    }
    
    return response.data.data
  },
}

export const queryApi = {
  // Process query
  async processQuery(queryRequest: QueryRequest): Promise<QueryResponse> {
    const response = await api.post<ApiResponse<QueryResponse>>(
      '/api/query',
      queryRequest
    )
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Query processing failed')
    }
    
    return response.data.data!
  },
}

export const healthApi = {
  // Check health
  async checkHealth(): Promise<HealthStatus> {
    const response = await api.get<ApiResponse<HealthStatus>>('/api/health')
    
    if (!response.data.success) {
      throw new Error(response.data.error || 'Health check failed')
    }
    
    return response.data.data!
  },
}

export default api