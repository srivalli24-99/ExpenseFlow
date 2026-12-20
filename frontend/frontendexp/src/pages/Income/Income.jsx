import React, {useEffect, useState} from 'react';
import './Income.css'


const Income = () => {

    const [incomes, setIncomes] = useState([]);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [incomeData, setIncomeData] = useState({
        title: '',
        income_type: '',
        amount: '',
        date: '',
        description: ''
    });
    const [editId, setEditId] = useState(null);
    const [sortBy, setSortBy] = useState('date_desc');
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 5;


    const handleChange = (event) => {
        const {name, value} = event.target;

        setIncomeData({
            ...incomeData,
            [name]: value
        });
    };


    const handleEdit = (income) => {
        setEditId(income.id);

        setIncomeData({
            title: income.title,
            income_type: income.income_type,
            amount: String(income.amount),
            date: income.date,
            description: income.description
        });
        setShowForm(true);
    }


    const handleSubmit = async(event) => {
        event.preventDefault();

        try{
            const token = sessionStorage.getItem('access');

            const url = editId
                ? `http://127.0.0.1:8000/api/income/${editId}/`
                : 'http://127.0.0.1:8000/api/income/';

            const response = await fetch(url, {
                method: editId ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(incomeData)
                });
            const data = await response.json();

            if(response.ok){
                if(editId){
                    setIncomes((prevIncomes) => 
                        prevIncomes.map((income) =>
                            income.id === editId ? data : income
                        )
                    );    
                } else{
                    setIncomes((prevIncomes) => [...prevIncomes, data]);
                }    

                setIncomeData({
                    title: '',
                    income_type: '',
                    amount: '',
                    date: '',
                    description: ''
                });

                setEditId(null);
                setShowForm(false);
                setError('');
            } else{
                setError('Unable to save income');
            }
        } catch(error){
            console.error('Income save error:', error);
            setError('Something went wrong while saving income');
        }
    };


    const handleDelete = async(id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this income?'
        );

        if(!confirmDelete){
            return;
        }

        try{
            const token = sessionStorage.getItem('access');

            const response = await fetch(
                `http://127.0.0.1:8000/api/income/${id}/`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    }
                }
            );

            if(response.ok){
                setIncomes((prevIncomes) =>
                    prevIncomes.filter((income) => income.id !== id)
                );
                setError('');
            } else{
                setError('Unable to delete income');
            }
        } catch(error){
            console.error('Income delete error:', error);
            setError('Something went wrong while deleting income');
        }
    }

    useEffect(() => {
        const fetchIncomes = async() => {
            try{
                const token = sessionStorage.getItem('access');

                const response = await fetch(
                    'http://127.0.0.1:8000/api/income/',
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }
                    }
                );

                const data = await response.json();

                if(response.ok){
                    setIncomes(Array.isArray(data) ? data : data.results || []);
                    setError('');
                } else{
                    setError('Unable to fetch income records');
                }
            } catch(error){
                console.error(error);
                setError('Something went wrong');
            }finally{
                setLoading(false);
            }
        };
        fetchIncomes();
    }, []);

    const totalIncome = incomes.reduce(
        (total, income) => total + Number(income.amount || 0), 0);
        const incomeCount = incomes.length;
    


    const sortedIncomes = [...incomes].sort((a,b) => {
        if(sortBy === 'date_desc'){
            return new Date(b.date) - new Date(a.date)
        }
        if(sortBy === 'amount_desc'){
            return Number(b.amount) - Number(a.amount)
        }
        if(sortBy === 'title_asc'){
            return a.title.localeCompare(b.title);
        }
        return 0;
    });  
    
    
    const filteredIncomes = sortedIncomes.filter((income) => {
        const matchesSearch = (income.title || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStartDate = !startDate || income.date >= startDate;
        const matchesEndDate = !endDate || income.date <= endDate;
        return matchesSearch && matchesStartDate && matchesEndDate;
    });

    const totalPages = Math.ceil(filteredIncomes.length / recordsPerPage);
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    const currentRecords = filteredIncomes.slice(indexOfFirstRecord, indexOfLastRecord);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, startDate, endDate, sortBy]);
  return (
    <div className='income-container'>
      <h1>Income Management</h1>
      <p>Manage your income details here.</p>

      <div className="income-summary-cards">
        <div className='income-summary-card'>
            <h3>Total Income</h3>
            <h2>₹{totalIncome.toLocaleString('en-IN')}</h2>
        </div>
        <div className='income-summary-card'>
            <h3>Income Count</h3>
            <h2>{incomeCount}</h2>
        </div>
      </div>
      
      <button className='add-income-btn' onClick={() => {setEditId(null);
                                            setIncomeData({
                                                title: '',
                                                income_type: '',
                                                amount: '',
                                                date: '',
                                                description: ''
                                            });
                                            
                                        setShowForm(!showForm);
      }}>
       {showForm ? 'Close Form' : '+ Add Income'}
      </button>


      {showForm && (
      <div className="income-form">
        <h2>{editId ? 'Edit Income' : 'Add New Income'}</h2>

        <form onSubmit={handleSubmit}>
            <input type='text' placeholder='Income Title' name='title' value={incomeData.title} onChange={handleChange} required/>

            <select name='income_type' onChange={handleChange} value={incomeData.income_type} required>
                <option value="">Select Income Type</option>
                <option value="salary">Salary</option>
                <option value="freelance">Freelance</option>
                <option value="business">Business</option>
                <option value="investment">Investment</option>
                <option value="other">Other</option>
            </select>

            <input type='number' placeholder='Amount' value={incomeData.amount} onChange={handleChange} name='amount' required/>
            <input type='date' name='date' value={incomeData.date} onChange={handleChange} required/>
            <textarea placeholder='Description' name='description' value={incomeData.description} onChange={handleChange}/>
            <button type='submit'>{editId ? 'Update Income' : 'Save Income'}</button>
        </form>
        </div>
       )}
       <h2>Income History</h2>

       <div className="income-search">
            <input type='text' placeholder='Search income by title...' value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
        </div>

        
        <div className="income-date-filters">
            <div>
                <label>Start Date</label>
                <input type='date' value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </div>
            <div>
                <label>End Date</label>
                <input type='date' value={endDate} min={startDate} onChange={(event) => setEndDate(event.target.value)} />
            </div>
        </div>

         <button type='button' className='clear-filters-btn' onClick={() => {
                                                        setSearchTerm('');
                                                        setStartDate('');
                                                        setEndDate('');         
        }}>Clear Filters</button>

        
       <div className="income-sorting">
        <label>Sort By: </label>
        <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="date_desc">Newest First</option>
            <option value="amount_desc">Highest Amount</option>
            <option value="title_asc">Title A-Z</option>
        </select>
       </div>

       {loading ? (
        <p className='income-loading'>Loading income records...</p>
        ) : error ? (
        <p className="income-error">{error}</p>
        ) : (
            <>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Income Type</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>

        <tbody>
            {filteredIncomes.length === 0 ? (
                <tr>
                    <td colSpan='5' className='no-income-message'>
                        {incomes.length === 0 ? 'No income records available' : 'No matching income records found'}
                    </td>
                </tr>
            ) : (
            currentRecords.map((income) => (
                <tr key={income.id}>
                    <td>{income.title}</td>
                    <td>{income.income_type}</td>
                    <td>{income.amount}</td>
                    <td>{income.date}</td>
                    <td>
                        <button type='button' onClick={() => handleEdit(income)}>Edit</button>
                        <button type='button' onClick={() => handleDelete(income.id)}>Delete</button>
                    </td>
                </tr>
            ))
        )}
        </tbody>
      </table>

        {totalPages > 1 && (
            <div className="income-pagination">
                <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Previous</button>
                <span>Page {currentPage} of {totalPages}</span>
                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
            </div>
        )}

        </>
        )}

        


       




    

      
    </div>
  );
}

export default Income;
