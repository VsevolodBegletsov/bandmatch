from bandmatch.api.v1.models.feed_models import FeedResult


def filter_profiles_for_feed(profiles):
    """Filter profiles based on user preferences"""
    return [p for p in profiles if p]


def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two points in kilometers"""
    import math
    R = 6371  # Radius of Earth in km
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = math.sin(delta_lat / 2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    return R * c
