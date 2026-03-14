/**
 * Sentiment Analyzer – Main JavaScript
 * Handles AJAX analysis, chart rendering, animations, and UI interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initTextarea();
    initSampleChips();
    initAnalyzeForm();
    initAnimations();
});

/* =========================================
   Navbar
   ========================================= */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');

    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar?.classList.add('scrolled');
        } else {
            navbar?.classList.remove('scrolled');
        }
    });

    // Mobile toggle
    toggle?.addEventListener('click', () => {
        links?.classList.toggle('open');
    });
}

/* =========================================
   Textarea character count
   ========================================= */
function initTextarea() {
    const textarea = document.getElementById('text-input');
    const charCount = document.getElementById('char-count');

    if (textarea && charCount) {
        textarea.addEventListener('input', () => {
            charCount.textContent = `${textarea.value.length} chars`;
        });
    }
}

/* =========================================
   Sample text chips
   ========================================= */
function initSampleChips() {
    document.querySelectorAll('.sample-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const textarea = document.getElementById('text-input');
            if (textarea) {
                textarea.value = chip.dataset.text;
                textarea.dispatchEvent(new Event('input'));
                textarea.focus();
            }
        });
    });
}

/* =========================================
   Analysis Form (AJAX)
   ========================================= */
function initAnalyzeForm() {
    const form = document.getElementById('analyze-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text = document.getElementById('text-input').value.trim();
        if (!text) return;

        const btn = document.getElementById('analyze-btn');
        const resultSection = document.getElementById('result-section');

        // Loading state
        btn.classList.add('loading');
        btn.disabled = true;

        try {
            const response = await fetch('/api/analyze/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) throw new Error('Analysis failed');

            const data = await response.json();
            renderResult(data);
            resultSection.classList.add('visible');
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
            console.error(err);
            alert('An error occurred. Please try again.');
        } finally {
            btn.classList.remove('loading');
            btn.disabled = false;
        }
    });
}

/* =========================================
   Render analysis result
   ========================================= */
function renderResult(data) {
    const emojiMap = {
        positive: '😊',
        negative: '😔',
        neutral: '😐',
    };

    // Sentiment badge
    const badge = document.getElementById('sentiment-badge');
    badge.className = `sentiment-badge glass-card ${data.label}`;
    document.getElementById('sentiment-emoji').textContent = emojiMap[data.label] || '🤔';
    document.getElementById('sentiment-label').textContent = data.label;

    // Confidence ring
    const pct = Math.round(data.confidence * 100);
    document.getElementById('confidence-number').textContent = `${pct}%`;

    const circle = document.getElementById('confidence-circle');
    const circumference = 2 * Math.PI * 68; // r=68
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = circumference;
    circle.className = `ring-fill ${data.label}`;

    // Animate ring
    requestAnimationFrame(() => {
        circle.style.strokeDashoffset = circumference - (circumference * data.confidence);
    });

    // Probability bars
    const probContainer = document.getElementById('prob-bars');
    probContainer.innerHTML = '';

    const order = ['positive', 'neutral', 'negative'];
    for (const label of order) {
        const prob = data.probabilities[label] || 0;
        const percentage = Math.round(prob * 100);

        const item = document.createElement('div');
        item.className = 'prob-item';
        item.innerHTML = `
            <span class="prob-label">${label}</span>
            <div class="prob-bar-container">
                <div class="prob-bar-fill ${label}" style="width: 0%"></div>
            </div>
            <span class="prob-value">${percentage}%</span>
        `;
        probContainer.appendChild(item);

        // Animate bar
        requestAnimationFrame(() => {
            setTimeout(() => {
                item.querySelector('.prob-bar-fill').style.width = `${percentage}%`;
            }, 100);
        });
    }

    // Tokens
    const tokenContainer = document.getElementById('token-chips');
    tokenContainer.innerHTML = '';

    if (data.tokens && data.word_vectors) {
        data.tokens.forEach(token => {
            const chip = document.createElement('span');
            chip.className = `token-chip ${data.word_vectors[token] ? 'in-vocab' : ''}`;
            chip.textContent = token;
            tokenContainer.appendChild(chip);
        });
    }
}

/* =========================================
   Dashboard Charts (Chart.js)
   ========================================= */
function initDashboardCharts(historyData) {
    if (!historyData || historyData.length === 0) return;

    // Sentiment Distribution (Doughnut)
    const doughnutCtx = document.getElementById('sentimentDoughnut');
    if (doughnutCtx) {
        const counts = { positive: 0, negative: 0, neutral: 0 };
        historyData.forEach(h => { counts[h.label] = (counts[h.label] || 0) + 1; });

        new Chart(doughnutCtx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Negative'],
                datasets: [{
                    data: [counts.positive, counts.neutral, counts.negative],
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(239, 68, 68, 0.8)',
                    ],
                    borderWidth: 0,
                    hoverOffset: 8,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#9898b8',
                            padding: 16,
                            font: { family: 'Inter', size: 12 },
                        },
                    },
                },
            },
        });
    }

    // Confidence Over Time (Line)
    const lineCtx = document.getElementById('confidenceLine');
    if (lineCtx) {
        const reversed = [...historyData].reverse();
        const labels = reversed.map((_, i) => `#${i + 1}`);
        const confidences = reversed.map(h => Math.round(h.confidence * 100));

        const gradient = lineCtx.getContext('2d').createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, 'rgba(124, 58, 237, 0.3)');
        gradient.addColorStop(1, 'rgba(124, 58, 237, 0.01)');

        new Chart(lineCtx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Confidence %',
                    data: confidences,
                    borderColor: '#7c3aed',
                    backgroundColor: gradient,
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointBackgroundColor: '#7c3aed',
                    pointBorderColor: '#0a0a1a',
                    pointBorderWidth: 2,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: 'rgba(255,255,255,0.04)' },
                        ticks: { color: '#6868a0', font: { size: 11 } },
                    },
                    y: {
                        min: 0, max: 100,
                        grid: { color: 'rgba(255,255,255,0.04)' },
                        ticks: { color: '#6868a0', font: { size: 11 } },
                    },
                },
                plugins: {
                    legend: { display: false },
                },
            },
        });
    }
}

/* =========================================
   Scroll-triggered animations
   ========================================= */
function initAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        observer.observe(el);
    });

    // Animated counters
    document.querySelectorAll('[data-counter]').forEach(el => {
        const target = parseInt(el.dataset.counter, 10);
        if (isNaN(target)) return;

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(el, target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counterObserver.observe(el);
    });
}

function animateCounter(el, target) {
    const duration = 1500;
    const start = performance.now();

    function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target);

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/* =========================================
   Clear History
   ========================================= */
function clearHistory() {
    if (!confirm('Clear all analysis history?')) return;

    fetch('/api/clear-history/', { method: 'POST' })
        .then(res => res.json())
        .then(() => location.reload())
        .catch(err => console.error(err));
}
