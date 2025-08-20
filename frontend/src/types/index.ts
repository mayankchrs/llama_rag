// Re-export shared types from the root shared directory
export * from '../../../shared/types'

// Additional frontend-specific types
export interface FileUploadProgress {
  file: File
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'error'
  error?: string
}