What is AI PDF Summarizer Bot ?
-> Simply said it is an AI application that lets you talk to your PDF with knowledge already present in your pdf file.

What are the technologies used in this application?
-> 
1. Next.js   : For building the front-end and back-end of the application.
2. QdrantDB  : Used for vector db provisioning for AI.
3. Clerk     : For Authentication layer of application.
4. LangChain : To build this RAG with Qdrant.
5. Docker    : To run valkey for redis and qdrant for vector embeddings storage
6. Google API: To have the model to answer the questions.

How to run the application?
1. Start docker 
2. Run docker compose up in the root directory of application
3. Run npm run dev in the client directory
4. Run nodemon index.js in the server directory
5. Run nodemon worker.js in the server directory
6. You need to have .env file in the server directory with key-value pairs:
    GOOGLE_API_KEY=VALUE
    QDRANT_URL=VALUE
7. You need to have .env.local file in the client directory with key-value pairs:
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=VALUE
    CLERK_SECRET_KEY=VALUE