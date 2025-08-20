# Technical Architecture Document
## RAG Knowledge Base System - MVP

### 1. System Overview

**Architecture Type**: Simple Full-Stack Web Application  
**Deployment Model**: Local development, basic production deployment  
**Database Strategy**: ChromaDB for vectors, basic file storage  
**API Design**: RESTful API  

### 2. Simplified MVP Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Layer                           │
│  Vue.js 3 + TailwindCSS + TypeScript                      │
│  - Document Upload Page                                     │
│  - Query Interface Page                                     │
│  - Results Display Page                                     │
└─────────────────┬───────────────────────────────────────────┘
                  │ HTTP
┌─────────────────▼───────────────────────────────────────────┐
│                 Backend Service                             │
│  NestJS + TypeScript + Express                             │
│  - File Upload API                                          │
│  - Document Processing                                      │
│  - Query Processing                                         │
│  - LLM Integration                                          │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                 Data Storage                                │
│                                                             │
│ ┌─────────────┐ ┌─────────────────┐                       │
│ │ ChromaDB    │ │ Local File      │                       │
│ │ (Vectors)   │ │ System          │                       │
│ └─────────────┘ └─────────────────┘                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                External Services                            │
│ ┌─────────────┐                                             │
│ │ OpenAI API  │                                             │
│ └─────────────┘                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3. MVP Technology Stack

#### 3.1 Frontend Stack
- **Framework**: Vue.js 3 (Composition API)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **HTTP Client**: Axios
- **Build Tool**: Vite

#### 3.2 Backend Stack
- **Framework**: NestJS with Express
- **Language**: TypeScript
- **Validation**: class-validator + class-transformer
- **File Upload**: Multer

#### 3.3 Data Storage
- **Vector Database**: ChromaDB (Python/HTTP API)
- **File Storage**: Local File System
- **Document Processing**: 
  - PDF: pdf-parse (Node.js)
  - CSV: csv-parser
  - JSON: Native JSON parsing
  - TXT: fs module

#### 3.4 AI/ML Stack
- **RAG Framework**: LlamaIndex.TS v0.11.27
- **LLM Provider**: @llamaindex/openai (GPT-3.5-turbo/GPT-4)
- **Embeddings**: OpenAI text-embedding-ada-002
- **Vector Store**: ChromaDB via LlamaIndex integration

### 4. RAG Pipeline Architecture

#### 4.1 Document Processing Pipeline (LlamaIndex)

```typescript
// Document Upload → LlamaIndex Processing Flow
Document Upload
    ↓
File Validation (type, size, format)
    ↓
LlamaIndex Document Loading
    ├── PDF → PDFReader()
    ├── TXT → SimpleDirectoryReader()
    ├── CSV → PandasCSVReader()
    └── JSON → JSONReader()
    ↓
LlamaIndex Document Processing
    ├── Automatic text extraction
    ├── Metadata preservation
    └── Document object creation
    ↓
Text Chunking (LlamaIndex)
    ├── SentenceSplitter(chunk_size=1024, chunk_overlap=200)
    ├── Semantic chunking available
    └── Preserve document structure
    ↓
Embedding & Indexing
    ├── OpenAIEmbedding(model="text-embedding-ada-002")
    ├── VectorStoreIndex creation
    └── ChromaVectorStore integration
    ↓
Index Storage
    ├── Persistent storage
    ├── Metadata indexing
    └── Ready for querying
```

#### 4.2 Query Processing Pipeline (LlamaIndex)

```typescript
// Query → LlamaIndex Response Flow
User Query
    ↓
Query Engine Creation
    ├── VectorStoreIndex.as_query_engine()
    ├── Configure retriever (similarity_top_k=5)
    └── Set response synthesizer
    ↓
LlamaIndex Query Processing
    ├── Automatic query preprocessing
    ├── Vector similarity search
    ├── Context retrieval & ranking
    └── Source node collection
    ↓
Response Generation
    ├── LLM: OpenAI GPT-3.5-turbo
    ├── Prompt template: QA_TEMPLATE
    ├── Context window management
    └── Temperature: 0.1
    ↓
LlamaIndex Response Object
    ├── response.response (answer text)
    ├── response.source_nodes (with metadata)
    ├── response.metadata (processing info)
    └── Automatic citation handling
    ↓
Response Formatting
    ├── Extract answer text
    ├── Format source citations
    └── Return structured response
```

#### 4.3 LlamaIndex.TS v0.11.27 Configuration

**Installation:**
```bash
npm install llamaindex
npm install @llamaindex/openai
```

**Document Processing Configuration:**
```typescript
// LlamaIndex.TS v0.11.27 Setup
import { VectorStoreIndex } from "llamaindex";
import { SimpleDirectoryReader } from "@llamaindex/readers/directory";
import { openai } from "@llamaindex/openai";

// Configure LLM
const llm = openai({
  model: "gpt-3.5-turbo",
  temperature: 0.1,
  maxTokens: 500,
});

// Document Loading
const reader = new SimpleDirectoryReader();
const documents = await reader.loadData("./uploads");

// Create Vector Store Index
const index = await VectorStoreIndex.fromDocuments(documents, {
  llm: llm,
});

// Persist Index (optional)
await index.storageContext.persist("./storage");
```

**Query Engine Configuration:**
```typescript
// Create Query Engine
const queryEngine = index.asQueryEngine({
  similarityTopK: 5,
  llm: llm,
});

// Execute Query
const response = await queryEngine.query("Your question here");

// Response Structure (LlamaIndex.TS v0.11.27)
interface QueryResponse {
  response: string;           // Generated answer
  sourceNodes: Array<{        // Source citations
    node: {
      getText(): string;      // Chunk content
      metadata: {
        file_name?: string;
        file_path?: string;
        [key: string]: any;
      };
    };
    score?: number;           // Similarity score
  }>;
}

// Access response data
console.log("Answer:", response.response);
console.log("Sources:", response.sourceNodes.map(node => ({
  text: node.node.getText(),
  filename: node.node.metadata.file_name,
  score: node.score
})));
```

**ChromaDB Integration:**
```typescript
import { ChromaVectorStore } from "llamaindex/storage/vectorStore/ChromaVectorStore";

// Setup ChromaDB
const vectorStore = new ChromaVectorStore({
  collection: "knowledge_base"
});

// Create index with ChromaDB
const index = await VectorStoreIndex.fromVectorStore(vectorStore);
```

#### 4.4 System Prompts

**RAG System Prompt:**
```
You are a helpful assistant that answers questions based on provided context. 
Always base your answers on the given context and cite your sources. 
If the context doesn't contain enough information, say so clearly.

Context: {retrieved_chunks}
Question: {user_query}

Instructions:
1. Answer based only on the provided context
2. Include specific quotes when relevant
3. Cite which document section you're referencing
4. If unsure, acknowledge limitations
```

### 5. API Endpoints

#### 5.1 Document Management
```typescript
// Document Upload
POST /api/documents/upload
Content-Type: multipart/form-data
Body: { file: File }
Response: { id: string, filename: string, status: 'processing' }

// Get Document Status
GET /api/documents/:id/status
Response: { 
  id: string, 
  filename: string, 
  status: 'processing' | 'ready' | 'failed',
  error?: string 
}

// List Documents
GET /api/documents
Response: { documents: DocumentInfo[] }
```

#### 5.2 Query Processing
```typescript
// Submit Query
POST /api/query
Body: { query: string }
Response: { 
  answer: string,
  sources: Array<{
    document: string,
    chunk: string,
    similarity: number
  }>,
  processingTime: number
}
```

### 6. ChromaDB Integration

#### 6.1 Collection Schema
```python
# ChromaDB Collection Configuration
collection_name = "knowledge_base"
embedding_function = "openai"  # Uses OpenAI embeddings
distance_function = "cosine"   # Similarity metric
```

#### 6.2 Document Storage Format
```typescript
interface StoredChunk {
  id: string;                    // unique chunk identifier
  document: string;              // source document filename
  content: string;               // actual text content
  embedding: number[];           // 1536-dimensional vector
  metadata: {
    chunk_index: number;         // position in document
    document_id: string;         // reference to source
    created_at: string;          // timestamp
  };
}
```

### 7. Deployment Architecture

#### 7.1 Development Setup
```bash
# Backend (NestJS)
cd backend
npm install
npm run start:dev

# Frontend (Vue.js)
cd frontend  
npm install
npm run dev

# ChromaDB (Python)
pip install chromadb
# Run as HTTP server or embed in backend
```

#### 7.2 Production Considerations
- **Environment Variables**: OpenAI API key, ChromaDB URL
- **File Storage**: Dedicated upload directory with cleanup
- **Error Handling**: Comprehensive error responses
- **Logging**: Request/response logging for debugging

---

**Document Status**: MVP Technical Architecture v1.0  
**Last Updated**: August 20, 2025

