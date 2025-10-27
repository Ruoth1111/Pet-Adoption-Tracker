# Pet Adoption Management System

A comprehensive web application built with Flask and PostgreSQL to manage pet adoption with full authentication, authorization, and admin dashboard capabilities.

## Features
- **User Authentication & Authorization**
  - User registration and login
  - Role-based access control (Admin, User)
  - Secure password hashing with bcrypt
  - Session management

- **Pet Management**
  - Add new pets with detailed information (breed, gender, color, health status, etc.)
  - Browse available pets
  - Track adopted pets
  - Admin-only pet management

- **Adoption System**
  - Users can request to adopt pets
  - Admin approval/rejection workflow
  - Track adoption status (pending, approved, rejected, completed)
  - Adoption history

- **Admin Dashboard**
  - Comprehensive statistics overview
  - User management
  - Pet inventory management
  - Adoption request processing
  - Recent activity tracking

## Technologies
- **Backend:** Flask, SQLAlchemy, Flask-Login, Flask-Bcrypt
- **Database:** PostgreSQL
- **Frontend:** HTML, Bootstrap 5, Jinja2 Templates
- **Authentication:** Bcrypt password hashing, Flask-Login sessions

## Database Structure
- **users:** User accounts with role-based access (admin/user)
- **pets:** Comprehensive pet profiles with health and behavioral information
- **adoptions:** Adoption process tracking with status management

## Setup Instructions

### Prerequisites
- Python 3.x
- PostgreSQL installed and running
- pip package manager

### 1. Configure Database Connection
Create a `.env` file in the `db_pro` directory with your PostgreSQL credentials:
```
POSTGRES_USER=postgres
POSTGRES_PW=your_password
POSTGRES_URL=localhost:5432
POSTGRES_DB=petadoption
```

### 2. Install Dependencies
```bash
cd db_pro
pip install -r requirements.txt
```

### 3. Initialize Database
```bash
python seed_admin.py
```
This creates the database tables and seeds an admin user.

### 4. Run the Application
```bash
python app.py
```

### 5. Access the Application
Visit [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.

## Default Credentials
- **Admin:** username=`admin`, password=`admin123`
- **User:** username=`user1`, password=`user123`

## User Roles

### Admin
- Access admin dashboard
- Manage all pets
- Approve/reject adoption requests
- View all users and their activities
- Add new pets to the system

### Regular User
- Browse available pets
- Submit adoption requests
- View adoption history
- Cannot access admin features

## API Endpoints
- `GET /api/pets` - Get all available pets
- `POST /api/add` - Add new pet (admin only)
- `GET /api/adopted` - Get adopted pets
- `GET /admin` - Admin dashboard
- `GET /admin/pets` - Admin pet management
- `GET /admin/users` - Admin user management
- `GET /admin/adoptions` - Admin adoption management

## Security Features
- Password hashing with bcrypt
- Session-based authentication
- Role-based access control
- SQL injection protection via SQLAlchemy ORM
- Secure session management

## Frontend (Separate React App)
The React frontend is located in the `frontend` directory and can connect to these Flask APIs for additional functionality.

## File Structure
```
db_pro/
├── app.py              # Main Flask application
├── schema.sql          # Database schema
├── seed_admin.py       # Database seeding script
├── requirements.txt    # Python dependencies
├── .env               # Database credentials
└── templates/         # HTML templates
    ├── base.html
    ├── index.html
    ├── login.html
    ├── register.html
    ├── pets.html
    ├── add_pet.html
    ├── adopted.html
    └── admin/
        ├── dashboard.html
        ├── pets.html
        ├── users.html
        └── adoptions.html
``` 