import pandas as pd
from girth import twopl_mml
import logging
from db.postgres import get_db_cursor # Assuming you create a db module

logger = logging.getLogger(__name__)

# --- PREPARATION ---
# 1. Create a CSV with your question metadata: item_bank_metadata.csv
#    Columns: item_id, content, dimension (e.g., 'depression')
#
# 2. Create a CSV with sample user responses: sample_responses.csv
#    Columns: user_id, item_id, answer (0, 1, etc.)
#    This data is needed to statistically calibrate the questions.

def calibrate_and_ingest():
    metadata = pd.read_csv("item_bank_metadata.csv")
    responses = pd.read_csv("sample_responses.csv")
    
    with get_db_cursor(commit=True) as cur:
        # Loop through each dimension (depression, anxiety, etc.)
        for dimension in metadata['dimension'].unique():
            logger.info(f"Calibrating dimension: {dimension}")
            
            # Get item IDs for the current dimension
            dimension_items = metadata[metadata['dimension'] == dimension]
            item_ids = dimension_items['item_id'].tolist()
            
            # Filter the response data for only these items
            dimension_responses = responses[responses['item_id'].isin(item_ids)]
            
            # Pivot the data into the format required by 'girth'
            response_matrix = dimension_responses.pivot(index='user_id', columns='item_id', values='answer')
            
            # Perform the 2-Parameter Logistic (2PL) IRT estimation
            irt_results = twopl_mml(response_matrix.values)
            
            # The results contain difficulty and discrimination parameters
            difficulties = irt_results['Difficulty']
            discriminations = irt_results['Discrimination']
            
            # Ingest calibrated items into the database
            for i, item_id in enumerate(item_ids):
                content = dimension_items[dimension_items['item_id'] == item_id]['content'].iloc[0]
                cur.execute(
                    """
                    INSERT INTO item_bank (item_id, content, dimension, discrimination, difficulty)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (int(item_id), content, dimension, float(discriminations[i]), float(difficulties[i]))
                )
    logger.info("Item bank calibration and ingestion complete.")

if __name__ == "__main__":
    calibrate_and_ingest()