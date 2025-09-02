from django.urls import path
from .views import ElectionListView, CastVoteView
#

urlpatterns = [
    path('', ElectionListView.as_view(), name='election-list'),
    path('<int:election_id>/vote/', CastVoteView.as_view(), name='cast-vote'),

]