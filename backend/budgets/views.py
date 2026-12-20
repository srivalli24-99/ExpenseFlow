from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Budget
from .serializers import BudgetSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from expenses.models import Expense

class BudgetListCreateView(generics.ListCreateAPIView):
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Budget.objects.filter(user = self.request.user)

    def perform_create(self, serializer):
        serializer.save(user = self.request.user)


class BudgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Budget.objects.filter(user = self.request.user)



class BudgetTrackingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
        month = request.query_params.get('month')
        year = request.query_params.get('year')

        budget = Budget.objects.filter(user = request.user, category__isnull = True, month=month, year=year).first()

        if not budget:
            return Response({'message': 'Overall budget not found for this month'}, status=404)
        
        total_spent = Expense.objects.filter(
            user = request.user, 
            date__month=month, 
            date__year=year).aggregate(total=Sum('amount'))['total'] or 0

        remaining_budget = budget.amount - total_spent
        usage_percentage = (
            (total_spent / budget.amount) * 100
            if budget.amount > 0 else 0 
        )

        return Response({
            'budget_amount': str(budget.amount),
            'total_spent': str(total_spent),
            'remaining_amount': str(remaining_budget),
            'usage_percentage': round(float(usage_percentage), 2),
            'is_exceeded' : total_spent > budget.amount
        })


class CategoryBudgetTrackingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
        month = request.query_params.get('month')
        year = request.query_params.get('year')
        category_id = request.query_params.get('category')

        budget = Budget.objects.filter(user = request.user, category_id = category_id, month = month, year = year).first()

        if not budget:
            return Response({'message' : 'Category budget not found'}, status=404)

        total_spent = Expense.objects.filter(
            user = request.user,
            category_id = category_id,
            date__month = month,
            date__year = year
        ).aggregate(total=Sum('amount'))['total'] or 0

        remaining_amount = budget.amount - total_spent

        usage_percentage = (
            (total_spent / budget.amount) * 100
            if budget.amount > 0 else 0
        )

        return Response({
            'category' : budget.category.name,
            'budget_amount' : str(budget.amount),
            'total_spent' : str(total_spent),
            'remaining_amount' : str(remaining_amount),
            'usage_percentage' : round(float(usage_percentage),2),
            'is_exceeded' : total_spent > budget.amount
        })