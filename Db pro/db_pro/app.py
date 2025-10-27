import os
from datetime import datetime
from flask import Flask, request, jsonify, render_template, url_for, redirect, flash, session
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
import bcrypt
from sqlalchemy import create_engine
from sqlalchemy_utils import database_exists, create_database
from dotenv import load_dotenv
from flask_cors import CORS

load_dotenv()

app = Flask(__name__)
CORS(app, supports_credentials=True, origins=["http://localhost:3000", "http://127.0.0.1:3000"])
app.config['SECRET_KEY'] = 'your-secret-key-change-this-in-production'

# PostgreSQL connection string from environment variable
POSTGRES_USER = os.getenv('POSTGRES_USER', 'postgres')
POSTGRES_PW = os.getenv('POSTGRES_PW', 'postgres')
POSTGRES_URL = os.getenv('POSTGRES_URL', 'localhost:5432')
POSTGRES_DB = os.getenv('POSTGRES_DB', 'petadoption')

# Try to use PostgreSQL if psycopg2 is available, otherwise use SQLite
try:
    import psycopg2
    DB_URL = f'postgresql+psycopg2://{POSTGRES_USER}:{POSTGRES_PW}@{POSTGRES_URL}/{POSTGRES_DB}'
    app.config['SQLALCHEMY_DATABASE_URI'] = DB_URL
except ImportError:
    # Fallback to SQLite for testing - use absolute path
    import os
    db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'instance', 'pets.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
    DB_URL = app.config['SQLALCHEMY_DATABASE_URI']
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login'
login_manager.login_message = 'Please log in to access this page.'

# User model for authentication
class User(UserMixin, db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True, nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(200))
    phone = db.Column(db.String(20))
    role = db.Column(db.String(20), nullable=False, default='user')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def is_admin(self):
        return self.role == 'admin'

# Pet model
class Pet(db.Model):
    __tablename__ = 'pets'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    pet_type = db.Column(db.String(50), nullable=False)
    breed = db.Column(db.String(100))
    gender = db.Column(db.String(10))
    color = db.Column(db.String(50))
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default='available')
    date_arrived = db.Column(db.Date)
    photo_url = db.Column(db.String(500))
    health_status = db.Column(db.String(50))
    vaccinated = db.Column(db.Boolean, default=False)
    spayed_neutered = db.Column(db.Boolean, default=False)
    microchip_id = db.Column(db.String(100))
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    creator = db.relationship('User', backref='created_pets')

# Adoption model
class Adoption(db.Model):
    __tablename__ = 'adoptions'
    id = db.Column(db.Integer, primary_key=True)
    pet_id = db.Column(db.Integer, db.ForeignKey('pets.id', ondelete='CASCADE'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    adopter_name = db.Column(db.String(100))
    adoption_date = db.Column(db.Date)
    status = db.Column(db.String(20), default='pending')
    processed_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    pet = db.relationship('Pet', backref='adoptions')
    user = db.relationship('User', foreign_keys=[user_id], backref='adoptions')
    processor = db.relationship('User', foreign_keys=[processed_by], backref='processed_adoptions')

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

def init_db():
    try:
        engine = create_engine(DB_URL)
        if not database_exists(engine.url):
            create_database(engine.url)
    except:
        # For SQLite, just create tables
        pass
    db.create_all()

# Helper function to check if user is admin
def admin_required(f):
    from functools import wraps
    @wraps(f)
    @login_required
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated or not current_user.is_admin():
            flash('You do not have permission to access this page.', 'danger')
            return redirect(url_for('index'))
        return f(*args, **kwargs)
    return decorated_function

# Authentication routes
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        # Check if request is JSON (from React) or form data (from Flask template)
        if request.is_json:
            data = request.get_json()
            username = data.get('username')
            password = data.get('password')
        else:
            username = request.form.get('username')
            password = request.form.get('password')
        
        user = User.query.filter_by(username=username).first()
        
        if user and user.check_password(password):
            login_user(user)
            user.last_login = datetime.utcnow()
            db.session.commit()
            
            # If JSON request (from React), return JSON response
            if request.is_json:
                return jsonify({
                    'success': True,
                    'user': {
                        'id': user.id,
                        'username': user.username,
                        'email': user.email,
                        'role': user.role
                    }
                })
            
            flash(f'Welcome, {user.full_name or user.username}!', 'success')
            next_page = request.args.get('next')
            return redirect(next_page) if next_page else redirect(url_for('index'))
        else:
            if request.is_json:
                return jsonify({'success': False, 'error': 'Invalid username or password'}), 401
            flash('Invalid username or password.', 'danger')
    
    # Redirect GET login page to React frontend login
    return redirect('http://localhost:3000/login')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    flash('You have been logged out.', 'info')
    return redirect(url_for('index'))

@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        full_name = request.form.get('full_name')
        phone = request.form.get('phone')
        
        # Check if username already exists
        if User.query.filter_by(username=username).first():
            flash('Username already exists.', 'danger')
            return render_template('register.html')
        
        # Check if email already exists
        if User.query.filter_by(email=email).first():
            flash('Email already exists.', 'danger')
            return render_template('register.html')
        
        # Create new user
        password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        new_user = User(username=username, email=email, password_hash=password_hash, 
                       full_name=full_name, phone=phone, role='user')
        db.session.add(new_user)
        db.session.commit()
        
        flash('Registration successful! Please login.', 'success')
        return redirect(url_for('login'))
    
    # Redirect GET register page to React frontend register
    return redirect('http://localhost:3000/register')

# Regular user routes
@app.route('/')
def index():
    # Redirect to frontend home (frontend will redirect to login if needed)
    return redirect('http://localhost:3000/')

@app.route('/pets')
def pets():
    all_pets = Pet.query.filter_by(status='available').all()
    return redirect('http://localhost:3000/pets')

@app.route('/adopted')
def adopted():
    adopted_pets_list = Pet.query.filter_by(status='adopted').all()
    return redirect('http://localhost:3000/adopted')

@app.route('/add', methods=['GET', 'POST'])
@login_required
@admin_required
def add_pet():
    if request.method == 'POST':
        pet = Pet(
            name=request.form.get('name'),
            age=int(request.form.get('age')),
            pet_type=request.form.get('pet_type'),
            breed=request.form.get('breed'),
            gender=request.form.get('gender'),
            color=request.form.get('color'),
            description=request.form.get('description'),
            status='available',
            health_status=request.form.get('health_status'),
            vaccinated=request.form.get('vaccinated') == 'on',
            spayed_neutered=request.form.get('spayed_neutered') == 'on',
            created_by=current_user.id
        )
        db.session.add(pet)
        db.session.commit()
        flash('Pet added successfully!', 'success')
        return redirect(url_for('pets'))
    
    return redirect('http://localhost:3000/add')

@app.route('/adopt/<int:pet_id>', methods=['POST'])
@login_required
def adopt_pet(pet_id):
    pet = Pet.query.get_or_404(pet_id)
    
    if pet.status == 'adopted':
        flash('This pet has already been adopted.', 'warning')
        return redirect(url_for('pets'))
    
    adoption = Adoption(
        pet_id=pet.id,
        user_id=current_user.id,
        adopter_name=current_user.full_name or current_user.username,
        status='pending'
    )
    pet.status = 'pending'
    db.session.add(adoption)
    db.session.commit()
    
    flash('Adoption request submitted! Waiting for approval.', 'success')
    return redirect('http://localhost:3000/pets')

# Admin routes
@app.route('/admin')
@login_required
@admin_required
def admin_dashboard():
    total_pets = Pet.query.count()
    available_pets = Pet.query.filter_by(status='available').count()
    pending_pets = Pet.query.filter_by(status='pending').count()
    adopted_pets = Pet.query.filter_by(status='adopted').count()
    total_users = User.query.filter_by(role='user').count()
    pending_adoptions = Adoption.query.filter_by(status='pending').count()
    
    recent_pets = Pet.query.order_by(Pet.created_at.desc()).limit(5).all()
    recent_adoptions = Adoption.query.order_by(Adoption.created_at.desc()).limit(5).all()
    
    return redirect('http://localhost:3000/admin')

@app.route('/admin/pets', methods=['GET'])
@login_required
@admin_required
def admin_pets():
    all_pets = Pet.query.order_by(Pet.created_at.desc()).all()
    return redirect('http://localhost:3000/admin/pets')

@app.route('/admin/users')
@login_required
@admin_required
def admin_users():
    users_list = User.query.order_by(User.created_at.desc()).all()
    return redirect('http://localhost:3000/admin/users')

@app.route('/admin/adoptions')
@login_required
@admin_required
def admin_adoptions():
    adoptions_list = Adoption.query.order_by(Adoption.created_at.desc()).all()
    return redirect('http://localhost:3000/admin/adoptions')

@app.route('/admin/adoption/<int:adoption_id>/approve', methods=['POST'])
@login_required
@admin_required
def approve_adoption(adoption_id):
    adoption = Adoption.query.get_or_404(adoption_id)
    adoption.status = 'completed'
    adoption.processed_by = current_user.id
    adoption.adoption_date = datetime.utcnow().date()
    
    pet = Pet.query.get(adoption.pet_id)
    pet.status = 'adopted'
    
    db.session.commit()
    flash('Adoption approved successfully!', 'success')
    return redirect('http://localhost:3000/admin/adoptions')

@app.route('/admin/adoption/<int:adoption_id>/reject', methods=['POST'])
@login_required
@admin_required
def reject_adoption(adoption_id):
    adoption = Adoption.query.get_or_404(adoption_id)
    adoption.status = 'rejected'
    adoption.processed_by = current_user.id
    
    pet = Pet.query.get(adoption.pet_id)
    pet.status = 'available'
    
    db.session.commit()
    flash('Adoption request rejected.', 'warning')
    return redirect('http://localhost:3000/admin/adoptions')

# API endpoints for React frontend
@app.route('/api/pets', methods=['GET'])
def get_pets_api():
    pets = Pet.query.filter_by(status='available').all()
    return jsonify([{
        'id': p.id, 
        'name': p.name, 
        'age': p.age, 
        'pet_type': p.pet_type,
        'breed': p.breed,
        'gender': p.gender,
        'color': p.color,
        'description': p.description,
        'status': p.status
    } for p in pets])

@app.route('/api/add', methods=['POST'])
@login_required
@admin_required
def add_pet_api():
    data = request.get_json()
    pet = Pet(
        name=data['name'], 
        age=data['age'], 
        pet_type=data['pet_type'],
        breed=data.get('breed'),
        created_by=current_user.id
    )
    db.session.add(pet)
    db.session.commit()
    return jsonify({'message': 'Pet added', 'id': pet.id}), 201

@app.route('/api/adopted', methods=['GET'])
def adopted_pets_api():
    adopted = Pet.query.filter_by(status='adopted').all()
    return jsonify([{'id': p.id, 'name': p.name, 'age': p.age, 'pet_type': p.pet_type} for p in adopted])

# API endpoint for pet adoption
@app.route('/api/adopt/<int:pet_id>', methods=['POST'])
@login_required
def adopt_pet_api(pet_id):
    try:
        pet = Pet.query.get_or_404(pet_id)
        
        if pet.status == 'adopted':
            return jsonify({'success': False, 'error': 'This pet has already been adopted.'}), 400
        
        data = request.get_json() if request.is_json else {}
        adoption = Adoption(
            pet_id=pet.id,
            user_id=current_user.id,
            adopter_name=current_user.full_name or current_user.username,
            status='pending'
        )
        pet.status = 'pending'
        db.session.add(adoption)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Adoption request submitted! Waiting for approval.'}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# Admin JSON endpoints (for React frontend)
@app.route('/api/admin/pets', methods=['GET'])
@login_required
@admin_required
def admin_pets_api():
    pets = Pet.query.order_by(Pet.created_at.desc()).all()
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'age': p.age,
        'pet_type': p.pet_type,
        'breed': p.breed,
        'gender': p.gender,
        'color': p.color,
        'description': p.description,
        'status': p.status,
        'created_at': p.created_at.isoformat() if p.created_at else None,
        'created_by': p.created_by
    } for p in pets])


@app.route('/api/admin/users', methods=['GET'])
@login_required
@admin_required
def admin_users_api():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([{
        'id': u.id,
        'username': u.username,
        'email': u.email,
        'full_name': u.full_name,
        'role': u.role,
        'phone': u.phone,
        'created_at': u.created_at.isoformat() if u.created_at else None,
        'last_login': u.last_login.isoformat() if u.last_login else None
    } for u in users])


@app.route('/api/admin/adoptions', methods=['GET'])
@login_required
@admin_required
def admin_adoptions_api():
    adoptions = Adoption.query.order_by(Adoption.created_at.desc()).all()
    result = []
    for a in adoptions:
        result.append({
            'id': a.id,
            'pet_id': a.pet_id,
            'pet_name': a.pet.name if a.pet else None,
            'user_id': a.user_id,
            'adopter_name': a.adopter_name,
            'status': a.status,
            'adoption_date': a.adoption_date.isoformat() if a.adoption_date else None,
            'processed_by': a.processed_by,
            'notes': a.notes,
            'created_at': a.created_at.isoformat() if a.created_at else None
        })
    return jsonify(result)


@app.route('/api/admin/adoption/<int:adoption_id>/approve', methods=['POST'])
@login_required
@admin_required
def api_approve_adoption(adoption_id):
    adoption = Adoption.query.get_or_404(adoption_id)
    try:
        adoption.status = 'completed'
        adoption.processed_by = current_user.id
        adoption.adoption_date = datetime.utcnow().date()
        pet = Pet.query.get(adoption.pet_id)
        if pet:
            pet.status = 'adopted'
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/admin/adoption/<int:adoption_id>/reject', methods=['POST'])
@login_required
@admin_required
def api_reject_adoption(adoption_id):
    adoption = Adoption.query.get_or_404(adoption_id)
    try:
        adoption.status = 'rejected'
        adoption.processed_by = current_user.id
        pet = Pet.query.get(adoption.pet_id)
        if pet:
            pet.status = 'available'
        db.session.commit()
        return jsonify({'success': True})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/admin/stats', methods=['GET'])
@login_required
@admin_required
def api_admin_stats():
    total_pets = Pet.query.count()
    available_pets = Pet.query.filter_by(status='available').count()
    pending_pets = Pet.query.filter_by(status='pending').count()
    adopted_pets = Pet.query.filter_by(status='adopted').count()
    total_users = User.query.filter_by(role='user').count()
    pending_adoptions = Adoption.query.filter_by(status='pending').count()
    return jsonify({
        'total_pets': total_pets,
        'available_pets': available_pets,
        'pending_pets': pending_pets,
        'adopted_pets': adopted_pets,
        'total_users': total_users,
        'pending_adoptions': pending_adoptions
    })

# API endpoint for checking authentication
@app.route('/api/check-auth', methods=['GET'])
def check_auth():
    if current_user.is_authenticated:
        return jsonify({
            'authenticated': True,
            'user': {
                'id': current_user.id,
                'username': current_user.username,
                'email': current_user.email,
                'role': current_user.role
            }
        })
    return jsonify({'authenticated': False})

if __name__ == '__main__':
    with app.app_context():
        init_db()
    app.run(debug=True) 