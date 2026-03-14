"""
Django views for the Sentiment Analyzer app.
"""

import json
from datetime import datetime
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .ml.model import predict_sentiment, get_model_stats, ensure_trained


def home(request):
    """Landing page with hero section."""
    return render(request, 'analyzer/home.html')


def analyze_page(request):
    """Analysis page with text input form."""
    return render(request, 'analyzer/analyze.html')


@csrf_exempt
@require_http_methods(["POST"])
def analyze_api(request):
    """API endpoint: accept text, return sentiment prediction as JSON."""
    try:
        body = json.loads(request.body)
        text = body.get('text', '').strip()
    except (json.JSONDecodeError, AttributeError):
        text = request.POST.get('text', '').strip()

    if not text:
        return JsonResponse({'error': 'Please provide text to analyze.'}, status=400)

    result = predict_sentiment(text)

    # Store in session history
    history = request.session.get('analysis_history', [])
    history.insert(0, {
        'text': text[:200],
        'label': result['label'],
        'confidence': result['confidence'],
        'probabilities': result['probabilities'],
        'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
    })
    # Keep last 50 entries
    request.session['analysis_history'] = history[:50]

    return JsonResponse(result)


def history_page(request):
    """History page showing previous analyses."""
    history = request.session.get('analysis_history', [])
    return render(request, 'analyzer/history.html', {'history': history})


def clear_history(request):
    """Clear analysis history from session."""
    request.session['analysis_history'] = []
    return JsonResponse({'status': 'cleared'})


def dashboard_page(request):
    """Dashboard with statistics and charts."""
    history = request.session.get('analysis_history', [])

    # Aggregate stats
    total = len(history)
    positive = sum(1 for h in history if h['label'] == 'positive')
    negative = sum(1 for h in history if h['label'] == 'negative')
    neutral = sum(1 for h in history if h['label'] == 'neutral')
    avg_confidence = (
        round(sum(h['confidence'] for h in history) / total, 4)
        if total > 0 else 0
    )

    stats = {
        'total': total,
        'positive': positive,
        'negative': negative,
        'neutral': neutral,
        'avg_confidence': avg_confidence,
    }

    # Get model stats
    try:
        model_stats = get_model_stats()
        model_stats['accuracy'] = round(model_stats['accuracy'] * 100, 2)
    except Exception:
        model_stats = {'accuracy': 0, 'vocab_size': 0, 'vector_size': 0, 'report': '', 'dataset_stats': {}}

    return render(request, 'analyzer/dashboard.html', {
        'stats': stats,
        'model_stats': model_stats,
        'dataset_stats': json.dumps(model_stats.get('dataset_stats', {})),
        'history_json': json.dumps(history[:20]),
    })


def about_page(request):
    """About page explaining the algorithm."""
    return render(request, 'analyzer/about.html')
