# 🧠 Sentiment Analysis using NLP & Word2Vec

An AI-powered Sentiment Analysis web application built with **Django**, **Python**, **Natural Language Processing (NLP)**, and **Word2Vec**. The system analyzes English and Hinglish text and classifies it into **Positive**, **Negative**, or **Neutral** sentiments.

---

## 📌 Project Overview

This project demonstrates the implementation of Natural Language Processing techniques for sentiment classification. It utilizes Word2Vec embeddings and a trained Machine Learning model to understand the semantic meaning of text and predict its sentiment accurately.

The application provides a simple and interactive web interface where users can enter reviews, comments, or social media posts and instantly receive sentiment predictions.

---

## ✨ Features

- Analyze English and Hinglish text
- Predict Positive, Negative, and Neutral sentiments
- Word2Vec-based text representation
- NLP preprocessing pipeline
- Interactive Django web application
- Clean and user-friendly interface
- Fast real-time sentiment prediction
- Easy model integration and retraining

---

## 🛠️ Technologies Used

- Python
- Django
- Natural Language Processing (NLP)
- Word2Vec (Gensim)
- Scikit-learn
- Pandas
- NumPy
- HTML
- CSS
- JavaScript

---

## 📂 Project Structure

```
Sentiment-Analysis/
│
├── analyzer/
├── sentiment_project/
├── templates/
├── static/
├── dataset/
├── models/
├── word2vec.model
├── tokenizer.pkl
├── sentiment_model.h5
├── manage.py
├── requirements.txt
└── README.md
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/sentiment-analysis.git
cd sentiment-analysis
```

### Create Virtual Environment

```bash
python -m venv venv
```

Activate Environment

Windows

```bash
venv\Scripts\activate
```

Linux/Mac

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Run Server

```bash
python manage.py runserver
```

Open your browser:

```
http://127.0.0.1:8000/
```

---

## 🧹 NLP Pipeline

- Text Cleaning
- Lowercase Conversion
- Remove URLs
- Remove Punctuation
- Remove Stopwords
- Tokenization
- Lemmatization
- Word2Vec Embedding
- Sentiment Prediction

---

## 📊 Dataset

The project is trained using multiple sentiment datasets including:

- IMDb Movie Reviews
- Amazon Product Reviews
- Twitter Sentiment Dataset
- Hinglish Sentiment Dataset

These datasets are combined to improve the model's ability to understand both English and Hinglish text.

---

## 📈 Model

The sentiment classifier is trained using Word2Vec embeddings with a Machine Learning model for accurate sentiment classification.

Supported Classes:

- 😊 Positive
- 😐 Neutral
- 😞 Negative

---

## 🚀 Future Improvements

- BERT/RoBERTa based sentiment analysis
- Emotion Detection
- Aspect-Based Sentiment Analysis
- Multilingual Support
- Confidence Score Visualization
- Real-time Social Media Analysis
- REST API Integration

---

## 📸 Screenshots

Add screenshots of:

- Home Page
- Sentiment Prediction
- Dashboard
- Results Page

---

## 👨‍💻 Author

**Pranjal Shah**

GitHub: https://github.com/Pranjal-1307

LinkedIn: https://www.linkedin.com/in/pranjal-shah-585810294/

---

## ⭐ If you found this project useful, please give it a Star!
