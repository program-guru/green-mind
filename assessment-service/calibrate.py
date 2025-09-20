import pandas as pd
from girth import grm_mml
import logging
from db.postgres import get_db_cursor
from joblib import Parallel, delayed

logger = logging.getLogger(__name__)

# Define file paths relative to the project root
METADATA_PATH = "assessment-service/data/item_bank_metadata.csv"
RESPONSES_PATH = "assessment-service/data/sample_responses.csv"

# Chunk size for reading CSV in parts
CHUNK_SIZE = 100


def load_responses_for_items(item_ids):
    """
    Load only the responses that match the given item_ids,
    by streaming through the CSV in chunks.
    """
    dfs = []
    for chunk in pd.read_csv(
        RESPONSES_PATH,
        usecols=['user_id', 'item_id', 'answer'],
        chunksize=CHUNK_SIZE,
        dtype={'user_id': int, 'item_id': str, 'answer': float}
    ):
        filtered = chunk[chunk['item_id'].isin(item_ids)]
        if not filtered.empty:
            dfs.append(filtered)
    if dfs:
        return pd.concat(dfs, ignore_index=True)
    return pd.DataFrame(columns=['user_id', 'item_id', 'answer'])


def process_dimension(dimension, metadata):
    """
    Process calibration + DB ingestion for a single dimension.
    """
    logger.info(f"Calibrating dimension: {dimension}")

    # Get item IDs and content for the current dimension
    dimension_items = metadata[metadata['dimension'] == dimension]
    item_ids = dimension_items['item_id'].tolist()

    # Load responses only for these items (chunked)
    dimension_responses = load_responses_for_items(item_ids)
    if dimension_responses.empty:
        logger.warning(f"No responses found for dimension {dimension}")
        return

    # Pivot into matrix form for girth
    response_matrix = dimension_responses.pivot(
        index='user_id',
        columns='item_id',
        values='answer'
    )

    # Log dropped items
    dropped = set(item_ids) - set(response_matrix.columns)
    if dropped:
        logger.warning(f"Dropped items for {dimension}: {dropped}")

    # Fill missing answers with -1 (girth standard for missing)
    response_array = response_matrix.fillna(-1).astype(int).values

    # Run IRT GRM estimation
    irt_results = grm_mml(response_array)

    difficulties = irt_results['Difficulty']
    discriminations = irt_results['Discrimination']

    # Insert into DB
    with get_db_cursor(commit=True) as cur:
        valid_items = response_matrix.columns.tolist() 
        for i, item_id in enumerate(valid_items):
            if i >= len(difficulties):
                logger.warning(f"Skipping item {item_id}, no IRT params returned")
                continue

            content = dimension_items.loc[
                dimension_items['item_id'] == item_id, 'content'
            ].iloc[0]

            difficulty_thresholds = difficulties[i].tolist()

            cur.execute(
                """
                INSERT INTO item_bank (item_id, content, dimension, discrimination, difficulty)
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (item_id) DO UPDATE SET
                    content = EXCLUDED.content,
                    dimension = EXCLUDED.dimension,
                    discrimination = EXCLUDED.discrimination,
                    difficulty = EXCLUDED.difficulty;
                """,
                (item_id, content, dimension,
                 float(discriminations[i]),
                 difficulty_thresholds)
            )

    logger.info(f"Completed ingestion for dimension: {dimension}")


def calibrate_and_ingest():
    print(f"Reading metadata from {METADATA_PATH}")
    metadata = pd.read_csv(METADATA_PATH)

    # Get list of unique dimensions
    dimensions = metadata['dimension'].unique().tolist()

    # Run parallel jobs (adjust n_jobs based on CPU cores)
    Parallel(n_jobs=4)(
        delayed(process_dimension)(dim, metadata) for dim in dimensions
    )

    logger.info("Item bank calibration and ingestion complete.")


if __name__ == "__main__":
    calibrate_and_ingest()
