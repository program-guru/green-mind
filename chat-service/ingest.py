import os
from sentence_transformers import SentenceTransformer
from PyPDF2 import PdfReader
from llama_index.core.node_parser import SentenceSplitter
from llama_index.core import Document
import logging
from db.postgres import get_db_cursor

# --- Configuration ---
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Place your CBT guide PDFs in this folder
SOURCE_DOCS_DIR = os.path.join(os.path.dirname(__file__), "knowledge_base_docs")
EMBEDDING_MODEL_NAME = 'sentence-transformers/all-MiniLM-L6-v2'

def main():
    logger.info("Starting RAG ingestion process...")

    # 1. Load the SentenceTransformer model
    model = SentenceTransformer(EMBEDDING_MODEL_NAME)
    
    # 2. Process all PDFs and create a list of all text chunks
    all_chunks = []
    if not os.path.exists(SOURCE_DOCS_DIR):
        logger.error(f"Source directory not found: {SOURCE_DOCS_DIR}")
        return

    for filename in os.listdir(SOURCE_DOCS_DIR):
        if filename.lower().endswith(".pdf"):
            filepath = os.path.join(SOURCE_DOCS_DIR, filename)
            logger.info(f"Processing PDF: {filename}")
            try:
                reader = PdfReader(filepath)
                pdf_text = "".join(page.extract_text() for page in reader.pages if page.extract_text())
                
                document = Document(text=pdf_text, doc_id=filename)
                splitter = SentenceSplitter(chunk_size=512, chunk_overlap=20)
                nodes = splitter.get_nodes_from_documents([document])
                all_chunks.extend([node.get_content() for node in nodes])
            except Exception as e:
                logger.error(f"Failed to process {filename}: {e}")

    if not all_chunks:
        logger.warning("No text chunks found to process. Exiting.")
        return
        
    # 3. Generate embeddings for all documents in a single batch
    logger.info(f"Generating embeddings for {len(all_chunks)} chunks...")
    document_embeddings = model.encode_document(all_chunks, show_progress_bar=True)
    logger.info("Embedding generation complete.")

    # 4. Ingest chunks and embeddings into the database using the database module
    logger.info("Ingesting data into database...")
    
    # Use the context manager from db.postgres module with commit=True to ensure changes are committed
    with get_db_cursor(commit=True) as cur:
        for chunk, embedding in zip(all_chunks, document_embeddings):
            cur.execute(
                "INSERT INTO knowledge_base_chunks (content, embedding) VALUES (%s, %s)",
                (chunk, embedding.tolist())
            )
    
    logger.info("Ingestion complete!")

if __name__ == "__main__":
    main()