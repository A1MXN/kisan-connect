from flask import Blueprint, request, jsonify
from models.user import User
from backend.app import get_mysql_connection

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    user_type = data.get('user_type')
    
    if not all([name, email, password, user_type]):
        return jsonify({"error": "All fields are required"}), 400
    
    db_connection = get_mysql_connection()
    user_model = User(db_connection)
    
    # Check if user already exists
    if user_model.get_user_by_email(email):
        return jsonify({"error": "User already exists"}), 400
    
    user_id = user_model.create_user(name, email, password, user_type)
    db_connection.close()
    
    if user_id:
        return jsonify({"message": "User created successfully", "user_id": user_id}), 201
    else:
        return jsonify({"error": "Failed to create user"}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    if not all([email, password]):
        return jsonify({"error": "Email and password are required"}), 400
    
    db_connection = get_mysql_connection()
    user_model = User(db_connection)
    
    if user_model.verify_password(email, password):
        user = user_model.get_user_by_email(email)
        db_connection.close()
        return jsonify({
            "message": "Login successful",
            "user": {
                "id": user['id'],
                "name": user['name'],
                "email": user['email'],
                "user_type": user['user_type']
            }
        }), 200
    else:
        db_connection.close()
        return jsonify({"error": "Invalid credentials"}), 401