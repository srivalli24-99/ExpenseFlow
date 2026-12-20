from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import Expense
from .serializers import ExpenseSerializer
from django.db.models import Q

class ExpenseListCreateView(generics.ListCreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
      queryset = Expense.objects.filter(user=self.request.user)

      search = self.request.query_params.get('search')
      if search:
        queryset = queryset.filter(
           Q(title__icontains=search) |
           Q(description__icontains=search) |
           Q(category__name__icontains=search)
        )


      category = self.request.query_params.get('category')
      if category:
         queryset = queryset.filter(category_id=category)

      expense_type = self.request.query_params.get('expense_type')
      if expense_type:
         queryset = queryset.filter(expense_type=expense_type)

      start_date = self.request.query_params.get('start_date')   
      end_date = self.request.query_params.get('end_date')
      if start_date:
         queryset = queryset.filter(date__gte=start_date)
      if end_date:
         queryset = queryset.filter(date__lte=end_date)

      min_amount = self.request.query_params.get('min_amount') 
      max_amount = self.request.query_params.get('max_amount')    
        
      if min_amount:
         queryset = queryset.filter(amount__gte=min_amount)
      if max_amount:
         queryset = queryset.filter(amount__lte=max_amount)     
      return queryset

    def perform_create(self, serializer):
      serializer.save(user = self.request.user)



class ExpenseDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)