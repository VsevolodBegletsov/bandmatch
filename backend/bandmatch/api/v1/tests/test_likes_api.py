from django.test import TestCase
from rest_framework.test import APIClient

from bandmatch.api.v1.models.user_models import Artist
from bandmatch.api.v1.models.profile_models import Profile, Instrument, Genre
from bandmatch.api.v1.models.feed_models import Like


class LikesAPITestCase(TestCase):
    def setUp(self):
        self.alice = Artist.objects.create_user(username='alice', password='pass12345')
        self.bob = Artist.objects.create_user(username='bob', password='pass12345')
        self.alice_profile = Profile.objects.create(
            artist_or_group=self.alice,
            profile_type='artist',
            full_name='Alice',
            bio='bio alice',
            city='Moscow',
        )
        self.bob_profile = Profile.objects.create(
            artist_or_group=self.bob,
            profile_type='artist',
            full_name='Bob',
            bio='bio bob',
            city='Kazan',
        )
        self.client = APIClient()

    def test_liking_profile_creates_like_and_returns_data(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(f'/api/v1/profiles/{self.bob_profile.pk}/like/')

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['success'])
        self.assertTrue(response.data['data']['is_new_like'])
        self.assertFalse(response.data['data']['matched'])
        self.assertEqual(Like.objects.filter(user=self.alice, profile=self.bob_profile).count(), 1)

    def test_liking_is_idempotent(self):
        self.client.force_authenticate(user=self.alice)
        first = self.client.post(f'/api/v1/profiles/{self.bob_profile.pk}/like/')
        second = self.client.post(f'/api/v1/profiles/{self.bob_profile.pk}/like/')

        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertFalse(second.data['data']['is_new_like'])
        self.assertEqual(Like.objects.filter(user=self.alice, profile=self.bob_profile).count(), 1)

    def test_liked_profiles_list_contains_liked_profile(self):
        self.client.force_authenticate(user=self.alice)
        self.client.post(f'/api/v1/profiles/{self.bob_profile.pk}/like/')

        response = self.client.get('/api/v1/feed/likes/')

        self.assertEqual(response.status_code, 200)
        profiles = response.data['data']['profiles']
        self.assertEqual(len(profiles), 1)
        self.assertEqual(profiles[0]['id'], str(self.bob_profile.pk))
        self.assertEqual(profiles[0]['full_name'], 'Bob')
        self.assertTrue(profiles[0]['is_liked'])
        self.assertIsNotNone(profiles[0]['liked_at'])

    def test_liked_profiles_excludes_other_users_likes(self):
        self.client.force_authenticate(user=self.alice)
        self.client.post(f'/api/v1/profiles/{self.bob_profile.pk}/like/')
        # bob likes alice's profile; alice's likes list must not include it
        bob_client = APIClient()
        bob_client.force_authenticate(user=self.bob)
        bob_client.post(f'/api/v1/profiles/{self.alice_profile.pk}/like/')

        response = self.client.get('/api/v1/feed/likes/')
        ids = {p['id'] for p in response.data['data']['profiles']}

        self.assertEqual(ids, {str(self.bob_profile.pk)})

    def test_mutual_profiles_requires_both_likes(self):
        Like.objects.create(user=self.bob, profile=self.alice_profile)
        Like.objects.create(user=self.alice, profile=self.bob_profile)

        self.client.force_authenticate(user=self.alice)
        response = self.client.get('/api/v1/feed/mutual/')

        self.assertEqual(response.status_code, 200)
        ids = {p['id'] for p in response.data['data']['profiles']}
        # alice liked bob's profile and bob liked alice's profile -> mutual match
        self.assertEqual(ids, {str(self.bob_profile.pk)})
        self.assertEqual(response.data['data']['total'], 1)

    def test_mutual_profiles_empty_without_reciprocal_like(self):
        Like.objects.create(user=self.alice, profile=self.bob_profile)

        self.client.force_authenticate(user=self.alice)
        response = self.client.get('/api/v1/feed/mutual/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['total'], 0)

    def test_likes_requires_authentication(self):
        response = self.client.get('/api/v1/feed/likes/')
        self.assertIn(response.status_code, (401, 403))

    def test_feed_card_reports_is_liked(self):
        Like.objects.create(user=self.alice, profile=self.bob_profile)
        self.client.force_authenticate(user=self.alice)

        response = self.client.get('/api/v1/feed/')

        self.assertEqual(response.status_code, 200)
        by_id = {p['id']: p for p in response.data['data']['profiles']}
        self.assertTrue(by_id[str(self.bob_profile.pk)]['is_liked'])

    def test_feed_action_like_legacy_endpoint(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            f'/api/v1/feed/{self.bob_profile.pk}/show/',
            {'action': 'like', 'user_id': self.alice.pk},
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.data['data']['is_new_like'])
        self.assertEqual(Like.objects.filter(user=self.alice, profile=self.bob_profile).count(), 1)

    def test_cannot_like_own_profile(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(f'/api/v1/profiles/{self.alice_profile.pk}/like/')

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.data['success'])
        self.assertIn('own profile', response.data['error'])
        self.assertEqual(Like.objects.filter(user=self.alice, profile=self.alice_profile).count(), 0)

    def test_feed_action_cannot_like_own_profile(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            f'/api/v1/feed/{self.alice_profile.pk}/show/',
            {'action': 'like', 'user_id': self.alice.pk},
            format='json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.data['success'])
        self.assertIn('own profile', response.data['error'])
        self.assertEqual(Like.objects.filter(user=self.alice, profile=self.alice_profile).count(), 0)

    def test_incoming_likes_lists_users_who_liked_me(self):
        Like.objects.create(user=self.bob, profile=self.alice_profile)

        self.client.force_authenticate(user=self.alice)
        response = self.client.get('/api/v1/feed/likes/incoming/')

        self.assertEqual(response.status_code, 200)
        profiles = response.data['data']['profiles']
        self.assertEqual(len(profiles), 1)
        self.assertEqual(profiles[0]['id'], str(self.bob_profile.pk))
        self.assertEqual(profiles[0]['full_name'], 'Bob')
        self.assertIsNotNone(profiles[0]['liked_at'])

    def test_incoming_likes_excludes_profiles_i_liked(self):
        # alice likes bob; that is an outgoing like, must not appear as incoming
        Like.objects.create(user=self.alice, profile=self.bob_profile)

        self.client.force_authenticate(user=self.alice)
        response = self.client.get('/api/v1/feed/likes/incoming/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['total'], 0)

    def test_incoming_likes_requires_authentication(self):
        response = self.client.get('/api/v1/feed/likes/incoming/')
        self.assertIn(response.status_code, (401, 403))

    def test_feed_action_invalid_action(self):
        self.client.force_authenticate(user=self.alice)
        response = self.client.post(
            f'/api/v1/feed/{self.bob_profile.pk}/show/',
            {'action': 'bogus', 'user_id': self.alice.pk},
            format='json',
        )
        self.assertEqual(response.status_code, 400)