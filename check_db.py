from sqlalchemy import create_engine, inspect
from backend.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)
inspector = inspect(engine)

print("Table 'users' columns:")
for column in inspector.get_columns('users'):
    print(f"- {column['name']}: {column['type']}")

print("\nTable 'addresses' columns:")
for column in inspector.get_columns('addresses'):
    print(f"- {column['name']}: {column['type']}")
