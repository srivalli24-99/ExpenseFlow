import React, { useState, useEffect } from 'react';
import './Analytics.css';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Analytics = () => {

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [summaryData, setSummaryData] = useState(null);
    const [unexpectedData, setUnexpectedData] = useState({regular:0, unexpected:0});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    

    const chartData = [
        {
            name: 'Regular Expenses',
            amount: unexpectedData.regular
        },
        {
            name: 'Unexpected Expenses',
            amount: unexpectedData.unexpected
        }
    ];
   

    const hasAnalyticsData = summaryData && (
        Number(summaryData.total_income) > 0 ||
        Number(summaryData.total_expenses) > 0 ||
        Number(unexpectedData.regular) > 0 ||
        Number(unexpectedData.unexpected) > 0
    );

    console.log('Selected Month:', selectedMonth);
    console.log('Selected Year:', selectedYear);


    const fetchSummary = async() => {
        const token = sessionStorage.getItem('access');

        try{
            setError('');
            const response = await fetch(
                `http://127.0.0.1:8000/api/analytics/summary/?month=${selectedMonth}&year=${selectedYear}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const data = await response.json();
            if(response.ok){
                setSummaryData(data);
            } else{
               setError('Failed to load financial summary. Please try again.');
            }
        } catch(error){
            console.log('API Error:', error);
            setError('Unable to load financial summary. Please try again');
        }
    };



    const fetchUnexpectedExpenses = async() => {
        const token = sessionStorage.getItem('access');

        try{
            const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
            const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
            const endDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${lastDay}`;

            console.log('Start Date:', startDate);
            console.log('End Date:', endDate);

            const response = await fetch(
                `http://127.0.0.1:8000/api/expenses/?start_date=${startDate}&end_date=${endDate}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const data = await response.json();
            console.log('Selected Month:', selectedMonth);
            console.log('Selected Year:', selectedYear);
            console.log('Start Date:', startDate);
            console.log('End Date:', endDate);
            console.log('Expenses API Response:', data);
            console.table(data);

            if(response.ok){
                const regularExpenses = data
                    .filter(item => item.expense_type === 'regular')
                    .reduce((total, item) => total + Number(item.amount), 0);

                const unexpectedExpenses = data
                    .filter(item => item.expense_type === 'unexpected')
                    .reduce((total, item) => total + Number(item.amount), 0);
                    
                setUnexpectedData({
                    regular: regularExpenses,
                    unexpected: unexpectedExpenses
                });
                console.log('Regular Expenses:', regularExpenses);
                console.log('Unexpected Expenses:', unexpectedExpenses);
            } else{
                setError('Failed to load unexpected expenses. Please try again.');
            }
        } catch(error){
            console.log('API Error:', error);
            setError('Unable to load unexpected expenses. Please try again');
        }
    };

   
    useEffect(() => {
        const loadAnalytics = async() => {
            setLoading(true);

            await Promise.all([
                fetchSummary(),
                fetchUnexpectedExpenses()
            ]);
            setLoading(false);
        };
        loadAnalytics();
    }, [selectedMonth, selectedYear]);
  return (
    <div className='analytics-container'>
      <div className="analytics-header">
        <h1>Analytics</h1>
        <p>Analyze your income,expenses and spending patterns</p>
      </div>

      {loading ? (
        <p className="loading-message">Loading Analytics...</p>  
      ) : (
        <>

      <div className="analytics-filter-section">
        <div>
            <label>Month</label>
            <select value={selectedMonth} onChange={(e) => { console.log('Dropdown Selected Value:', e.target.value);
                             setSelectedMonth(Number(e.target.value))}}>
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
            </select>
        </div>

        <div>
            <label>Year</label>
            <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
               {Array.from({ length:6 }, (_, index) => (
                <option key={index} value={currentYear - index}>
                    {currentYear - index}
                </option>
               ))}
            </select>
        </div>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!error && hasAnalyticsData ? (
        <>
      
        <div className="analytics-summary-section">
        <h2>Monthly Financial Summary</h2>
        <div className="analytics-summary-cards">
            <div className="analytics-summary-card">
                <h3>Total Income</h3>
                <p>₹{summaryData ? Number(summaryData.total_income).toFixed(2) : '0.00'}</p>
            </div>

            <div className="analytics-summary-card">
                <h3>Total Expenses</h3>
                <p>₹{summaryData ? Number(summaryData.total_expenses).toFixed(2) : '0.00'}</p>
            </div>

             <div className="analytics-summary-card">
                <h3>Remaining Balance</h3>
                <p>₹{summaryData ? Number(summaryData.remaining_amount).toFixed(2) : '0.00'}</p>
            </div>

            <div className="analytics-summary-card">
                <h3>Unexpected Expenses</h3>
                <p>₹{summaryData ? Number(summaryData.unexpected_expenses).toFixed(2) : '0.00'} </p>
            </div>
        </div>
      </div>



      <div className="unexpected-analysis-section">
        <h2>Unexpected Spending Analysis</h2>

        <div className="unexpected-analysis-cards">
            <div className="unexpected-analysis-card">
                <h3>Regular Expenses</h3>
                <p>₹{Number(unexpectedData.regular || 0).toFixed(2)}</p>
            </div>

            <div className="unexpected-analysis-card">
                <h3>Unexpected Expenses</h3>
                <p>₹{Number(unexpectedData.unexpected || 0).toFixed(2)}</p>
            </div>
        </div>

        <div className="unexpected-chart">
            <h3>Regular vs Unexpected Expenses</h3>

            <ResponsiveContainer width="100%" height={300}>
               <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                    <XAxis dataKey='name' tick={{ fontSize:12 }} interval={0}/>
                    <Legend />
                    <YAxis tickFormatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}/>
                    <Tooltip formatter={(value) => [`${Number(value).toLocaleString('en-IN')}`, 'Amount']}/>
                    <Bar dataKey='amount' fill='#2563eb' name='Expenses' radius={[6,6,0,0]} animationDuration={800}/>
               </BarChart>
            
            </ResponsiveContainer> 
        </div>
      </div>

    </>
    ) : !error ? (
        <p className="empty-message">No analytics data found.</p>
    ) : null}
    </>
    )}           
    </div>
  );
}

export default Analytics;
