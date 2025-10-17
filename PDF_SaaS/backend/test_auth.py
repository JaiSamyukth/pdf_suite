from shared.database import get_db, User
from shared.auth import AuthService, UserCreate

db = next(get_db())

try:
    import random
    random_num = random.randint(1000, 9999)
    user_data = UserCreate(email=f'testuser{random_num}@example.com', password='TestPass123')
    user = AuthService.create_user(db, user_data)
    print('SUCCESS: User created successfully!')
    print(f'  Email: {user.email}')
    print(f'  ID: {user.id}')
    print(f'  ID type: {type(user.id)}')
    print(f'  Tier: {user.tier}')
    
    # Test token creation
    token = AuthService.create_access_token(str(user.id), user.email)
    print(f'\nSUCCESS: Token created: {token[:50]}...')
    
    # Test session creation
    session = AuthService.create_session(db, str(user.id), token)
    print('\nSUCCESS: Session created!')
    print(f'  Session ID: {session.id}')
    print(f'  Session ID type: {type(session.id)}')
    
except Exception as e:
    print(f'ERROR: {e}')
    import traceback
    traceback.print_exc()
