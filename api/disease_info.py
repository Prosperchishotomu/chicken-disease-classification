"""
Clinical disease information and recommendations database.
Provides disease descriptions and management strategies.
"""

DISEASE_DATABASE = {
    'Healthy': {
        'description': (
            'The specimen shows no visible signs of infectious disease. '
            'Maintain current hygiene protocols and continue regular health monitoring. '
            'Record this baseline for future reference.'
        ),
        'prediction_note': (
            'This chicken appears healthy with no clinical signs of disease. Continue monitoring the flock and preserve this status as a healthy baseline.'
        ),
        'recommendations': [
            'Continue regular feeding schedule',
            'Maintain optimal water temperature',
            'Monitor general behavior patterns',
        ],
        'medical_advice': [
            'Keep vaccinations up to date and maintain clean housing.',
            'Regularly check feed and water quality for contamination.',
            'Review biosecurity procedures to prevent disease entry.',
        ],
        'severity': 'Low',
    },
    'Coccidiosis': {
        'description': (
            'Coccidiosis is a protozoan intestinal infection causing bloody diarrhea and reduced feed efficiency. '
            'Early detection is critical for flock survival. Immediate treatment with approved coccidiostats is required. '
            'Mortality can reach 50% in untreated young birds.'
        ),
        'prediction_note': (
            'The sample is consistent with coccidiosis infection. Targeted treatment and gut support should begin now to reduce losses.'
        ),
        'recommendations': [
            'Administer Amprolium or Toltrazuril immediately',
            'Increase water intake monitoring',
            'Provide high-protein supplemental feed',
            'Isolate affected birds from healthy flock',
        ],
        'medical_advice': [
            'Start antiprotozoal therapy within 24 hours to reduce intestinal damage.',
            'Support hydration with electrolytes and easily digestible feed.',
            'Clean and disinfect brooding and feeding areas to interrupt reinfection.',
        ],
        'severity': 'Medium',
    },
    'Newcastle': {
        'description': (
            'Newcastle Disease (ND) is a highly contagious viral infection affecting respiratory and neurological systems. '
            'Characterized by drooping wings, twisted neck, and sudden death in young birds. '
            'This is a notifiable disease requiring immediate intervention and biosecurity measures.'
        ),
        'prediction_note': (
            'The sample indicates a high-risk Newcastle Disease presentation. Immediate quarantine and veterinary support are required.'
        ),
        'recommendations': [
            'Contact veterinary authorities immediately',
            'Implement strict quarantine (Level 3 biosecurity)',
            'Cull and safely dispose of affected birds',
            'Disinfect entire facility with 1:10 bleach solution',
        ],
        'medical_advice': [
            'Isolate affected birds and prevent further contact with the flock.',
            'Notify animal health authorities to comply with reporting requirements.',
            'Use full PPE and strict disinfection when handling infected birds.',
        ],
        'severity': 'High',
    },
    'Salmonellosis': {
        'description': (
            'Salmonellosis causes septicemia and localized infections in poultry. '
            'S. pullorum and S. gallinarum are vertically transmitted through eggs. '
            'Poses significant public health risk through contaminated poultry products.'
        ),
        'prediction_note': (
            'The sample points to salmonellosis. This disease is serious and requires strict hygiene plus medical control to protect birds and people.'
        ),
        'recommendations': [
            'Administer appropriate broad-spectrum antibiotics',
            'Implement strict food safety protocols',
            'Sanitize water systems with chlorine',
            'Test breeding stock serologically',
        ],
        'medical_advice': [
            'Isolate affected birds and stop movement of birds and eggs from the facility.',
            'Initiate environmental sanitation and rodent control measures.',
            'Consult a veterinarian before administering any antibiotic regimen.',
        ],
        'severity': 'High',
    },
}


def get_disease_info(disease_name):
    """
    Get enriched disease information.
    
    Args:
        disease_name: Name of the disease
        
    Returns:
        Dictionary with description and recommendations, or defaults for unknown diseases
    """
    if disease_name in DISEASE_DATABASE:
        return DISEASE_DATABASE[disease_name].copy()
    
    return {
        'description': f'Disease classification: {disease_name}. Please consult veterinary professional for specific guidance.',
        'recommendations': [
            'Consult with veterinary professional',
            'Implement enhanced monitoring',
            'Prepare isolation facilities',
        ],
        'severity': 'Medium',
    }


def enrich_prediction(prediction_data):
    """
    Enrich prediction data with clinical information.
    
    Args:
        prediction_data: Base prediction dictionary from model
        
    Returns:
        Enhanced prediction dictionary with clinical information
    """
    disease_info = get_disease_info(prediction_data['disease'])
    
    return {
        **prediction_data,
        'description': disease_info['description'],
        'prediction_note': disease_info.get('prediction_note', ''),
        'recommendations': disease_info['recommendations'],
        'medical_advice': disease_info.get('medical_advice', []),
    }
