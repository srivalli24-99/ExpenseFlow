from django.db import models
from django.conf import settings
from categories.models import Category

class Expense(models.Model):

    EXPENSE_TYPES = [
        ('regular', 'Regular'),
        ('unexpected', 'Unexpected'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='expenses'
    )

    title = models.CharField(max_length=100)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT, related_name='expenses'
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateField()
    expense_type = models.CharField(max_length=20, choices=EXPENSE_TYPES)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} - {self.amount}"

