from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
import mysql.connector
import hashlib

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

def get_db():
    try:
        return mysql.connector.connect(
            host=app.config['MYSQL_HOST'],
            user=app.config['MYSQL_USER'],
            password=app.config['MYSQL_PASSWORD'],
            database=app.config['MYSQL_DB']
        )
    except Exception as e:
        print(f"Database error: {e}")
        return None

@app.route('/')
def home():
    return jsonify({
        "message": "Kisan Connect API - Bridging Indian Farmers Directly with Buyers",
        "version": "1.0"
    })

@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.json
        print("Registration attempt:", data)
        
        name = data.get('name')
        mobile = data.get('mobile')
        email = data.get('email')
        user_type = data.get('user_type')
        
        if not all([name, mobile, user_type]):
            return jsonify({"error": "Name, mobile and user type are required"}), 400
        
        conn = get_db()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor()
        
        cursor.execute("SELECT id FROM users WHERE mobile = %s", (mobile,))
        if cursor.fetchone():
            return jsonify({"error": "User with this mobile already exists"}), 400
        
        cursor.execute(
            "INSERT INTO users (name, mobile, email, user_type) VALUES (%s, %s, %s, %s)",
            (name, mobile, email, user_type)
        )
        user_id = cursor.lastrowid
        
        if user_type == 'farmer':
            farmer_data = data.get('farmer_profile', {})
            cursor.execute(
                """INSERT INTO farmer_profiles 
                (user_id, farm_name, village_town, district, state, pincode) 
                VALUES (%s, %s, %s, %s, %s, %s)""",
                (user_id, 
                 farmer_data.get('farm_name', ''),
                 farmer_data.get('village_town', ''),
                 farmer_data.get('district', ''),
                 farmer_data.get('state', ''),
                 farmer_data.get('pincode', ''))
            )
        
        conn.commit()
        
        return jsonify({
            "message": "User created successfully", 
            "user_id": user_id,
            "user_type": user_type
        })
        
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.json
        mobile = data.get('mobile')
        
        conn = get_db()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users WHERE mobile = %s", (mobile,))
        user = cursor.fetchone()
        
        if user:
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user['id'],
                    "name": user['name'],
                    "mobile": user['mobile'],
                    "user_type": user['user_type']
                }
            })
        else:
            return jsonify({"error": "User not found"}), 404
            
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/products/categories', methods=['GET'])
def get_categories():
    try:
        language = request.args.get('lang', 'en')
        conn = get_db()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, name_en as name, category_type FROM product_categories WHERE is_active = TRUE")
        categories = cursor.fetchall()
        
        return jsonify(categories)
        
    except Exception as e:
        print(f"Categories error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/products', methods=['GET'])
def get_products():
    try:
        search_term = request.args.get('q')
        category_id = request.args.get('category_id')
        state = request.args.get('state')
        language = request.args.get('lang', 'en')
        
        conn = get_db()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        
        query = """
            SELECT p.*, fp.farm_name, fp.village_town, fp.district,
                   u.name as farmer_name
            FROM products p
            JOIN farmer_profiles fp ON p.farmer_id = fp.id
            JOIN users u ON fp.user_id = u.id
            WHERE p.is_available = TRUE
        """
        params = []
        
        if search_term:
            query += " AND (p.name_en LIKE %s OR p.description_en LIKE %s)"
            params.extend([f"%{search_term}%", f"%{search_term}%"])
        
        if category_id:
            query += " AND p.category_id = %s"
            params.append(category_id)
            
        if state:
            query += " AND p.state = %s"
            params.append(state)
            
        query += " LIMIT 20"
        
        cursor.execute(query, params)
        products = cursor.fetchall()
        
        if not products:
            products = [
                {
                    "id": 1,
                    "name_en": "Fresh Tomatoes",
                    "price_per_unit": 30.0,
                    "unit_type": "kg",
                    "farm_name": "Green Valley Farms",
                    "village_town": "Pune",
                    "district": "Pune",
                    "farmer_name": "Raj Kumar",
                    "image": "https://images.unsplash.com/photo-1546470427-e212d0a0ce94?w=400&h=300&fit=crop",
                    "category": "vegetables"
                },
                {
                    "id": 2, 
                    "name_en": "Organic Potatoes",
                    "price_per_unit": 20.0,
                    "unit_type": "kg", 
                    "farm_name": "Happy Farms",
                    "village_town": "Nashik",
                    "district": "Nashik",
                    "farmer_name": "Suresh Patel",
                    "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=300&fit=crop",
                    "category": "vegetables"
                },
                {
                    "id": 3,
                    "name_en": "Sweet Apples",
                    "price_per_unit": 80.0,
                    "unit_type": "kg",
                    "farm_name": "Apple Orchards",
                    "village_town": "Shimla",
                    "district": "Shimla", 
                    "farmer_name": "Priya Singh",
                    "image": "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&h=300&fit=crop",
                    "category": "fruits"
                },
                {
                    "id": 4,
                    "name_en": "Fresh Bananas",
                    "price_per_unit": 40.0,
                    "unit_type": "dozen",
                    "farm_name": "Tropical Farms",
                    "village_town": "Kochi",
                    "district": "Ernakulam",
                    "farmer_name": "Laxmi Nair",
                    "image": "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=300&fit=crop",
                    "category": "fruits"
                },
                {
                    "id": 5,
                    "name_en": "Organic Carrots",
                    "price_per_unit": 25.0,
                    "unit_type": "kg",
                    "farm_name": "Root Vegetables Co.",
                    "village_town": "Bangalore",
                    "district": "Bangalore",
                    "farmer_name": "Arun Kumar",
                    "image": "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=300&fit=crop",
                    "category": "vegetables"
                },
                {
                    "id": 6,
                    "name_en": "Fresh Spinach",
                    "price_per_unit": 15.0,
                    "unit_type": "bundle",
                    "farm_name": "Green Leaf Farms",
                    "village_town": "Hyderabad",
                    "district": "Hyderabad",
                    "farmer_name": "Anita Reddy",
                    "image": "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=300&fit=crop",
                    "category": "vegetables"
                },
                {
                    "id": 7,
                    "name_en": "Fresh Cow Milk",
                    "price_per_unit": 60.0,
                    "unit_type": "litre",
                    "farm_name": "Dairy Delight Farms",
                    "village_town": "Anand",
                    "district": "Anand", 
                    "farmer_name": "Mohan Patel",
                    "image": "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop",
                    "category": "dairy"
                },
                {
                    "id": 8,
                    "name_en": "Pure Natural Honey",
                    "price_per_unit": 500.0,
                    "unit_type": "kg",
                    "farm_name": "Sweet Bee Farms",
                    "village_town": "Dehradun",
                    "district": "Dehradun",
                    "farmer_name": "Sunil Rawat",
                    "image": "https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=400&h=300&fit=crop",
                    "category": "spices"
                },
                {
                    "id": 9,
                    "name_en": "Farm Fresh Eggs",
                    "price_per_unit": 80.0,
                    "unit_type": "dozen",
                    "farm_name": "Happy Hens Poultry",
                    "village_town": "Ludhiana",
                    "district": "Ludhiana",
                    "farmer_name": "Gurpreet Singh",
                    "image": "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=300&fit=crop",
                    "category": "dairy"
                }
            ]
        
        return jsonify(products)
        
    except Exception as e:
        print(f"Products error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    return jsonify({
        "total_farmers": 1250,
        "total_products": 5600,
        "total_orders": 8900,
        "total_revenue": 1250000
    })

@app.route('/api/msp-data', methods=['GET'])
def get_msp_data():
    return jsonify([
        {"crop_name_en": "Wheat", "msp_price": 2015.00, "season": "rabi"},
        {"crop_name_en": "Paddy", "msp_price": 1940.00, "season": "kharif"},
        {"crop_name_en": "Maize", "msp_price": 1870.00, "season": "kharif"}
    ])

if __name__ == '__main__':
    print("🚀 Starting Kisan Connect Backend...")
    app.run(debug=True, host='0.0.0.0', port=5000)