"""Initialize the database with tables"""
from shared.database import Base, engine, SessionLocal
from shared.database.models import User
from shared.auth import AuthService

def init_database():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("[OK] Database tables created successfully!")
    
    # Optional: Create a test admin user
    db = SessionLocal()
    try:
        existing_admin = db.query(User).filter(User.email == "admin@test.com").first()
        if not existing_admin:
            admin = User(
                email="admin@test.com",
                password_hash=AuthService.hash_password("admin123"),
                is_verified=True,
                tier="admin"
            )
            db.add(admin)
            db.commit()
            print("[OK] Admin user created: admin@test.com / admin123")
        else:
            print("[OK] Admin user already exists")
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
