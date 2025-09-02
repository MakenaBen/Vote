from django.shortcuts import render
from rest_framework import generics, permissions, status
from .models import Election, Vote, Candidate, Voter
from .serializers import ElectionSerializer, VoteSerializer
from django.utils.timezone import now
from rest_framework.response import Response

class ElectionListView(generics.ListAPIView):
    queryset = Election.objects.all()
    serializer_class = ElectionSerializer
    #permission_classes = [permissions.IsAuthenticated]

class CastVoteView(generics.CreateAPIView):
    serializer_class = VoteSerializer
    #permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        election_id = self.kwargs['election_id']
        user = request.user

        if not Voter.objects.filter(user=user, election_id=election_id, is_approved=True).exists():
            return Response({'error': 'Not approved to vote'}, status=403)
        
        election = Election.objects.get(pk=election_id)
        if not election.is_active:
            return Response({'error': 'Election not active'}, status=400)
        
        if Vote.objects.filter(election=election, voter=user).exists():
            return Response({'error': 'Already voted'}, status=400)
        
        candidate_id = request.data.get('candidate')
        candidate = Candidate.objects.get(pk=candidate_id, election=election_id, is_approved=True)

        Vote.objects.create(election=election, candidate=candidate, voter=user)

        return Response({'message': 'Vote cast successfully'})
