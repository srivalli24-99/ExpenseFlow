import {NavLink, useNavigate}from 'react-router-dom';
import './Layout.css';


const Layout = ({children}) => {

   

        const navigate = useNavigate();

        const handleLogout = () => {
            sessionStorage.removeItem('access');
            sessionStorage.removeItem('refresh');

           navigate('/login', {replace: true});
        }
    
  return (
    <div className='app-layout'>
      <aside className='layout-sidebar'>
        <h2>Expenseflow</h2>

        <nav>
            <ul>
                <li><NavLink to = '/dashboard'>Dashboard</NavLink></li>
                <li><NavLink to = '/income'>Income</NavLink></li>
                <li><NavLink to = '/expenses'>Expenses</NavLink></li>
                <li><NavLink to = '/budgets'>Budgets</NavLink></li>
                <li><NavLink to = '/analytics'>Analytics</NavLink></li>
                <li><NavLink to= '/reports'>Reports</NavLink></li>
                <li><NavLink to= '/profile'>Profile</NavLink></li>
            </ul>
        </nav>
        <button className='layout-logout-btn' onClick={handleLogout}>Logout</button>
      </aside>

      <main className='layout-content'>
        {children}
      </main>
    </div>
  );
}

export default Layout;
