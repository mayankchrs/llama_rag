<template>
  <div class="px-4 py-6 sm:px-0">
    <div class="max-w-3xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Upload Documents</h1>
        <p class="mt-2 text-gray-600">
          Upload PDF, TXT, CSV, or JSON files to build your knowledge base.
        </p>
      </div>

      <!-- Upload Area -->
      <div class="mb-8">
        <div 
          @drop="handleDrop"
          @dragover.prevent
          @dragenter.prevent
          class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors"
          :class="{ 'border-blue-400 bg-blue-50': isDragging }"
        >
          <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <div class="mt-4">
            <label for="file-upload" class="cursor-pointer">
              <span class="mt-2 block text-sm font-medium text-gray-900">
                Drop files here or
                <span class="text-blue-600"> browse</span>
              </span>
              <input 
                id="file-upload" 
                name="file-upload" 
                type="file" 
                class="sr-only"
                multiple
                accept=".pdf,.txt,.csv,.json"
                @change="handleFileSelect"
              >
            </label>
            <p class="mt-1 text-xs text-gray-500">
              PDF, TXT, CSV, JSON up to 10MB each
            </p>
          </div>
        </div>
      </div>

      <!-- Upload Progress -->
      <div v-if="uploadQueue.length > 0" class="mb-8">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Upload Progress</h3>
        <div class="space-y-3">
          <div 
            v-for="upload in uploadQueue" 
            :key="upload.file.name"
            class="bg-white p-4 rounded-lg border shadow-sm"
          >
            <div class="flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ upload.file.name }}
                </p>
                <p class="text-xs text-gray-500">
                  {{ formatFileSize(upload.file.size) }}
                </p>
              </div>
              <div class="flex-shrink-0 ml-4">
                <span 
                  class="px-2 py-1 text-xs rounded-full"
                  :class="{
                    'bg-yellow-100 text-yellow-800': upload.status === 'pending',
                    'bg-blue-100 text-blue-800': upload.status === 'uploading',
                    'bg-green-100 text-green-800': upload.status === 'completed',
                    'bg-red-100 text-red-800': upload.status === 'error'
                  }"
                >
                  {{ upload.status }}
                </span>
              </div>
            </div>
            <div v-if="upload.status === 'uploading'" class="mt-2">
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: upload.progress + '%' }"
                ></div>
              </div>
            </div>
            <div v-if="upload.error" class="mt-2">
              <p class="text-sm text-red-600">{{ upload.error }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Documents List -->
      <div v-if="documents.length > 0">
        <h3 class="text-lg font-medium text-gray-900 mb-4">Uploaded Documents</h3>
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <ul class="divide-y divide-gray-200">
            <li v-for="doc in documents" :key="doc.id" class="px-6 py-4">
              <div class="flex items-center justify-between">
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-gray-900 truncate">
                    {{ doc.filename }}
                  </p>
                  <p class="text-xs text-gray-500">
                    Uploaded {{ formatDate(doc.uploadedAt) }}
                  </p>
                </div>
                <div class="flex-shrink-0 ml-4">
                  <span 
                    class="px-2 py-1 text-xs rounded-full"
                    :class="{
                      'bg-yellow-100 text-yellow-800': doc.status === 'processing',
                      'bg-green-100 text-green-800': doc.status === 'ready',
                      'bg-red-100 text-red-800': doc.status === 'failed'
                    }"
                  >
                    {{ doc.status }}
                  </span>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="uploadQueue.length === 0" class="text-center py-12">
        <svg class="mx-auto h-24 w-24 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="mt-4 text-lg font-medium text-gray-900">No documents uploaded</h3>
        <p class="mt-2 text-sm text-gray-500">
          Get started by uploading your first document.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { documentApi } from '../services/api'
import type { Document, FileUploadProgress } from '../types'

const isDragging = ref(false)
const uploadQueue = ref<FileUploadProgress[]>([])
const documents = ref<Document[]>([])

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  isDragging.value = false
  
  const files = Array.from(e.dataTransfer?.files || [])
  processFiles(files)
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const files = Array.from(target.files || [])
  processFiles(files)
  target.value = '' // Reset input
}

const processFiles = (files: File[]) => {
  files.forEach(file => {
    // Validate file type
    const allowedTypes = ['.pdf', '.txt', '.csv', '.json']
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension)) {
      console.error(`Unsupported file type: ${file.name}`)
      return
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      console.error(`File too large: ${file.name}`)
      return
    }

    const upload: FileUploadProgress = {
      file,
      progress: 0,
      status: 'pending'
    }

    uploadQueue.value.push(upload)
    uploadFile(upload)
  })
}

const uploadFile = async (upload: FileUploadProgress) => {
  try {
    upload.status = 'uploading'
    upload.progress = 50 // Simulate progress
    
    const result = await documentApi.uploadDocument(upload.file)
    
    upload.status = 'completed'
    upload.progress = 100
    
    // Refresh documents list
    await loadDocuments()
    
    console.log('Upload successful:', result)
  } catch (error: any) {
    upload.status = 'error'
    upload.error = error.message || 'Upload failed'
    console.error('Upload failed:', error)
  }
}

const loadDocuments = async () => {
  try {
    const result = await documentApi.listDocuments()
    documents.value = result.documents || []
  } catch (error) {
    console.error('Failed to load documents:', error)
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleString()
}

onMounted(() => {
  loadDocuments()
})
</script>