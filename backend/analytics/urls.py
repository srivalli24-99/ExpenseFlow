from django.urls import path
from .views import DashboardSummaryView, MonthlyIncomeExpenseView, CategoryExpenseAnalysisView, BudgetOverviewView

urlpatterns = [
    path('summary/', DashboardSummaryView.as_view(), name = 'dashboard-summary'),
    path('monthly-comparison/', MonthlyIncomeExpenseView.as_view(), name='monthly-comparison'),
    path('category-expenses/', CategoryExpenseAnalysisView.as_view(), name='category-expenses'),
    path('budget-overview/', BudgetOverviewView.as_view(), name = 'budget-overview'),
]