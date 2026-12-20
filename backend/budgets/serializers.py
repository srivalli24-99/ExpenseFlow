from rest_framework import serializers
from .models import Budget

class BudgetSerializer(serializers.ModelSerializer):

    class Meta:
        model = Budget

        fields = ['id', 'category', 'amount', 'month', 'year', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_amount(self,value):
        if value <= 0:
            raise serializers.ValidationError("Budget amount must be greater than zero")
        return value

    def validate_month(self,value):
        if value < 1 or value > 12:
            raise serializers.ValidationError("Month must be between 1 and 12")
        return value

    def validate_year(self,value):
        if value < 2000:
            raise serializers.ValidationError("Year must be 2000 or later")
        return value


    def validate(self, attrs):
        request = self.context.get('request')
        user = request.user

        month = attrs.get('month', self.instance.month if self.instance else None)
        year = attrs.get('year', self.instance.year if self.instance else None)
        category = attrs.get('category', self.instance.category if self.instance else None)

        budgets = Budget.objects.filter(user = user, month = month, year = year, category = category)

        if self.instance:
            budgets = budgets.exclude(id = self.instance.id)

        if budgets.exists():
            raise serializers.ValidationError("A budget already exists for this category and month")
        return attrs    