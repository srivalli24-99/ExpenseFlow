import { useState, useEffect } from 'react';
import './Budgets.css';

const Budgets = () => {

    const[showForm, setShowForm] = useState(false);
    const [budgetData, setBudgetData] = useState({
        budget_type: 'overall',
        amount: '',
        category: '',
        month: '',
        year: ''
    });
    const [budgets, setBudgets] = useState([]);
    const [trackingData, setTrackingData] = useState(null);
    const [categoryBudgets, setCategoryBudgets] = useState([]);
    const [editId, setEditId] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date(). getFullYear());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [deleteId, setDeleteId] = useState(null);
    const [sortOption, setSortOption] = useState('default');


 const fetchBudgets = async() => {
            const token = sessionStorage.getItem('access');

            try{
                setLoading(true);
                setError('');
                const response = await fetch(
                    'http://127.0.0.1:8000/api/budgets/',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();
                if(response.ok){
                    setBudgets(data);
                    console.log(data);
                    console.log('All Budget Records:', data);
                    await fetchCategoryBudgets(data);
                } else{
                    console.log(data);
                }
            } catch(error){
                console.log(error);
                setError('Failed to load budgets. Please try again.');
            } finally{
                setLoading(false);
            }
        };
        

    useEffect(() => {
       fetchBudgets();
       fetchBudgetTracking();
    },[selectedMonth, selectedYear]);


const fetchBudgetTracking = async() => {
    const token = sessionStorage.getItem('access');

    try{
        setError('');
        const response = await fetch(
            `http://127.0.0.1:8000/api/budgets/tracking/?month=${selectedMonth}&year=${selectedYear}`,
            {
                method: 'GET',
                headers:{
                    Authorization: `Bearer ${token}`
                }
            }
        );
        const data = await response.json();
        if(response.ok){
            setTrackingData(data);
            console.log('Tracking Data:', data);
        } else{
            console.log(data);
        }
    } catch(error){
        console.log(error);
        setError('Failed to load budget tracking data');
    }
};


const fetchCategoryBudgets = async(budgetList) => {
    const token = sessionStorage.getItem('access');

   const categoryBudgetList = budgetList.filter(
    (budget) => 
        budget.category !== null &&
        budget.month === Number(selectedMonth) &&
        budget.year ===  Number(selectedYear)
   );
  
    try{
     const results = await Promise.all(
        categoryBudgetList.map(async (budget) => {
            const response = await fetch(
                `http://127.0.0.1:8000/api/budgets/category-tracking/?month=${selectedMonth}&year=${selectedYear}&category=${budget.category}`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            const data = await response.json();
            if(response.ok){
                return{
                ...budget,
                ...data
            };
        }
        console.log(data);
        throw new Error('Category budget API request failed');
    })   
);
setCategoryBudgets(results.filter((item) => item !== null));
console.log('Category Budgets:', results);
} catch(error){
    console.log(error);
    setError('Failed to load category budget data');
}
};



    const handleChange = (e) =>{
        const {name, value} = e.target;

        setBudgetData({
            ...budgetData,
            [name]: value
        });
    };


    const handleEdit = (budget) => {
        setEditId(budget.id);

        setBudgetData({
            budget_type: budget.category === null ? 'overall' : 'category',
            amount: budget.amount,
            category: budget.category === null ? '' : budget.category,
            month: budget.month,
            year: budget.year
        });
        setShowForm(true);
    };


const handleDelete = async(id) => {
    
    const token = sessionStorage.getItem('access');

    try{
        const response = await fetch(
            `http://127.0.0.1:8000/api/budgets/${id}/`,
            {
                method: 'DELETE',
                headers:{
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        if(response.ok){
            setSuccessMessage('Budget deleted successfully');
            setError('');
            setDeleteId(null);
            fetchBudgets();
            fetchBudgetTracking();
        } else{
            const data = await response.json();
            console.log(data);
            setError('Failed to delete budget. Please try again');
        }
    }catch(error){
        console.log(error);
        setError('Something went wrong. Please try again');
    }
};



    const handleSubmit =async(e) =>{
        e.preventDefault();
        setSuccessMessage('');
        setError('');
       

        if(!budgetData.amount || Number(budgetData.amount) <= 0){
            alert('Please enter a valid budget amount greater than zero');
            return;
        }

        if(
            budgetData.budget_type === 'category' &&
            !budgetData.category
        ){
            alert('Please select a category');
            return;
        }

        if(!budgetData.month){
            alert('Please select a month');
            return;
        }

        if(!budgetData.year || Number(budgetData.year) < 2000){
            alert('Please enter a valid year');
            return;
        }
        const duplicateBudget = budgets.find((budget) => 
            Number(budget.month) === Number(budgetData.month) &&
            Number(budget.year) === Number(budgetData.year) &&
            (
                (budget.category === null && budgetData.budget_type === 'overall') ||
                (
                    budget.category !== null &&
                    budgetData.budget_type === 'category' &&
                    Number(budget.category) === Number(budgetData.category)
                )
            ) &&
            budget.id !== editId
        );
        if(duplicateBudget){
            setError('A budget already exists for this category and month');
            return;
        }
        setError('');
        
        const token = sessionStorage.getItem('access');

        const payload = {
            category: budgetData.budget_type === 'overall' ? null : Number(budgetData.category),
            amount: budgetData.amount,
            month: Number(budgetData.month),
            year: Number(budgetData.year)
        };
        
        try{
            const response = await fetch(
                editId 
                ? `http://127.0.0.1:8000/api/budgets/${editId}/`
                : 'http://127.0.0.1:8000/api/budgets/',
                {
                    method: editId ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await response.json();
           
            if(response.ok){
                setSuccessMessage(editId ? 'Budget updated successfully!' : 'Budget added successfully!');
                setError('');
                console.log(data);
                setBudgetData({
                    budget_type: 'overall',
                    amount: '',
                    category: '',
                    month: '',
                    year: ''
                });
                setEditId(null);
                setShowForm(false);
                fetchBudgets();
                fetchBudgetTracking();
            } else{
                console.log('Budget API Error:', data);
                setError(data.message || 'Failed to save budget');
            }
        } catch(error){
            console.log(error);
            setError('Something went wrong. Please try again');
        }
    };


    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const overallBudget = budgets.find(
        (budget) =>
            budget.category === null &&
            budget.month === Number(selectedMonth) &&
            budget.year === Number(selectedYear)
        );

        const sortedCategoryBudgets = [...categoryBudgets].sort((a,b) => {

            if(sortOption === 'name-asc'){
                return String(a.category).localeCompare(String(b.category));
            }
            if(sortOption === 'name-desc'){
                return String(b.category).localeCompare(String(a.category));
            }
            if(sortOption === 'amount-asc'){
                return Number(a.amount) - Number(b.amount);
            }
            if(sortOption === 'amount-desc'){
                return Number(b.amount) - Number(a.amount);
            }
            return 0;
        });

        console.log('Selected Month:', selectedMonth);
        console.log('Selected Year:', selectedYear);
        console.log('All Budgets:', budgets);
        console.log('Overall Budget:', overallBudget);

      
  return (
    <div className='budgets-container'>
      <h1>Budget Management</h1>
      <p>Manage and Track Your Budgets</p>
      <button className='add-budget-btn' onClick={() => {
                                         setBudgetData({
                                            budget_type: 'overall',
                                            amount: '',
                                            category: '',
                                            month: '',
                                            year: ''
                                         });
                                        setEditId(null);
                                        setShowForm(true);                       
      }}>Add Budget</button>

      <div className="budget-filter-section">
        <label>Month:</label>
        <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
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

        <label>Year:</label>
        <select value={selectedYear} onChange ={(e) => setSelectedYear(Number(e.target.value))}>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
        </select>
      </div>

      {showForm && (
        <form className="budget-form" onSubmit={handleSubmit}>
            <h2>{editId ? 'Edit Budget' : 'Add New Budget'}</h2>

            <div className="form-group">
                <label>Budget Type</label>
                <select name='budget_type' value={budgetData.budget_type} onChange={handleChange}>
                    <option value="overall">Overall Monthly Budget</option>
                    <option value="category">Category-wise Budget</option>
                </select>
            </div>
            <div className="form-group">
                <label>Budget Amount</label>
                <input type='number' name='amount' value={budgetData.amount} onChange={handleChange} placeholder='Enter budget amount'/>
            </div>

            {budgetData.budget_type === 'category' && (
                <div className="form-group">
                    <label>Category</label>
                    <select name='category' value={budgetData.category} onChange={handleChange}>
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
                </div>
            )}

            <div className="form-group">
                <label>Month</label>
                <select name='month' value={budgetData.month} onChange={handleChange}>
                    <option value="">Select Month</option>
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

            <div className="form-group">
                <label>Year</label>
                <input type='number' name='year' value={budgetData.year} onChange={handleChange} placeholder='Ener Year' min="2000"/>
            </div>

            <div className="budget-form-buttons">
                <button type="submit" className="save-budget-btn">{editId ? 'Update Budget' : 'Save Budget'}</button>
                <button type="button" className="cancel-budget-btn" onClick={()=> {
                    setShowForm(false);
                    setEditId(null);
                    setBudgetData({
                        budget_type: 'overall',
                        amount: '',
                        category: '',
                        month: '',
                        year: ''
                    });
                }}>Cancel</button>
            </div>

        </form>
    )}


    {loading ? (
        <p className='loading-message'>Loading Budgets...</p>
    ) : (
        <>

        {error && (
            <p className='error-message'>{error}</p>
        )}

        {successMessage && (
            <p className='success-message'>{successMessage}</p>
        )}
    
      <div className="overall-budget-section">
        <h2>Overall Monthly Budget</h2>

        {overallBudget ? (
        <div className="overall-budget-details">
            <div className='budget-summary-card'>
                <h3>Budget Amount</h3>
                <p>₹{overallBudget.amount}</p>
            </div>
            <div className='budget-summary-card'>
                <h3>Total Spent</h3>
                <p>₹{trackingData ? trackingData.total_spent : 0}</p>
            </div>
            <div className='budget-summary-card'>
                <h3>Remaining Budget</h3>
                <p>₹{trackingData ? trackingData.remaining_amount : 0}</p>
            </div>
        </div>
        ) : (
            <p className='empty-budget-msg'>No overall budget for this month</p>
        )}

        {overallBudget && (
        <div className="budget-progress-section">
            <div className="budget-progress-info">
                <span>Budget Usage</span>
                <span>{trackingData ? trackingData.usage_percentage : 0}%</span>
            </div>

            <div className="budget-progress-bar">
                <div className="budget-progress-fill"
                    style = {{
                        width: `${trackingData ? trackingData.usage_percentage : 0}%`}}>
                </div>
            </div>
            <p className= {`overall-budget-status ${
                trackingData?.is_exceeded ?'exceeded' : 'within-budget'}`}>
                {trackingData?.is_exceeded ? 'Budget Exceeded' : 'Within Budget'}
            </p>
            {Number(trackingData?.usage_percentage) >= 100 ? (
                <p className="budget-warning-alert exceeded-alert">
                    ⚠️ Alert! You have exceeded your monthly budget.
                </p>
            ) : Number(trackingData?.usage_percentage) >= 80 ? (
                <p className="budget-warning-alert warning-alert">
                     ⚠️ Warning! You have used 80% or more of your monthly budget.
                </p>
            ) : null}

           <div className="budget-action-buttons">
                <button className='edit-budget-btn' onClick={() => handleEdit(overallBudget)}>Edit</button>
                <button className='delete-budget-btn' onClick={() => setDeleteId(overallBudget.id)}>Delete</button>
           </div>
        </div>
        )}
      </div>

      <div className="category-budget-section">
        <h2>Category-wise Budgets</h2>

        <div className="budget-sort-section">
            <label>Sort By:</label>
            <select value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                <option value="default">Default</option>
                <option value="name-asc">Category Name (A to Z)</option>
                <option value="name-desc">Category Name (Z to A)</option>
                <option value="amount-asc">Budget Amount (Low to High)</option>
                <option value='amount-desc'>Budget Amount (High to Low)</option>
            </select>
        </div>

        {categoryBudgets.length > 0 ? (
        sortedCategoryBudgets.map((budget) => (
        <div className="category-budget-card"  key={budget.id}>
            <div className="category-budget-info">
                <h3>{budget.category}</h3>
                <p>₹{budget.total_spent} / ₹{budget.amount}</p>
            </div>
            <div className="category-progress-bar">
                <div className="category-progress-fill"
                    style={{
                        width: `${budget.usage_percentage}%`
                    }}
                ></div>
            </div>
             <p className= {`category-budget-status ${
                budget?.is_exceeded ?'exceeded' : 'within-budget'}`}>
                {budget?.is_exceeded ? 'Budget Exceeded' : 'Within Budget'}
            </p>
            {budget?.is_exceeded ? (
                <p className="budget-warning-alert exceeded-alert">
                    ⚠️ Alert! You have exceeded this category budget.
                </p>
            ) : Number(budget?.usage_percentage) >= 80 ? (
                <p className='budget-warning-alert warning-alert'>
                    ⚠️ Alert! You have used 80% or more of this category budget.
                </p>
            ) : null}

            <div className="budget-action-buttons">
                <button className='edit-budget-btn'
                    onClick={() => {
                        const selectedBudget = budgets.find(
                        (item) =>item.id === budget.id
                    );
                    handleEdit(selectedBudget);
                }}>Edit
                </button>
                <button className='delete-budget-btn' onClick={() => setDeleteId(budget.id)}>Delete</button>
            </div>
        </div>    
        ))
    ) : (
        <p className='empty-budget-msg'>No category budgets for this month</p>
    )}
    
      </div>
    </>
  )}

  {deleteId !== null && (
    <div className="delete-confirm-overlay">
        <div className="delete-confirm-box">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this budget?</p>

            <div className="delete-confirm-buttons">
                <button className='confirm-delete-btn' onClick={() => handleDelete(deleteId)}>Yes, Delete</button>
                <button className='cancel-delete-btn' onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
        </div>
    </div>
  )}
    
    </div>
  );
}

export default Budgets;
