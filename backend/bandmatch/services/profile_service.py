from bandmatch.api.v1.models.profile_models import Profile


def validate_profile_data(data):
    """Validate profile data before saving"""
    errors = {}
    
    required_fields = ['full_name', 'profile_type']
    for field in required_fields:
        if not data.get(field):
            errors[field] = f"Field '{field}' is required"
    
    # Validate full name length
    if data.get('full_name') and len(data['full_name']) > 255:
        errors['full_name'] = "Full name must be less than 255 characters"
    
    # Check location coordinates format
    loc_lat = data.get('location_lat')
    loc_lon = data.get('location_lon')
    
    if loc_lat is not None and loc_lon is not None:
        try:
            lat = float(loc_lat)
            lon = float(lon)
            # Basic validation: latitude -90 to 90, longitude -180 to 180
            if not (-90 <= lat <= 90):
                errors['location_lat'] = "Latitude must be between -90 and 90"
            if not (-180 <= lon <= 180):
                errors['location_lon'] = "Longitude must be between -180 and 180"
        except (ValueError, TypeError):
            errors['location_lat'] = "Invalid latitude format"
            errors['location_lon'] = "Invalid longitude format"
    
    # Validate instrument/genre types if provided as lists
    instruments = data.get('instruments') or []
    genres = data.get('genres') or []
    
    return errors
