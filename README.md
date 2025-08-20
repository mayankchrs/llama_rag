# RAG Knowledge Base System - MVP

A simple Retrieval-Augmented Generation (RAG) system for document upload and intelligent querying using NestJS, Vue.js, and LlamaIndex.TS.

## 🚀 **Quick Start** (2 Commands)

```bash
# Terminal 1: Start Backend (NestJS + RAG Pipeline)
cd backend && npm run build && node dist/backend/src/main.js

# Terminal 2: Start Frontend (Vue.js + TailwindCSS v4)
cd frontend && npm run dev
```

**Access**: http://localhost:5173 (Frontend) | http://localhost:3001/api/health (Backend)

## 🏗️ Architecture

- **Backend**: NestJS + TypeScript + LlamaIndex.TS
- **Frontend**: Vue.js 3 + TailwindCSS v4 (ESM)
- **RAG Framework**: LlamaIndex.TS v0.11.27 + Built-in Vector Storage  
- **LLM Provider**: OpenAI GPT-4o + text-embedding-3-small
- **Storage**: Local files (no external database needed)

## 📁 Project Structure

```
knowledge_base/
├── backend/                 # NestJS backend application
│   ├── src/
│   │   ├── modules/
│   │   │   ├── documents/   # Document upload & processing
│   │   │   ├── query/       # Query processing & RAG
│   │   │   └── health/      # Health checks
│   │   ├── shared/          # Shared utilities & types
│   │   └── main.ts          # Application entry point
│   ├── uploads/             # Uploaded documents storage
│   ├── storage/             # LlamaIndex persistent storage
│   └── package.json
├── frontend/                # Vue.js frontend application
│   ├── src/
│   │   ├── components/      # Vue components
│   │   ├── views/           # Page components
│   │   ├── services/        # API service layer
│   │   ├── types/           # TypeScript definitions
│   │   └── main.ts          # Application entry point
│   └── package.json
├── shared/                  # Shared types & utilities
│   └── types.ts             # Common TypeScript interfaces
├── docs/                    # Project documentation
│   ├── PRD.md              # Product Requirements Document
│   ├── TECHNICAL_ARCHITECTURE.md
│   └── TASK_MANAGEMENT.md
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- OpenAI API key
- ⚠️ **Important**: Dependencies already installed

### Setup & Run

1. **Create Environment File:**
   ```bash
   # Create backend/.env file
   echo "OPENAI_API_KEY=your_openai_api_key_here" > backend/.env
   echo "PORT=3001" >> backend/.env
   ```

2. **Start Backend:**
   ```bash
   cd backend && npm run build && node dist/backend/src/main.js
   ```

3. **Start Frontend (New Terminal):**
   ```bash
   cd frontend && npm run dev
   ```

4. **Access Application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001/api/health

### ✅ No External Dependencies
- ❌ ~~ChromaDB~~ - Using LlamaIndex built-in vector storage
- ✅ Only need OpenAI API key

## 📖 API Documentation

### Document Upload
```
POST /api/documents/upload
Content-Type: multipart/form-data
Body: { file: File }
Response: { id: string, filename: string, status: 'processing' }
```

### Query Processing
```
POST /api/query
Body: { query: string }
Response: { 
  answer: string,
  sources: Array<{ document: string, chunk: string, similarity: number }>,
  processingTime: number
}
```

## 🎯 Features

- **Document Upload**: TXT files supported (PDF, CSV, JSON ready for extension)
- **Intelligent Processing**: LlamaIndex.TS document processing & vector indexing
- **Vector Search**: Built-in LlamaIndex vector storage with semantic search
- **AI Responses**: OpenAI GPT-4o with text-embedding-3-small, full source attribution
- **Modern UI**: Vue.js 3 + TailwindCSS v4 with responsive design

## 📋 Current Status

**Phase**: ✅ **COMPLETE & OPERATIONAL**  
**Backend**: ✅ Running with GPT-4o + RAG pipeline  
**Frontend**: ✅ Vue.js + TailwindCSS v4 interface  
**Integration**: ✅ Full-stack working with API proxy  
**Testing**: ✅ Document upload, processing, and querying verified

**Performance**: 1.3s document processing | 5-6s GPT-4o query responses

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run start:dev      # Development server
npm run build          # Production build
npm run test           # Run tests
```

### Frontend Development
```bash
cd frontend
npm run dev            # Development server
npm run build          # Production build
npm run preview        # Preview production build
```

## 📚 Documentation

- [Product Requirements](./docs/PRD.md)
- [Technical Architecture](./docs/TECHNICAL_ARCHITECTURE.md) 
- [Task Management](./docs/TASK_MANAGEMENT.md)

## 🤝 Contributing

1. Check the task management document for current priorities
2. Create feature branches from main
3. Follow TypeScript best practices
4. Update documentation as needed

## 📄 License

MIT License - see LICENSE file for details

---

**Built with**: NestJS, Vue.js, LlamaIndex.TS, ChromaDB, OpenAI