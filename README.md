# ExpenseFlow

A Full-Stack Personal Finance Management Application built using React, Django REST Framework, and MySQL.

## About the Project

ExpenseFlow helps users manage their personal finances by tracking income, expenses, and budgets in one place. It provides analytics and reports to help users understand their spending habits and manage their money effectively.

## Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript
- React.js
- Recharts

**Backend**
- Python
- Django
- Django REST Framework
- SimpleJWT Authentication

**Database**
- MySQL

**Other Tools**
- Git
- GitHub
- Thunder Client
- jsPDF
- jspdf-autotable

## Features

- User Registration and Login
- JWT Authentication
- Forgot Password with OTP Verification
- User Profile Management
- Change Password
- Income Management (Add, View, Edit, Delete)
- Expense Management (Add, View, Edit, Delete)
- Budget Management
- Budget Tracking
- Financial Analytics with Charts
- Monthly Income and Expense Comparison
- Unexpected Expense Analysis
- Financial Reports
- PDF and CSV Report Export
- Date-Based Filtering
- User-Specific Data Management

## Project Structure

```text
ExpenseFlow/
├── backend/
│   ├── config/
│   ├── users/
│   ├── income/
│   ├── expenses/
│   ├── budgets/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   └── frontendexp/
│       ├── public/
│       ├── src/
│       ├── package.json
│       └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/srivalli24-99/ExpenseFlow.git
cd ExpenseFlow
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate virtual environment:

**Windows:**
```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your MySQL database and environment variables in the backend settings.

Run migrations:

```bash
python manage.py migrate
```

Start the backend server:

```bash
python manage.py runserver
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend/frontendexp
npm install
npm run dev
```

Open the local development URL shown in your terminal.

## Security

- Environment variables are excluded from Git using `.gitignore`.
- JWT authentication is used to secure API access.
- User data is managed separately for authenticated users.

## Future Enhancements

- Improved financial insights
- Additional analytics
- Enhanced user experience

## Author

Developed as a Full-Stack Personal Finance Management Project.

## Repository

[ExpenseFlow on GitHub](https://github.com/srivalli24-99/ExpenseFlow)
