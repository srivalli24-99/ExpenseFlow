from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum
from income.models import Income
from expenses.models import Expense
from budgets.models import Budget


class DashboardSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
        month = request.query_params.get('month')
        year = request.query_params.get('year')

        if not month or not year:
            return Response({
                'error': 'Month and Year are required'
            }, status=400)

        try:
            month = int(month)
            year = int(year)
        except ValueError:
            return Response({'error': 'Month and Year must be numbers'}, status=400)

        if month < 1 or month > 12:
            return Response({'error': 'Month must be between 1 and 12'}, status=400) 

        if year < 2000:
            return Response({'error': 'Year must be 2000 or later'},status=400)   

        total_income = Income.objects.filter(
            user = request.user,
            date__month = month,
            date__year = year
        ).aggregate(total = Sum('amount'))['total'] or 0

        total_expenses = Expense.objects.filter(
            user = request.user,
            date__month = month,
            date__year = year
        ).aggregate(total = Sum('amount'))['total'] or 0

        unexpected_expenses = Expense.objects.filter(
            user = request.user,
            expense_type = 'unexpected',
            date__month = month,
            date__year = year
        ).aggregate(total = Sum('amount'))['total'] or 0

        remaining_amount = total_income - total_expenses

        return Response({
            'total_income' : str(total_income),
            'total_expenses' : str(total_expenses),
            'unexpected_expenses' : str(unexpected_expenses),
            'remaining_amount' : str(remaining_amount)
        })




class MonthlyIncomeExpenseView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self,request):
        year = request.query_params.get('year')

        if not year:
            return Response({'error': 'Year is required'}, status=400)

        try:
            year = int(year)
        except ValueError:
            return Response({'error' : 'Year must be a number'}, status=400)

        if year < 2000:
            return Response({'error': 'Year must be 2000 or later'}, status=400)        


        monthly_income = Income.objects.filter(
            user = request.user,
            date__year = year).values('date__month').annotate(total=Sum('amount'))

        monthly_expenses = Expense.objects.filter(
            user = request.user,
            date__year = year).values('date__month').annotate(total=Sum('amount'))


        income_data = {
            item['date__month']: item['total']
            for item in monthly_income
        }

        expense_data = {
            item['date__month']: item['total']
            for item in monthly_expenses
        }


        monthly_comparison = []

        for month in range(1,13):
            monthly_comparison.append({
                'month': month,
                'income': str(income_data.get(month,0)),
                'expenses': str(expense_data.get(month, 0))
            })

        return Response({
            'year': year,
            'monthly_comparison' : monthly_comparison
        })      




class CategoryExpenseAnalysisView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        month = request.query_params.get('month')
        year = request.query_params.get('year')

        if not month or not year:
            return Response({'error': 'Month and Year are required'}, status=400)

        try:
            month = int(month)
            year = int(year)
        except ValueError:
            return Response({'error': 'Month and Year must be numbers'}, status=400)

        if month < 1 or month > 12:
            return Response({'error': 'Month must be between 1 and 12'}, status=400)

        if year < 2000:
            return Response({'error': 'Year must be 2000 or later'}, status=400) 


        category_expenses = Expense.objects.filter(
            user = request.user,
            date__month = month,
            date__year = year).values('category__name').annotate(
                total = Sum('amount')).order_by('category__name')

        data = []

        for item in category_expenses:
            data.append({
                'category': item['category__name'],
                'total_expenses': str(item['total'])
            })          

        return Response({
            'month': month,
            'year': year,
            'category_expenses': data
        })



class BudgetOverviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        month = request.query_params.get('month')   
        year = request.query_params.get('year')

        if not month or not year:
            return Response({'status': 'Month and Year are required'}, status=400)

        try:
            month = int(month)
            year = int(year)
        except ValueError:
            return Response({'error': 'Month and Year must be numbers'}, status=400)

        if month < 1 or month > 12:
            return Response({'error': 'Month must be between 1 and 12'}, status=400)

        if year < 2000:
            return Response({'error': 'Year must be 2000 or later'})  


        budget = Budget.objects.filter(
            user = request.user,
            category__isnull = True,
            month = month,
            year = year
        ).first()


        if not budget:
            return Response({'error': 'Overall budget not found for this month'},status=400)

        total_spent = Expense.objects.filter(
            user = request.user,
            date__month = month,
            date__year = year
        ).aggregate(total=Sum('amount'))['total'] or 0

        remaining_budget = budget.amount - total_spent

        usage_percentage = (
            (total_spent / budget.amount) * 100
            if budget.amount > 0 else 0
        )

        return Response({
            'budget_amount': str(budget.amount),
            'total_spent': str(total_spent),
            'remaining_budget': str(remaining_budget),
            'usage_percentage': round(float(usage_percentage),2),
            'is_exceeded': total_spent > budget.amount
        })