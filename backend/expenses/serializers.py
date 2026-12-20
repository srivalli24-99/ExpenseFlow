from rest_framework import serializers
from .models import Expense

class ExpenseSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Expense
        fields = ['id', 'title', 'category','category_name','amount', 'date', 'expense_type', 'description', 'created_at']

        read_only = ['id', 'created_at', 'category_name']