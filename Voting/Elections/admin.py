from django.contrib import admin
from .models import Vote, Voter, Candidate, Election

class CandidateInline(admin.TabularInline):
    model = Candidate
    extra = 1
class VoterInline(admin.TabularInline):
    model = Voter
    extra = 1

@admin.register(Election)
class ELectionAdmin(admin.ModelAdmin):
    list_display = ['Name', 'start_time', 'end_time', 'admin']
    inlines = [CandidateInline, VoterInline]
    
#admin.site.register(Election)
admin.site.register(Candidate)
admin.site.register(Voter)
admin.site.register(Vote)
