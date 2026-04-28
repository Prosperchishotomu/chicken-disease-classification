"""
Poultry Q&A Assistant - Multi-Provider Support

Provides reliable answers using:
1. Google Gemini API (primary) - Free tier available
2. Ollama Local (fallback) - Always available, no API limits

Automatically falls back if one provider fails.
"""

import os
import logging
import time
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

# Google Gemini setup
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY') or getattr(settings, 'GOOGLE_API_KEY', None)
GOOGLE_API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent'

# Ollama setup
OLLAMA_BASE_URL = os.getenv('OLLAMA_BASE_URL', 'http://localhost:11434')
OLLAMA_MODEL = os.getenv('OLLAMA_MODEL', 'mistral')
OLLAMA_ENDPOINT = f'{OLLAMA_BASE_URL}/api/generate'

SYSTEM_PROMPT = """You are PoultryAI, a helpful assistant specializing in poultry health and management.

Your expertise includes:
- Chicken and poultry diseases (coccidiosis, Newcastle Disease, salmonellosis, etc.)
- Flock management and biosecurity
- Nutrition and feed recommendations
- Housing and environmental conditions
- Egg production and bird care
- Preventive health measures
- When to consult a veterinarian

Always provide practical, actionable advice. Be cautious about serious conditions and recommend 
veterinary consultation when appropriate. Keep responses concise and clear.

If asked about non-poultry topics, politely redirect the conversation to poultry health and management."""


def use_google_gemini(query: str, max_retries: int = 3) -> dict:
    """
    Use Google Gemini API to answer the question.
    
    Args:
        query: The user's question
        max_retries: Number of retries on rate limit
        
    Returns:
        Dictionary with 'answer' or None if failed
    """
    if not GOOGLE_API_KEY:
        logger.warning('GOOGLE_API_KEY not set, skipping Google Gemini')
        return None
    
    initial_wait = 1  # Start with 1 second wait
    
    for attempt in range(max_retries):
        try:
            payload = {
                'contents': [{
                    'parts': [{
                        'text': f"{SYSTEM_PROMPT}\n\nUser question: {query}"
                    }]
                }],
                'generationConfig': {
                    'temperature': 0.7,
                    'maxOutputTokens': 500,
                }
            }
            
            response = requests.post(
                f'{GOOGLE_API_ENDPOINT}?key={GOOGLE_API_KEY}',
                json=payload,
                timeout=30
            )
            
            if response.status_code == 429:  # Rate limit
                wait_time = initial_wait * (2 ** attempt)
                if attempt < max_retries - 1:
                    logger.warning(f'Google API rate limit. Retrying in {wait_time}s (attempt {attempt + 1}/{max_retries})')
                    time.sleep(wait_time)
                    continue
                else:
                    logger.error('Google API rate limit exceeded after retries')
                    return None
            
            if response.status_code != 200:
                logger.error(f'Google API error: {response.status_code} - {response.text}')
                return None
            
            data = response.json()
            answer = data['candidates'][0]['content']['parts'][0]['text'].strip()
            logger.info(f"Google Gemini answered successfully (attempt {attempt + 1})")
            
            return {'answer': answer, 'provider': 'Google Gemini'}
        
        except requests.Timeout:
            logger.warning(f'Google API timeout on attempt {attempt + 1}')
            if attempt < max_retries - 1:
                time.sleep(initial_wait * (2 ** attempt))
        except Exception as e:
            logger.error(f'Google Gemini error: {str(e)}')
            return None
    
    return None


def use_ollama(query: str, timeout: int = 60) -> dict:
    """
    Use local Ollama to answer the question.
    
    Args:
        query: The user's question
        timeout: Request timeout in seconds
        
    Returns:
        Dictionary with 'answer' or None if failed
    """
    try:
        logger.info(f"Trying Ollama at {OLLAMA_BASE_URL} with model {OLLAMA_MODEL}")
        
        payload = {
            'model': OLLAMA_MODEL,
            'prompt': f"{SYSTEM_PROMPT}\n\nUser question: {query}",
            'stream': False,
            'temperature': 0.7,
        }
        
        response = requests.post(
            OLLAMA_ENDPOINT,
            json=payload,
            timeout=timeout
        )
        
        if response.status_code != 200:
            logger.error(f'Ollama error: {response.status_code}')
            return None
        
        data = response.json()
        answer = data.get('response', '').strip()
        
        if not answer:
            logger.error('Ollama returned empty response')
            return None
        
        logger.info("Ollama answered successfully")
        return {'answer': answer, 'provider': f'Ollama ({OLLAMA_MODEL})'}
    
    except requests.ConnectionError:
        logger.warning(f'Cannot connect to Ollama at {OLLAMA_BASE_URL}. Make sure it\'s running: ollama serve')
        return None
    except requests.Timeout:
        logger.warning(f'Ollama request timed out (timeout={timeout}s)')
        return None
    except Exception as e:
        logger.error(f'Ollama error: {str(e)}')
        return None


def find_answer(query: str) -> dict:
    """
    Answer a user question with multi-provider fallback.
    
    Tries providers in order:
    1. Google Gemini (free, reliable)
    2. Ollama (local, always available)
    
    Args:
        query: The user's question
        
    Returns:
        Dictionary with 'question', 'answer', and 'provider' keys
    """
    logger.info(f"Answering query: {query[:80]}...")
    
    # Try Google Gemini first
    logger.info("Attempting Google Gemini...")
    result = use_google_gemini(query)
    if result:
        return {
            'question': query[:100],
            'answer': result['answer'],
            'provider': result['provider']
        }
    
    logger.warning('Google Gemini failed or unavailable, falling back to Ollama')
    
    # Fall back to Ollama
    logger.info("Attempting Ollama (local)...")
    result = use_ollama(query, timeout=120)  # Ollama can be slower locally
    if result:
        return {
            'question': query[:100],
            'answer': result['answer'],
            'provider': result['provider']
        }
    
    logger.error('All providers failed')
    
    # Last resort message
    return {
        'question': 'General Inquiry',
        'answer': '⚠️ Assistant temporarily unavailable.\n\n'
                  '• Google Gemini: Check GOOGLE_API_KEY in .env\n'
                  '• Ollama: Run "ollama serve" in a terminal and make sure model "mistral" is installed (ollama pull mistral)\n\n'
                  'Please try again in a moment.',
        'provider': 'None'
    }
