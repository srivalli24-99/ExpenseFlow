import React, {useState, useEffect} from 'react';
import './Dashboard.css';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer} from 'recharts';

const Dashboard = () => {

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    const [summary, setSummary] = useState({
        total_income: 0,
        total_expenses: 0,
        unexpected_expenses: 0,
        remaining_amount: 0
    });
    const [monthlyData, setMonthlyData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [budgetOverview, setBudgetOverview] = useState({
        budget_amount: 0,
        total_spent: 0,
        remaining_budget: 0,
        usage_percentage: 0,
        is_exceeded: false
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [recentTransactions, setRecentTransactions] = useState([]);

    useEffect(() => {
        const fetchSummary = async() => {

            try{
                const response = await fetch(
                    `http://127.0.0.1:8000/api/analytics/summary/?month=${currentMonth}&year=${currentYear}`,
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('access')}`
                        }
                    }
                );
                const data = await response.json();

                if(response.ok){
                    setSummary(data);
                }else{
                    throw new Error('Failed to fetch summary');
                }
            } catch(error){
                console.error('API error:', error);
                setError('Failed to load dashboard data. Please try again');
            }
        };
       

        const fetchMonthlyData = async() => {
            try{
                const response = await fetch(
                    `http://127.0.0.1:8000/api/analytics/monthly-comparison/?year=${currentYear}`,
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('access')}`
                        }
                    }
                );
                const data = await response.json();

                if(response.ok){
                    setMonthlyData(data.monthly_comparison);
                } else{
                    throw new Error('Failed to fetch monthly data');
                }
            } catch(error){
                console.error('Monthly API Error:', error);
                setError('Failed to load dashboard data. Please try again');
            }
        };

        const fetchCategoryData = async() => {
            try{
                const response = await fetch(
                    `http://127.0.0.1:8000/api/analytics/category-expenses/?month=${currentMonth}&year=${currentYear}`,
                    {
                        method: 'GET',
                        headers: {
                           'Authorization': `Bearer ${sessionStorage.getItem('access')}` 
                        }
                    }
                );
                const data = await response.json();

                if(response.ok){
                    setCategoryData(data.category_expenses);
                } else{
                    throw new Error('Failed to fetch category expenses');
                }
            } catch(error){
                console.error('Category API error:', error);
                setError('Failed to load dashboard data. Please try again');
            }
        };
       


         const fetchBudgetOverview = async() => {
            try{
                const response = await fetch(
                    `http://127.0.0.1:8000/api/analytics/budget-overview/?month=${currentMonth}&year=${currentYear}`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${sessionStorage.getItem('access')}`
                        }
                    }
                );
                const data = await response.json();

                if(response.ok){
                    setBudgetOverview(data);
                }else{
                    throw new Error('Failed to fetch budget overview');
                }
            } catch(error){
                console.error('Budget overview API error:', error);
                setError('Failed to load dashboard data. Please try again');
            }
        };
       

        const fetchRecentTransactions = async() => {
            try{
                const token = sessionStorage.getItem('access');

                const [incomeResponse, expenseResponse] = await Promise.all([
                    fetch('http://127.0.0.1:8000/api/income/', {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),

                    fetch('http://127.0.0.1:8000/api/expenses/', {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }),
                ]);

                if(!incomeResponse.ok || !expenseResponse.ok){
                    throw new Error('Failed to fetch recent transactions');
                }

                const incomeData = await incomeResponse.json();
                const expenseData = await expenseResponse.json();

                const incomes = (Array.isArray(incomeData) ? incomeData : incomeData.results || [])
                    .map(item => ({
                        ...item,
                        transaction_type: 'Income'
                    }));

                const expenses = (Array.isArray(expenseData) ? expenseData : expenseData.results || [])
                    .map(item => ({
                        ...item,
                        transaction_type: 'Expense'
                    }));
                
                const transactions = [...incomes, ...expenses];
                transactions.sort((a,b) => new Date(b.date) - new Date(a.date));
                setRecentTransactions(transactions.slice(0, 5));    
            } catch(error){
                console.error(error);
                setError('Failed to load dashboard data. Please try again');
            }
        };


        Promise.all([
            fetchSummary(),
            fetchMonthlyData(),
            fetchCategoryData(),
            fetchBudgetOverview(),
            fetchRecentTransactions()
        ]).finally(() => {
            setLoading(false);
        });
      
}, []);


    const chartData = monthlyData.map((item) => ({
        ...item,
        month: new Date(currentYear, item.month - 1).toLocaleString('en-US', {
            month: 'short'
        }),
        income: Number(item.income),
        expenses: Number(item.expenses)
    }));


    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString('en-IN');
    };

    const categoryChartData = categoryData.map((item) => ({
        category: item.category,
        total_expenses: Number(item.total_expenses)
    }));


   
  return (
    <div className='dashboard-container'>
      

      <main className='main-content'>
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your financial overview</p>

        <p className='dashboard-date'>
            {currentDate.toLocaleString('en-IN', {
                month: 'long',
                year: 'numeric'
            })}
        </p>

        <div className="quick-actions">
            <button onClick={() => window.location.href = '/income'}>+ Add Income</button>
            <button onClick={() => window.location.href = '/expenses'}>+ Add Expense</button>
        </div>    


        {loading ? (
            <p>Loading dashboard...</p>    
        ) : error ? (
            <p className='error-message'>{error}</p>
        ) : (
            <>
        <div className="summary-cards">
            <div className="summary-card">
                <h3>Total Income</h3>
                <h2>₹{formatCurrency(summary.total_income)}</h2>
            </div>

            <div className="summary-card">
                <h3>Total Expenses</h3>
                <h2>₹{formatCurrency(summary.total_expenses)}</h2>
            </div>

             <div className="summary-card">
                <h3>Remaining Amount</h3>
                <h2>₹{formatCurrency(summary.remaining_amount)}</h2>
            </div>

            <div className="summary-card">
                <h3>Unexpected Expenses</h3>
                <h2>₹{formatCurrency(summary.unexpected_expenses)}</h2>
            </div>
        </div>

        <div className="chart-container">
            <h2>Monthly Income vs Expenses</h2>
            {chartData.length === 0 ? (
                <p className='no-data-message'>No monthly data available.</p>
            ) : (
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#2563eb" />
                    <Bar dataKey="expenses" name="Expenses" fill="#f97316" />
                </BarChart>
            </ResponsiveContainer>
            )}
        </div>


       
        <div className="chart-container">
            <h2>Category-Wise Expenses</h2>

            {categoryChartData.length === 0 ? (
            <p className='no-data-message'>No category expenses available.</p> 
        ) : (   

            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="total_expenses" name="Total Expenses" fill="#16a34a" />
                </BarChart>
            </ResponsiveContainer>
            )}
        </div>

        <div className='budget-overview-container'>
            <h2>Budget Overview</h2>

            <div className="budget-cards">
                <div className="budget-card">
                    <h3>Total Budget</h3>
                    <h2>₹{formatCurrency(budgetOverview.budget_amount)}</h2>
                </div>

                <div className="budget-card">
                    <h3>Total Spent</h3>
                    <h2>₹{formatCurrency(budgetOverview.total_spent)}</h2>
                </div>

                <div className="budget-card">
                    <h3>Remaining Budget</h3>
                    <h2>₹{formatCurrency(budgetOverview.remaining_budget)}</h2>
                </div>

                <div className="budget-card">
                    <h3>Budget Usage</h3>
                    <h2>{budgetOverview.usage_percentage}%</h2>

                    <div className="budget-progress-bar">
                        <div 
                        className='budget-progress-fill'
                            style={{
                                width: `${Math.min(Number(budgetOverview.usage_percentage) || 0, 100)}%`
                            }}>
                        </div>
                    </div>
                </div>
            </div>

            <p>
                {budgetOverview.is_exceeded ? 'Your budget has been exceeded!' : 'You are within your monthly budget.'}
            </p>
        </div>


        <div className="recent-transactions-container">
            <h2>Recent Transactions</h2>

            {recentTransactions.length === 0 ? (
                <p className="no-data-message">
                    No recent transactions available
                </p>    
            ) : (
                <div className="recent-transactions-list">
                    {recentTransactions.map((item) => (
                        <div className="recent-transaction-item" key={`${item.transaction_type}-${item.id}`}>
                            <div>
                                <h3>{item.title}</h3>
                                <p>{item.transaction_type} | {item.date}</p>
                            </div>
                            <h3 className={item.transaction_type === 'Income' ? 'income-amount': 'expense-amount'}>
                                {item.transaction_type === 'Income' ? '+' : '-'} 
                                ₹{formatCurrency(item.amount)}   
                            </h3>    
                        </div>
                    ))}
                </div>
            )}
        </div>                    

        </>
        )}


        
      </main>
    </div>
  );
}

export default Dashboard;
