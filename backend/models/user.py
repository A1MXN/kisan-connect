from mysql.connector import Error
import hashlib

class User:
    def __init__(self, db_connection):
        self.db_connection = db_connection
    
    def create_user(self, name, email, password, user_type):
        try:
            cursor = self.db_connection.cursor()
            hashed_password = hashlib.sha256(password.encode()).hexdigest()
            
            query = """
                INSERT INTO users (name, email, password, user_type, created_at)
                VALUES (%s, %s, %s, %s, NOW())
            """
            cursor.execute(query, (name, email, hashed_password, user_type))
            self.db_connection.commit()
            return cursor.lastrowid
        except Error as e:
            print(f"Error creating user: {e}")
            return None
    
    def get_user_by_email(self, email):
        try:
            cursor = self.db_connection.cursor(dictionary=True)
            query = "SELECT * FROM users WHERE email = %s"
            cursor.execute(query, (email,))
            return cursor.fetchone()
        except Error as e:
            print(f"Error getting user: {e}")
            return None
    
    def verify_password(self, email, password):
        user = self.get_user_by_email(email)
        if user:
            hashed_password = hashlib.sha256(password.encode()).hexdigest()
            return user['password'] == hashed_password
        return False