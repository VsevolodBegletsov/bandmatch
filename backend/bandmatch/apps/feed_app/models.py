from django.db import models
import uuid

class Musician(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    age = models.IntegerField()
    genres = models.JSONField()
    instruments = models.JSONField()
    favorite_bands = models.JSONField()
    hobbies = models.JSONField()
    has_repbase = models.BooleanField(default=False)
    demo_videos = models.JSONField()
    is_mutual_match = models.BooleanField(default=False)

    def __str__(self):
        return self.name

class Swipe(models.Model):
    target_musician = models.ForeignKey(Musician, on_delete=models.CASCADE, related_name='swipes')
    user_id = models.UUIDField(default=uuid.uuid4)
    action = models.CharField(max_length=50)  # e.g., 'like', 'pass'
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.target_musician.name} - {self.action}"
