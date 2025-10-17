import os

class Config:
    # MySQL Configuration
    MYSQL_HOST = os.getenv('MYSQL_HOST', 'localhost')
    MYSQL_USER = os.getenv('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.getenv('MYSQL_PASSWORD', '0987654321')
    MYSQL_DB = os.getenv('MYSQL_DB', 'kisan_connect')
    MYSQL_PORT = int(os.getenv('MYSQL_PORT', 3306))
    
    # Flask Configuration
    SECRET_KEY = os.getenv('SECRET_KEY', 'kisan-connect-secret-key-2024')