"""
Sentiment Analysis Engine using Word2Vec + Logistic Regression
Now supports English + Hindi + Hinglish
"""

import os
import re
import numpy as np
import pandas as pd
from gensim.models import Word2Vec
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import warnings

warnings.filterwarnings('ignore')

# ---------- Paths ----------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')

DATASETS = {
    'general': os.path.join(DATASET_DIR, 'sentiment_data.csv'),
    'tmdb': os.path.join(DATASET_DIR, 'tmdb_reviews.csv'),
    'twitter': os.path.join(DATASET_DIR, 'twitter_sentiment.csv'),
    'amazon': os.path.join(DATASET_DIR, 'amazon_reviews.csv'),
}

# ---------- Globals ----------
_w2v_model = None
_classifier = None
_is_trained = False

_training_accuracy = 0.0
_classification_report = ""

_label_map = {'positive': 2, 'neutral': 1, 'negative': 0}
_reverse_label_map = {v: k for k, v in _label_map.items()}


# ============================================================
# Hinglish Sentiment Dictionary
# ============================================================

HINGLISH_POSITIVE = {
    "achha","acha","badiya","mast","awesome","sahi","badhiya",
    "shandar","best","love","loved","great","super","fantastic"
}

HINGLISH_NEGATIVE = {
    "bakwas","bekar","bekaar","ghatiya","worst","hate",
    "faltu","kharab","bura","poor","useless"
}


# ============================================================
# Text preprocessing
# ============================================================

def preprocess_text(text: str):
    """
    Clean text and support English + Hindi + Hinglish
    """

    text = text.lower().strip()

    # Keep English letters + Hindi characters
    text = re.sub(r'[^a-z\u0900-\u097F\s]', '', text)

    tokens = text.split()

    # remove very small tokens
    tokens = [t for t in tokens if len(t) > 1]

    return tokens


# ============================================================
# Sentence vector
# ============================================================

def sentence_vector(tokens):

    global _w2v_model

    vectors = []

    for word in tokens:

        if word in _w2v_model.wv:
            vectors.append(_w2v_model.wv[word])

    if len(vectors) == 0:
        return np.zeros(_w2v_model.vector_size)

    return np.mean(vectors, axis=0)


# ============================================================
# Load datasets
# ============================================================

def load_datasets():

    frames = []

    for name, path in DATASETS.items():

        if os.path.exists(path):

            df = pd.read_csv(path)

            df.columns = [c.lower() for c in df.columns]

            if 'text' not in df.columns or 'sentiment' not in df.columns:
                continue

            df = df[['text','sentiment']]

            frames.append(df)

    combined = pd.concat(frames, ignore_index=True)

    return combined


# ============================================================
# Train model
# ============================================================

def train_model():

    global _w2v_model
    global _classifier
    global _is_trained
    global _training_accuracy
    global _classification_report

    df = load_datasets()

    df['tokens'] = df['text'].astype(str).apply(preprocess_text)

    # Train Word2Vec
    _w2v_model = Word2Vec(

        sentences=df['tokens'],

        vector_size=150,
        window=5,
        min_count=1,
        workers=4,
        epochs=80,
        sg=1,
        seed=42
    )

    # Sentence vectors
    X = np.array([sentence_vector(t) for t in df['tokens']])
    y = df['sentiment'].map(_label_map)

    X_train,X_test,y_train,y_test = train_test_split(

        X,y,
        test_size=0.2,
        random_state=42,
        stratify=y
    )

    _classifier = LogisticRegression(

        max_iter=1000,
        multi_class='multinomial',
        solver='lbfgs',
        random_state=42
    )

    _classifier.fit(X_train,y_train)

    y_pred = _classifier.predict(X_test)

    _training_accuracy = accuracy_score(y_test,y_pred)

    _classification_report = classification_report(y_test,y_pred)

    _is_trained = True


# ============================================================
# Hinglish sentiment boost
# ============================================================

def hinglish_sentiment_hint(tokens):

    score = 0

    for t in tokens:

        if t in HINGLISH_POSITIVE:
            score += 1

        if t in HINGLISH_NEGATIVE:
            score -= 1

    return score


# ============================================================
# Prediction
# ============================================================

def predict_sentiment(text):

    global _is_trained

    if not _is_trained:
        train_model()

    tokens = preprocess_text(text)

    vec = sentence_vector(tokens).reshape(1,-1)

    probs = _classifier.predict_proba(vec)[0]

    pred = _classifier.predict(vec)[0]

    # Hinglish hint adjustment
    hint = hinglish_sentiment_hint(tokens)

    if hint > 0:
        pred = 2

    elif hint < 0:
        pred = 0

    label = _reverse_label_map[pred]

    return {

        "label":label,
        "confidence":float(max(probs)),
        "probabilities":{

            "negative":float(probs[0]),
            "neutral":float(probs[1]),
            "positive":float(probs[2])
        }
    }


# ============================================================
# Utility
# ============================================================

def get_model_stats():

    return {

        "accuracy":_training_accuracy,
        "report":_classification_report
    }
def ensure_trained():
    """
    Ensures model is trained before prediction
    """
    global _is_trained

    if not _is_trained:
        train_model()