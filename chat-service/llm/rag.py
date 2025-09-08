# /chat-service/llm/rag.py
from sentence_transformers import SentenceTransformer
from ..db.postgres import get_db_cursor

# Initialize the model once when the module is imported
model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')

def retrieve_cbt_context(query_text: str, top_k: int = 2) -> str:
    """
    Retrieves the most relevant context from the knowledge base using Gemma.
    """
    # 1. Create a query embedding using the specific 'encode_query' method
    query_embedding = model.encode(query_text)

    # 2. Perform a vector similarity search in the database
    # Convert the embedding to the format expected by pgvector
    embedding_str = '[' + ','.join(map(str, query_embedding.tolist())) + ']'
    with get_db_cursor() as cur:
        cur.execute(
            "SELECT content FROM knowledge_base_chunks ORDER BY embedding <=> %s::vector LIMIT %s",
            (embedding_str, top_k)
        )
        results = cur.fetchall()

    if not results:
        return ""

    # 3. Combine and return the retrieved text chunks
    return "\n\n".join([row[0] for row in results])