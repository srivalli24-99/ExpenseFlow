import React, {useState, useEffect} from 'react';
import './Expenses.css';

const Expenses = () => {

  const [showForm, setShowForm] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [expenseData, setExpenseData] = useState({
    title: '',
    category: '',
    amount: '',
    date: '',
    expense_type: '',
    description: ''
  });
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedExpenseType, setSelectedExpenseType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [successMessage, setSuccessMessage] = useState('');


  const handleChange = (e) => {
    setExpenseData({
      ...expenseData,
      [e.target.name]: e.target.value
    });
  };


  const handleSubmit = async(e) => {
    e.preventDefault();

    try{
      setError('');
      setSuccessMessage('');
      const token = sessionStorage.getItem('access');
    
      const response = await fetch(
        `http://127.0.0.1:8000/api/expenses/${editId ? `${editId}/` :  ''}`,
        {
          method:  editId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(expenseData)
        }
      );

     
      if(!response.ok){
        throw new Error('Failed to add expense');
      }
      const data = await response.json();
     

      if(editId){
        setExpenses(
          expenses.map((expense) => expense.id === editId ? data : expense)
        );
      } else{
        setExpenses([...expenses, data]);
      }

   

      setExpenseData({
        title: '',
        category: '',
        amount: '',
        date: '',
        expense_type: '',
        description: ''
      });
      setShowForm(false);
      setEditId(null);
      setSuccessMessage(editId ? 'Expense updated successfully' : 'Expense added successfully');
    }
    catch(error){
      console.error('Error adding expense:', error);
      setError(editId ? 'Failed to update expense. Please try again.' : 'Failed to add expense. Please try again.');
    }
  };


 const handleDelete = async(id) => {
  
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this expense?'
  );

  if(!confirmDelete){
    return;
  }

  try{
    const token = sessionStorage.getItem('access');

    const response = await fetch(
      `http://127.0.0.1:8000/api/expenses/${id}/`,
      {
        method:'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    if(!response.ok){
      throw new Error('Failed to delete expense');
    }
    setExpenses(expenses.filter((expense) => expense.id !== id));
    setSuccessMessage('Expense deleted successfully');
    console.log('Expense deleted successfully');
  }
  catch(error){
    console.log('Error deleting expense:', error);
    setError('Failed to delete expense. Please try again.');
  }
 };


 const handleEdit = (expense) => {
  setEditId(expense.id);

  setExpenseData({
    title: expense.title,
    category: expense.category,
    amount: expense.amount,
    date: expense.date,
    expense_type: expense.expense_type,
    description: expense.description
  });
  setShowForm(true);
};


  useEffect(() => {
    const fetchExpenses = async() => {
      setLoading(true);
      setError('');
      try{
        const token = sessionStorage.getItem('access');

        const response  = await fetch(
          'http://127.0.0.1:8000/api/expenses/',
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

      
        if(!response.ok){
          throw new Error('Failed to fetch expenses');
        }
        const data = await response.json();
        setExpenses(data);
      }
      catch(error){
        console.error('Error fetching expenses:', error);
        setError('Failed to load expenses. Please try again.');
      } finally{
        setLoading(false);
      }
    };
    fetchExpenses();
  }, []);
 

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    selectedCategory,
    selectedExpenseType,
    startDate,
    endDate,
    sortBy
  ]);


  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedExpenseType('');
    setStartDate('');
    setEndDate('');
  };

  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch = expense.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === '' || expense.category.toString() === selectedCategory;
    const matchesExpenseType = selectedExpenseType === '' || expense.expense_type === selectedExpenseType;
    const matchesStartDate = startDate === '' || expense.date >= startDate;
    const matchesEndDate = endDate === '' || expense.date <= endDate;

    return matchesSearch && matchesCategory && matchesExpenseType && matchesStartDate && matchesEndDate;
  });


  const sortedExpenses = [...filteredExpenses].sort((a,b) => {
    if(sortBy === 'date_desc'){
      return new Date(b.date) - new Date(a.date);
    }
    if(sortBy === 'amount_asc'){
      return Number(a.amount) - Number(b.amount);
    }
    if(sortBy === 'amount_desc'){
      return Number(b.amount) - Number(a.amount);
    }
    return 0;
  });


  const totalPages = Math.ceil(sortedExpenses.length / itemsPerPage);

  useEffect(() => {
    if(totalPages > 0 && currentPage > totalPages){
      setCurrentPage(totalPages);
    } else if(totalPages === 0 && currentPage !==1){
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);
  const indexOfLastExpense = currentPage * itemsPerPage
  const indexOfFirstExpense = indexOfLastExpense - itemsPerPage;
  const currentExpenses = sortedExpenses.slice(indexOfFirstExpense, indexOfLastExpense);

  const totalExpenses = expenses.reduce((total, expense) => total + Number(expense.amount || 0), 0);
  const expenseCount = expenses.length;

  return (
    <div className='expenses-container'>
      <h1>Expense Management</h1>
      <p>Manage and Track Your Expenses</p>

      <div className="expense-summary-cards">
        <div className='expense-summary-card'>
          <h3>Total Expenses</h3>
          <h2>₹{totalExpenses.toLocaleString('en-IN')}</h2>
        </div>
        <div className='expense-summary-card'>
          <h3>Expense Count</h3>
          <h2>{expenseCount}</h2>
        </div>
      </div>

      <button className='add-expense-btn' onClick={() => { setShowForm(!showForm);
                if(!showForm){
                  setEditId(null);
                  setExpenseData({
                    title: '',
                    category: '',
                    amount: '',
                    date: '',
                    expense_type: '',
                    description: ''
                  });
                } else {
                  setEditId(null);
                }
      }}>
        {showForm ? 'Close Form' : 'Add Expense'}
      </button>

      {showForm && (
        <div className="expense-form">
          <h2>{editId ? 'Edit Expense' : 'Add New Expense'}</h2>

          <form onSubmit={handleSubmit}>
            <input type='text' name='title' placeholder='Expense Title' value={expenseData.title} onChange={handleChange}/>
            <select name='category' value={expenseData.category} onChange={handleChange}>
              <option value="">Select Category</option>
              <option value="1">Food</option>
              <option value="2">Travel</option>
              <option value="3">Shopping</option>
              <option value="4">Medical</option>
              <option value="5">Rent</option>
              <option value="6">Utilities</option>
              <option value="7">Education</option>
              <option value="8">Entertainment</option>
            </select>
            <input type='number' placeholder='Amount' name='amount' value={expenseData.amount} onChange={handleChange}/>
            <input type='date' name='date' value={expenseData.date} onChange={handleChange}/>
            <select name='expense_type' value={expenseData.expense_type} onChange={handleChange}>
              <option value="">Select Expense Type</option>
              <option value="regular">Regular</option>
              <option value="unexpected">Unexpected</option>
            </select>
            <textarea placeholder='Description' name='description' value={expenseData.description} onChange={handleChange}/>
            <button type='submit'>
              {editId ? 'Update Expense' : 'Save Expense'}
            </button>
          </form>
        </div>
      )}


      <div className="expenses-list">
      <h2>Expense History</h2>

      {successMessage && (
        <p className='success-message'>{successMessage}</p>
      )}

      {error && (
        <p className='error-message'>{error}</p>
      )}

      <div className="expense-filters">
        <input type='text' className='expense-search' placeholder='Search by expense title...' value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /> 
        <select value={selectedCategory} className='expense-filter' onChange={(e) => setSelectedCategory(e.target.value)}>
          <option value="">All Categories</option>
          <option value="1">Food</option>
          <option value="2">Travel</option>
          <option value="3">Shopping</option>
          <option value="4">Medical</option>
          <option value="5">Rent</option>
          <option value="6">Utilities</option>
          <option value="7">  Education</option>
          <option value="8">Entertainment</option>
        </select>

      <select value={selectedExpenseType} className='expense-filter' onChange={(e) => setSelectedExpenseType(e.target.value)}>
        <option value="">All Expense Types</option>
        <option value="regular">Regular</option>
        <option value="unexpected">Unexpected</option>
      </select>
      <input type='date' className='expense-date' value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      <input type='date' className='expense-date' value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      <button className='clear-filters-btn' onClick={handleClearFilters}>Clear Filters</button>

      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="date_desc">Date(Newest First)</option>
        <option value="amount_asc">Amount(Low to High)</option>
        <option value="amount_desc">Amount(High to Low)</option>
      </select>
      </div>


        {loading ? (
          <p className='loading-message'>Loading Expenses...</p>
        ) : (
           <table>
            <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Expense Type</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {sortedExpenses.length === 0 ? (
              <tr>
                <td colSpan='7' className='empty-message'>
                  {expenses.length === 0 ? 'No expenses available' : 'No matching expenses found'}
                </td>
              </tr>  
            ) : (
            currentExpenses.map((expense) => (
              <tr key={expense.id}>
                <td>{expense.title}</td>
                <td>{expense.category_name}</td>
                <td>{expense.amount}</td>
                <td>{expense.date}</td>
                <td>{expense.expense_type}</td>
                <td>{expense.description}</td>
                <td>
                  <button onClick={() => handleDelete(expense.id)}>Delete</button>
                  <button onClick={() => handleEdit(expense)}>Edit</button>
                </td>
              </tr>
            ))
          )}
          </tbody>
        </table>
        )}
       
        {!loading && sortedExpenses.length > 0 && (
          <div className="pagination">
            <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 1}>Previous</button>
            <span>Page {currentPage} of {totalPages}</span>
            <button onClick={() => setCurrentPage(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
          </div>
        )}

      </div>
    </div>
  );
}

export default Expenses;
