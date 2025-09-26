# /chat-service/llm/summarization.py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
import logging

logger = logging.getLogger(__name__)

MODEL_ID = "facebook/bart-large-cnnB"
summarization_pipeline = {}

# Load the model and tokenizer at module load time
logger.info(f"Loading summarization model: {MODEL_ID}")
try:
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        dtype=torch.float16
    )

    summarization_pipeline["tokenizer"] = tokenizer
    summarization_pipeline["model"] = model
    
    logger.info("Summarization model loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load summarization model: {e}")
    summarization_pipeline["model"] = None # Indicate failure

def summarize_text(text_to_summarize: str) -> str:
    """
    Summarizes a given block of text using the SummLlama3.2-3B model.
    """
    # Check if the model was loaded successfully
    if summarization_pipeline.get("model") is None:
        logger.error("Summarization model is not available.")
        return "Error: Could not generate summary."

    tokenizer = summarization_pipeline["tokenizer"]
    model = summarization_pipeline["model"]

    # Format the prompt according to the model's requirements
    prompt = f"""Summarize the following conversation from a second-person point of view. In the summary, refer to the 'User' as 'you' and the 'Assistant' as the 'GreenMind Therapist'.

Conversation:
{text_to_summarize}

Summary:"""
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    # Generate the summary
    outputs = model.generate(**inputs, max_new_tokens=150, do_sample=False)
    summary = tokenizer.decode(outputs[0], skip_special_tokens=True)
    
    # Clean up the output to only return the summary part
    summary_text = summary.split("Summary:")[1].strip()
    
    return summary_text