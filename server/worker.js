import { Worker } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { Document } from "@langchain/core/documents";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { CharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import dotenv from "dotenv";
dotenv.config();

const worker = new Worker('file-upload-queue', 
    async (job) => {
        const data = JSON.parse(job.data);
        /*
            Path: data.path
            read the pdf from path
            chunk the pdf
            call the openai embedding model for every chunk
            store the chunk in Qdrant DB
        */

        // Load the PDF document
        const loader = new PDFLoader(data.path);
        const docs = await loader.load();

        // const textSplitter = new CharacterTextSplitter({
        //     chunkSize: 300,
        //     chunkOverlap: 0,
        // });
        // const texts = await textSplitter.splitText(docs[0]); 
        
        const embeddings = new GoogleGenerativeAIEmbeddings({
            apiKey: process.env.GOOGLE_API_KEY,
            model: "gemini-embedding-001",
        });

        const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
            url: process.env.QDRANT_URL,
            collectionName: "langchainjs-testing",
        });
        await vectorStore.addDocuments(docs);
    },
    { 
      concurrency: 1000, 
      connection: { host: 'localhost', port: 6379 } 
    }
);
 