from app import app, db, User
import bcrypt

def seed_admin():
    with app.app_context():
        # Create tables if they don't exist
        db.create_all()
        
        # Check if admin user already exists
        admin_user = User.query.filter_by(username='admin').first()
        
        if not admin_user:
            # Create admin user
            password_hash = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            admin = User(
                username='admin',
                email='admin@petadoption.com',
                password_hash=password_hash,
                full_name='Administrator',
                role='admin'
            )
            db.session.add(admin)
            db.session.commit()
            print("Admin user created successfully!")
        else:
            print("Admin user already exists.")
        
        # Check if sample user exists
        sample_user = User.query.filter_by(username='user1').first()
        
        if not sample_user:
            # Create sample user
            password_hash = bcrypt.hashpw('user123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            user = User(
                username='user1',
                email='user1@example.com',
                password_hash=password_hash,
                full_name='John Doe',
                phone='1234567890',
                role='user'
            )
            db.session.add(user)
            db.session.commit()
            print("Sample user created successfully!")
        else:
            print("Sample user already exists.")

if __name__ == '__main__':
    seed_admin()

