import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { Queue } from 'bullmq';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import {GoogleGenAI} from '@google/genai';
import { QdrantVectorStore } from "@langchain/qdrant";
import dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({apiKey: process.env.GOOGLE_API_KEY});

const queue = new Queue('file-upload-queue', {connection: { host: 'localhost', port: 6379 } });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, `${uniqueSuffix}-${file.originalname}`)
  }
})

const upload = multer({storage: storage});

const app = express();
app.use(cors());
app.use(express.json());

app.post('/upload/pdf', upload.single('pdf'), async (req, res) => {
    await queue.add("file-ready", JSON.stringify({
        filename: req.file.originalname,
        source: req.file.destination,
        path: req.file.path
    }))
    return res.json({message: "File Uploaded Successfully!", success: true, file: req.file});
});

app.post('/chat', async (req, res) => {
    const embeddings = new GoogleGenerativeAIEmbeddings({
        apiKey: process.env.GOOGLE_API_KEY,
        model: "gemini-embedding-001",
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
        url: process.env.QDRANT_URL,
        collectionName: "langchainjs-testing",
    });

    const userQuery = req.body.message;
    const retriever =  vectorStore.asRetriever({
        k: 2,
    });
    const result = await retriever.invoke(userQuery);
    const SYSTEM_PROMPT = `You are a helpful AI assistant. Use the following context to answer the user query.
    Context: ${JSON.stringify(result)}`;
    const chatResult = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${SYSTEM_PROMPT}\n\nUser Query: ${userQuery}`,
    });
    return res.json({chatResult: chatResult.text});
});

app.listen(5000, () => {
    console.log('Server started on port 5000');
})