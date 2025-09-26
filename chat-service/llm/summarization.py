# /chat-service/llm/summarization.py
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
import logging

logger = logging.getLogger(__name__)

MODEL_ID = "DISLab/SummLlama3.2-3B"
summarization_pipeline = {}

def summarize_text(text_to_summarize: str) -> str:
    """
    Summarizes a given block of text using the SummLlama3.2-3B model.
    Loads the model on the first call and caches it for subsequent use.
    """
    # Load the model and tokenizer only on the first run
    if "model" not in summarization_pipeline:
        logger.info(f"Loading summarization model for the first time: {MODEL_ID}")
        try:
            tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

            model = AutoModelForCausalLM.from_pretrained(
                MODEL_ID,
                dtype=torch.float16,
                device_map="auto"
            )

            summarization_pipeline["tokenizer"] = tokenizer
            summarization_pipeline["model"] = model
            
            logger.info("Summarization model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load summarization model: {e}")
            return "Error: Could not generate summary."

    tokenizer = summarization_pipeline["tokenizer"]
    model = summarization_pipeline["model"]

    # Format the prompt according to the model's requirements
    prompt = f"Summarize the following conversation:\n{text_to_summarize}\n\nSummary:"
    inputs = tokenizer(prompt, return_tensors="pt").to(model.device)

    # Generate the summary
    outputs = model.generate(**inputs, max_new_tokens=150, do_sample=False)
    summary = tokenizer.decode(outputs[0], skip_special_tokens=True)
    
    # Clean up the output to only return the summary part
    summary_text = summary.split("Summary:")[1].strip()
    
    return summary_text