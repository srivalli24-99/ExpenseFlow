import React, {useState} from 'react';
import './Reports.css';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Reports = () => {

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportType, setReportType] = useState('all');
    const [incomeData, setIncomeData] = useState([]);
    const [expensesData, setExpensesData] = useState([]);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpenses, setTotalExpenses] = useState(0);
    const [balance, setBalance] = useState(0);
    const [showReport, setShowReport] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    

    const handleGenerateReport = async() => {

        if(!startDate || !endDate){
            alert('Please select both Start Date and End Date');
            return;
        }
        if(endDate < startDate){
            alert('End Date cannot be earlier than Start Date');
            return;
        }

        setLoading(true);
        try{
            setError('');
            const token = sessionStorage.getItem('access');
        const incomeResponse = await fetch(
            `http://127.0.0.1:8000/api/income/?start_date=${startDate}&end_date=${endDate}`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        if(!incomeResponse.ok){
           const errorDetails = await incomeResponse.text();

           console.log('Income API Status:', incomeResponse.status);
           console.log('Income API Error:', errorDetails);

           throw new Error(`Income API failed: ${incomeResponse.status} - ${errorDetails}`);
        }
        const incomeResult = await incomeResponse.json();
        console.log('Income Records:', incomeResult);


        const expensesResponse  = await fetch(
            `http://127.0.0.1:8000/api/expenses/?start_date=${startDate}&end_date=${endDate}`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        if(!expensesResponse.ok){
            throw new Error('Failed to fetch expense records');
        }
        const expensesResult = await expensesResponse.json();
        console.log('Expense Records:', expensesResult);


        let selectedIncome  = [];
        let selectedExpenses = [];
        if(reportType === 'all'){
            selectedIncome = incomeResult;
            selectedExpenses = expensesResult;
        }
        else if(reportType === 'income'){
            selectedIncome = incomeResult;
        }
        else if(reportType === 'expenses'){
            selectedExpenses = expensesResult;
        }
        setIncomeData(selectedIncome);
        setExpensesData(selectedExpenses);

        const incomeTotal = selectedIncome.reduce(
            (total, income) => total + Number(income.amount), 0
        );
         const expensesTotal = selectedExpenses.reduce(
            (total, expense) => total + Number(expense.amount), 0
        );
        const remainingBalance = incomeTotal - expensesTotal;
        setTotalIncome(incomeTotal);
        setTotalExpenses(expensesTotal);
        setBalance(remainingBalance);
        setShowReport(true);
        

        console.log('Total Income:', incomeTotal);
        console.log('Total Expenses:', expensesTotal);
        console.log('Balance:', remainingBalance);

        console.log('Selected Income:', selectedIncome);
        console.log('Selected Expenses:', selectedExpenses);

        console.log('Start Date:', startDate);
        console.log('End Date:', endDate);
        console.log('Report Type:', reportType);

    } catch(error){
        console.error('Error generating report:', error);
        setError('Unable to generate report. Please try again');
    }finally{
        setLoading(false);
    }
}


    const handleClearFilters = () => {
        setStartDate('');
        setEndDate('');
        setReportType('all');

        setIncomeData([]);
        setExpensesData([]);

        setTotalIncome(0);
        setTotalExpenses(0);
        setBalance(0);

        setShowReport(false);
        setError('');
    }


    const handleDownloadPDF = () => {
        //create a new pdf document
        const doc = new jsPDF();

        //report title
        doc.setFontSize(18);
        doc.text('Expenseflow - Financial Report', 14, 20);

        //report details
        doc.setFontSize(11);
        doc.text(`Start Date: ${startDate}`, 14, 32);
        doc.text(`End Date: ${endDate}`, 14, 40);
        doc.text(`Report Type: ${reportType}`, 14 , 48)

        //financial summary
        doc.setFontSize(14);
        doc.text('Financial Summary', 14, 62);

        autoTable(doc, {
            startY: 68,
            head: [['Total Income', 'Total Expenses', 'Remaining Balance']],
            body: [[
                `Rs. ${totalIncome.toFixed(2)}`,
                `Rs. ${totalExpenses.toFixed(2)}`,
                `Rs. ${balance.toFixed(2)}`
            ]]
        });
        let currentY = doc.lastAutoTable.finalY + 12;

        //income details
        if(incomeData.length > 0){
            doc.setFontSize(14);
            doc.text('Income Details', 14, currentY);

            autoTable(doc, {
                startY: currentY + 5,
                head: [['Title', 'Income Type', 'Amount', 'Date']],
                body: incomeData.map((income) => [
                    income.title,
                    income.income_type,
                    `Rs. ${Number(income.amount).toFixed(2)}`,
                    income.date
                ])
            });
            currentY = doc.lastAutoTable.finalY + 12;
        }

        //expense details
        if(expensesData.length > 0){
            doc.setFontSize(14),
            doc.text('Expense Details', 14, currentY);

            autoTable(doc, {
                startY: currentY + 5,
                head: [['Title', 'Category', 'Amount', 'Date', 'Expense Type']],
                body: expensesData.map((expense) => [
                    expense.title,
                    expense.category_name,
                    `Rs. ${Number(expense.amount).toFixed(2)}`,
                    expense.date,
                    expense.expense_type
                ])
            });
        }


        doc.save(`ExpenseFlow_Report_${startDate}_to_${endDate}.pdf`);
    };


    const handleDownloadCSV = () => {
        const escapeCSV = (value) => {
            return ` "${String(value ?? '').replace(/"/g, '""')}"`;
        }
        let csvContent = 'Title,Transaction Type, Category / Income Type,Amount,Date,Expense Type\n';

        incomeData.forEach((income) => {
            csvContent += `${escapeCSV(income.title)},Income,${escapeCSV(income.income_type)},${income.amount},${income.date},\n`; 
        });
        expensesData.forEach((expense) => {
            csvContent += `${escapeCSV(expense.title)},Expense,${escapeCSV(expense.category_name)},${expense.amount},${expense.date},${escapeCSV(expense.expense_type)}\n`; 
        });

        const blob = new Blob([csvContent],{
            type: 'text/csv;charset-utf=8;'
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `ExpenseFlow_Report_${startDate}_to_${endDate}.csv`;
        link.click();

        URL.revokeObjectURL(url);

    }
  return (
    <div className='reports-container'>
      
      <div className="reports-header">
        <h1>Reports</h1>
        <p>Generate and download your Financial reports</p>
      </div>

      {loading && (
        <p className="loading-message">Generate Report...</p>
      )}

      <div className="reports-filter-section">
        <h2>Generate Report</h2>

        <div className="report-date-filters">
            <div>
                <label>Start Date</label>
                <input type='date' value={startDate} onChange={(e) => setStartDate(e.target.value)}/>
            </div>
            <div>
                <label>End Date</label>
                <input type='date' value={endDate} onChange={(e) => setEndDate(e.target.value)}/>
            </div>
        </div>

        <div className="report-type-filter">
            <label>Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="all">All Transactions</option>
                <option value="income">Income Only</option>
                <option value="expenses">Expenses Only</option>
            </select>
        </div>

        <div className="generate-report-button">
            <button type='button' onClick={handleGenerateReport}>Generate Report</button>
        </div>
        <div className="clear-filters-button">
            <button type='button' onClick={handleClearFilters}>Clear Filters</button>
        </div>

      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}
      
      {showReport && (
        <>
        <div className="download-report-section">
            <button onClick={handleDownloadPDF}>Download PDF</button>
            <button onClick={handleDownloadCSV}>Download CSV</button>
        </div>

        <div className="report-summary-section">
            <div className='report-summary-card'>
                <h3>Total Income</h3>
                <p>₹{totalIncome.toFixed(2)}</p>
            </div>
            <div className='report-summary-card'>
                <h3>Total Expenses</h3>
                <p>₹{totalExpenses.toFixed(2)}</p>
            </div>
            <div className='report-summary-card'>
                <h3>Remaining Balance</h3>
                <p>₹{balance.toFixed(2)}</p>
            </div>
            <div className="report-summary-card">
                <h3>Total Transactions</h3>
                <p>{incomeData.length + expensesData.length}</p>
            </div>
            <div className='report-summary-card'>
                <h3>Income Count</h3>
                <p>{incomeData.length}</p>
            </div>
            <div className='report-summary-card'>
                <h3>Expense Count</h3>
                <p>{expensesData.length}</p>
            </div>
            <div className="report-summary-card">
                <h3>Expense Percentage</h3>
                <p>
                    {totalIncome > 0 ? `${((totalExpenses / totalIncome) * 100).toFixed(2)}%` : 'N/A'}
                </p>
            </div>
            <div className="report-summary-card">
                <h3>Savings Percentage</h3>
                <p>
                    {totalIncome > 0 ? `${((balance / totalIncome) * 100).toFixed(2)}%` : 'N/A'}
                </p>
            </div>
        </div>

        {incomeData.length === 0 && expensesData.length === 0 && (
            <p className="empty-message">No transactions found for the selected date range.</p>
        )}

        {incomeData.length > 0  && (
        <div className="income-details-section">
            <h2>Income Details</h2>

            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Income Type</th>
                        <th>Amount</th>
                        <th>Date</th>
                    </tr>
                </thead>

                <tbody>
                    {incomeData.map((income) => (
                        <tr key={income.id}>
                            <td>{income.title}</td>
                            <td>{income.income_type}</td>
                            <td>₹{Number(income.amount).toFixed(2)}</td>
                            <td>{income.date}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        )}

        {expensesData.length > 0 && (
        <div className="expenses-details-section">
            <h2>Expenses Details</h2>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Expense Type</th>
                    </tr>
                </thead>

                <tbody>
                    {expensesData.map((expense) => (
                        <tr key={expense.id}>
                            <td>{expense.title}</td>
                            <td>{expense.category_name}</td>
                            <td>{expense.amount}</td>
                            <td>{expense.date}</td>
                            <td>{expense.expense_type}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        )}
       </>             
      )}
    </div>
  );
}

export default Reports;
