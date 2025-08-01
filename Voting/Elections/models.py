from django.db import models
from users.models import User
from django.utils.timezone import now
#election dets
class Election(models.Model):
    Name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    admin = models.ForeignKey(User, on_delete=models.CASCADE, related_name='managed_elections')#should/might change

    def __str__(self) -> str:
        return self.Name
    
    @property
    def is_active(self):
        return self.start_time <= now() <= self.end_time
    

class Candidate(models.Model):
    election = models.ForeignKey(Election, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    position = models.CharField(max_length=100, default='candidate')
    manifesto = models.TextField(blank=True)
    picUrl =models.URLField(blank=True)

    def __str__(self) -> str:
        return f"{self.user.username} - {self.position}({self.election.Name})"
    
class Voter(models.Model):
    election = models.ForeignKey(Election, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    is_approved = models.BooleanField(default=False)

    def __str__(self) -> str:
        return f"{self.user.wallet_address} - {self.election.Name}"

class Vote(models.Model):
    election = models.ForeignKey(Election, on_delete=models.CASCADE, related_name='votes')
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='votes')
    voter = models.ForeignKey(User, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)


    class Meta:
        db_table = ''
        managed = True
        verbose_name = 'ModelName'
        verbose_name_plural = 'ModelNames'
        unique_together = ('election', 'voter')#1 vote per user

    def __str__(self) -> str:
        return f"{self.voter.username} vote {self.candidate.user.username}"