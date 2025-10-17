import mysql.connector
from mysql.connector import Error
import hashlib
import json
from datetime import datetime, date
from decimal import Decimal

class Database:
    def __init__(self, config):
        self.config = config
        self.connection = None
    
    def connect(self):
        try:
            self.connection = mysql.connector.connect(
                host=self.config['MYSQL_HOST'],
                user=self.config['MYSQL_USER'],
                password=self.config['MYSQL_PASSWORD'],
                database=self.config['MYSQL_DB'],
                port=self.config['MYSQL_PORT']
            )
            return self.connection
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            return None
    
    def close(self):
        if self.connection:
            self.connection.close()

class UserModel:
    def __init__(self, db):
        self.db = db
    
    def create_user(self, name, mobile, email, password, user_type, language='hi'):
        try:
            cursor = self.db.cursor()
            password_hash = hashlib.sha256(password.encode()).hexdigest()
            
            query = """
                INSERT INTO users (name, mobile, email, password_hash, user_type, language_preference)
                VALUES (%s, %s, %s, %s, %s, %s)
            """
            cursor.execute(query, (name, mobile, email, password_hash, user_type, language))
            self.db.commit()
            return cursor.lastrowid
        except Error as e:
            print(f"Error creating user: {e}")
            return None
    
    def get_user_by_mobile(self, mobile):
        try:
            cursor = self.db.cursor(dictionary=True)
            query = "SELECT * FROM users WHERE mobile = %s"
            cursor.execute(query, (mobile,))
            return cursor.fetchone()
        except Error as e:
            print(f"Error getting user: {e}")
            return None
    
    def verify_password(self, mobile, password):
        user = self.get_user_by_mobile(mobile)
        if user:
            password_hash = hashlib.sha256(password.encode()).hexdigest()
            return user['password_hash'] == password_hash
        return False

class FarmerModel:
    def __init__(self, db):
        self.db = db
    
    def create_farmer_profile(self, user_id, farm_name, address, village_town, district, state, pincode, 
                            total_land_area, farming_type, years_farming):
        try:
            cursor = self.db.cursor()
            
            query = """
                INSERT INTO farmer_profiles 
                (user_id, farm_name, address, village_town, district, state, pincode, 
                 total_land_area, farming_type, years_farming)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            cursor.execute(query, (user_id, farm_name, address, village_town, district, state, 
                                 pincode, total_land_area, farming_type, years_farming))
            self.db.commit()
            return cursor.lastrowid
        except Error as e:
            print(f"Error creating farmer profile: {e}")
            return None
    
    def get_farmer_by_user_id(self, user_id):
        try:
            cursor = self.db.cursor(dictionary=True)
            query = """
                SELECT fp.*, u.name, u.mobile, u.email 
                FROM farmer_profiles fp 
                JOIN users u ON fp.user_id = u.id 
                WHERE u.id = %s
            """
            cursor.execute(query, (user_id,))
            return cursor.fetchone()
        except Error as e:
            print(f"Error getting farmer: {e}")
            return None

class ProductModel:
    def __init__(self, db):
        self.db = db
    
    def create_product(self, farmer_id, category_id, name_en, name_hi, description_en, description_hi,
                      price_per_unit, unit_type, available_quantity, quality_grade, state, district):
        try:
            cursor = self.db.cursor()
            
            query = """
                INSERT INTO products 
                (farmer_id, category_id, name_en, name_hi, description_en, description_hi,
                 price_per_unit, unit_type, available_quantity, quality_grade, state, district)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """
            cursor.execute(query, (farmer_id, category_id, name_en, name_hi, description_en, description_hi,
                                 price_per_unit, unit_type, available_quantity, quality_grade, state, district))
            self.db.commit()
            return cursor.lastrowid
        except Error as e:
            print(f"Error creating product: {e}")
            return None
    
    def search_products(self, search_term=None, category_id=None, state=None, district=None, 
                       certification=None, min_price=None, max_price=None, limit=20, offset=0):
        try:
            cursor = self.db.cursor(dictionary=True)
            
            query = """
                SELECT p.*, fp.farm_name, fp.village_town, fp.district as farmer_district,
                       u.name as farmer_name, pc.name_en as category_name
                FROM products p
                JOIN farmer_profiles fp ON p.farmer_id = fp.id
                JOIN users u ON fp.user_id = u.id
                JOIN product_categories pc ON p.category_id = pc.id
                WHERE p.is_available = TRUE
            """
            params = []
            
            if search_term:
                query += " AND (p.name_en LIKE %s OR p.name_hi LIKE %s OR p.description_en LIKE %s)"
                params.extend([f"%{search_term}%", f"%{search_term}%", f"%{search_term}%"])
            
            if category_id:
                query += " AND p.category_id = %s"
                params.append(category_id)
            
            if state:
                query += " AND p.state = %s"
                params.append(state)
            
            if district:
                query += " AND p.district = %s"
                params.append(district)
            
            if certification == 'organic':
                query += " AND p.is_organic = TRUE"
            elif certification == 'pesticide_free':
                query += " AND p.is_pesticide_free = TRUE"
            
            if min_price is not None:
                query += " AND p.price_per_unit >= %s"
                params.append(min_price)
            
            if max_price is not None:
                query += " AND p.price_per_unit <= %s"
                params.append(max_price)
            
            query += " ORDER BY p.created_at DESC LIMIT %s OFFSET %s"
            params.extend([limit, offset])
            
            cursor.execute(query, params)
            return cursor.fetchall()
        except Error as e:
            print(f"Error searching products: {e}")
            return []