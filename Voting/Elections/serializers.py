from rest_framework import serializers
from .models import Election, Candidate, Vote, Voter

class CandidateSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Candidate
        fields = ['id', 'name', 'position', 'manifesto']

class ElectionSerializer(serializers.ModelSerializer):
        candidates = CandidateSerializer(many=True, read_only=True)
        
        class Meta:
             model = Election
             fields = ['id', 'Name', 'description', 'start_time', 'end_time', 'candidates']

class VoteSerializer(serializers.ModelSerializer):
      class Meta:
        model = Vote
        fields = ['candidate']