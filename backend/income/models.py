from django.db import models
from django.conf import settings

class Income(models.Model):
    INCOME_TYPES = [
        ('salary', 'Salary'),
        ('freelance', 'Freelance'),
        ('business', 'Business'),
        ('investment', 'Investment'),
        ('other', 'Other'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='incomes')


    title = models.CharField(max_length=100)
    income_type = models.CharField(max_length=20, choices=INCOME_TYPES)



    amount = models.DecimalField(max_digits=12, decimal_places=2)

    date = models.DateField()
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.amount}"