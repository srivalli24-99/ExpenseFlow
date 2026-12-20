from django.urls import path
from .views import BudgetListCreateView, BudgetDetailView, BudgetTrackingView, CategoryBudgetTrackingView

urlpatterns = [
    path('', BudgetListCreateView.as_view(), name='budget-list-create'),
    path('<int:pk>/', BudgetDetailView.as_view(), name='budget-detail'),
    path('tracking/', BudgetTrackingView.as_view(), name='budget-tracking'),
    path('category-tracking/', CategoryBudgetTrackingView.as_view(), name='category-budget-tracking'),
]