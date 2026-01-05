from db import engine, Base
import models  # ensures User class is registered

Base.metadata.create_all(bind=engine)
print("Database initialized")
