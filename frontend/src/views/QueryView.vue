<template>
  <div class="px-4 py-6 sm:px-0">
    <div class="max-w-4xl mx-auto">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Query Knowledge Base</h1>
        <p class="mt-2 text-gray-600">
          Ask questions about your uploaded documents and get AI-powered answers.
        </p>
      </div>

      <!-- Query Form -->
      <div class="mb-8">
        <div class="bg-white shadow sm:rounded-lg">
          <div class="p-6">
            <div class="mb-4">
              <label for="query" class="block text-sm font-medium text-gray-700 mb-2">
                Your Question
              </label>
              <textarea
                id="query"
                v-model="queryText"
                rows="3"
                class="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md resize-none"
                placeholder="Ask a question about your documents..."
                @keydown.enter.meta="submitQuery"
                @keydown.enter.ctrl="submitQuery"
              ></textarea>
              <p class="mt-1 text-xs text-gray-500">
                Press Cmd+Enter (Mac) or Ctrl+Enter (Windows) to submit
              </p>
            </div>
            
            <div class="flex items-center justify-between">
              <div class="text-sm text-gray-500">
                {{ documents.length }} documents in knowledge base
              </div>
              <button
                @click="submitQuery"
                :disabled="!queryText.trim() || isLoading"
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg v-if="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isLoading ? 'Processing...' : 'Ask Question' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Query History -->
      <div v-if="queryHistory.length > 0" class="space-y-6">
        <h2 class="text-xl font-semibold text-gray-900">Query Results</h2>
        
        <div 
          v-for="(query, index) in queryHistory" 
          :key="index"
          class="bg-white shadow sm:rounded-lg overflow-hidden"
        >
          <!-- Question -->
          <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div class="flex items-start">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3 flex-1">
                <p class="text-sm font-medium text-gray-900">{{ query.question }}</p>
                <p class="text-xs text-gray-500 mt-1">
                  Asked {{ formatDate(query.timestamp) }} • 
                  Processed in {{ query.processingTime }}ms
                </p>
              </div>
            </div>
          </div>

          <!-- Answer -->
          <div class="px-6 py-4">
            <div class="flex items-start">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3 flex-1">
                <div class="prose prose-sm max-w-none">
                  <p class="text-gray-900 whitespace-pre-wrap">{{ query.answer }}</p>
                </div>
                
                <!-- Sources -->
                <div v-if="query.sources.length > 0" class="mt-4">
                  <h4 class="text-sm font-medium text-gray-900 mb-2">Sources:</h4>
                  <div class="space-y-2">
                    <div 
                      v-for="(source, sourceIndex) in query.sources" 
                      :key="sourceIndex"
                      class="bg-gray-50 rounded-md p-3 border"
                    >
                      <div class="flex items-center justify-between mb-2">
                        <span class="text-sm font-medium text-gray-900">
                          {{ source.document }}
                        </span>
                        <span class="text-xs text-gray-500">
                          {{ Math.round(source.similarity * 100) }}% match
                        </span>
                      </div>
                      <p class="text-sm text-gray-700">{{ source.chunk }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-12">
        <svg class="mx-auto h-24 w-24 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 class="mt-4 text-lg font-medium text-gray-900">No questions asked yet</h3>
        <p class="mt-2 text-sm text-gray-500">
          Start by asking a question about your uploaded documents.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { queryApi, documentApi } from '../services/api'
import type { QueryRequest, QueryResponse, Document } from '../types'

interface QueryHistoryItem extends QueryResponse {
  question: string
  timestamp: string
}

const queryText = ref('')
const isLoading = ref(false)
const queryHistory = ref<QueryHistoryItem[]>([])
const documents = ref<Document[]>([])

const submitQuery = async () => {
  if (!queryText.value.trim() || isLoading.value) return

  const question = queryText.value.trim()
  isLoading.value = true

  try {
    const queryRequest: QueryRequest = {
      query: question,
      options: {
        maxSources: 5,
      },
    }

    const response = await queryApi.processQuery(queryRequest)
    
    const historyItem: QueryHistoryItem = {
      ...response,
      question,
      timestamp: new Date().toISOString(),
    }

    queryHistory.value.unshift(historyItem)
    queryText.value = '' // Clear the input
    
    console.log('Query successful:', response)
  } catch (error: any) {
    console.error('Query failed:', error)
    // You could add a toast notification here
  } finally {
    isLoading.value = false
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

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleString()
}

onMounted(() => {
  loadDocuments()
})
</script>