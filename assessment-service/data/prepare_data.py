import pandas as pd
import os

# Define file paths relative to this script
DATA_DIR = os.path.dirname(__file__)
RAW_DATA_PATH = os.path.join(DATA_DIR, 'data.csv')
OUTPUT_PATH = os.path.join(DATA_DIR, 'sample_responses.csv')

def transform_dass_data():
    """
    Transforms the wide-format DASS data from Kaggle into the long-format
    needed for the calibration script.
    """
    print(f"Loading raw data from {RAW_DATA_PATH}...")
    try:
        df_raw = pd.read_csv(RAW_DATA_PATH)
    except FileNotFoundError:
        print(f"Error: '{RAW_DATA_PATH}' not found. Please place it in the 'data' directory.")
        return

    question_cols = [f'Q{i}A' for i in range(1, 43)]
    df_answers = df_raw[question_cols].copy()
    df_answers['user_id'] = range(1, len(df_answers) + 1)

    print("Transforming data from wide to long format...")
    df_long = df_answers.melt(
        id_vars=['user_id'], value_vars=question_cols,
        var_name='item_id', value_name='answer'
    )
    
    df_long['answer'] = df_long['answer'] - 1
    df_long = df_long[df_long['answer'] >= 0]

    print(f"Saving {len(df_long)} responses to '{OUTPUT_PATH}'...")
    df_long.to_csv(OUTPUT_PATH, index=False)
    print("Data preparation complete!")

if __name__ == "__main__":
    transform_dass_data()