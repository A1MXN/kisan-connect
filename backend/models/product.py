from flask import Blueprint, request, jsonify
from backend.models.database import Database, ProductModel
from backend.app import get_db_connection

products_bp = Blueprint('products', __name__)

@products_bp.route('/', methods=['GET'])
def get_products():
    try:
        search_term = request.args.get('q')
        category_id = request.args.get('category_id')
        state = request.args.get('state')
        district = request.args.get('district')
        certification = request.args.get('certification')
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        season = request.args.get('season')
        language = request.args.get('lang', 'en')
        limit = request.args.get('limit', 20, type=int)
        offset = request.args.get('offset', 0, type=int)
        
        conn = get_db_connection()
        product_model = ProductModel(conn)
        
        products = product_model.search_products(
            search_term=search_term,
            category_id=category_id,
            state=state,
            district=district,
            certification=certification,
            min_price=min_price,
            max_price=max_price,
            season=season,
            language=language,
            limit=limit,
            offset=offset
        )
        
        return jsonify(products)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@products_bp.route('/categories', methods=['GET'])
def get_categories():
    try:
        language = request.args.get('lang', 'en')
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        name_column = f"name_{language}" if language in ['hi', 'ta', 'te', 'bn'] else "name_en"
        
        cursor.execute(f"SELECT id, {name_column} as name, category_type, image_url FROM product_categories WHERE is_active = TRUE")
        categories = cursor.fetchall()
        
        return jsonify(categories)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@products_bp.route('/<int:product_id>', methods=['GET'])
def get_product_detail(product_id):
    try:
        language = request.args.get('lang', 'en')
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        name_column = f"name_{language}" if language in ['hi', 'ta', 'te', 'bn'] else "name_en"
        desc_column = f"description_{language}" if language in ['hi', 'ta', 'te', 'bn'] else "description_en"
        
        query = f"""
            SELECT p.*, fp.farm_name, fp.village_town, fp.district, fp.state as farmer_state,
                   u.name as farmer_name, u.mobile as farmer_mobile,
                   pc.{name_column} as category_name,
                   (SELECT AVG(overall_rating) FROM reviews r WHERE r.farmer_id = fp.id) as farmer_rating,
                   (SELECT COUNT(*) FROM reviews r WHERE r.farmer_id = fp.id) as total_reviews
            FROM products p
            JOIN farmer_profiles fp ON p.farmer_id = fp.id
            JOIN users u ON fp.user_id = u.id
            JOIN product_categories pc ON p.category_id = pc.id
            WHERE p.id = %s
        """
        cursor.execute(query, (product_id,))
        product = cursor.fetchone()
        
        if not product:
            return jsonify({"error": "Product not found"}), 404
        
        # Get product reviews
        cursor.execute("""
            SELECT r.*, u.name as buyer_name
            FROM reviews r
            JOIN users u ON r.buyer_id = u.id
            WHERE r.product_id = %s AND r.is_approved = TRUE
            ORDER BY r.created_at DESC
            LIMIT 10
        """, (product_id,))
        reviews = cursor.fetchall()
        product['reviews'] = reviews
        
        return jsonify(product)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@products_bp.route('/farmer/<int:farmer_id>', methods=['GET'])
def get_farmer_products(farmer_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        cursor.execute("""
            SELECT p.*, pc.name_en as category_name
            FROM products p
            JOIN product_categories pc ON p.category_id = pc.id
            WHERE p.farmer_id = %s AND p.is_available = TRUE
            ORDER BY p.created_at DESC
        """, (farmer_id,))
        products = cursor.fetchall()
        
        return jsonify(products)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@products_bp.route('/', methods=['POST'])
def create_product():
    try:
        data = request.json
        farmer_id = data.get('farmer_id')
        
        if not farmer_id:
            return jsonify({"error": "Farmer ID is required"}), 400
        
        conn = get_db_connection()
        product_model = ProductModel(conn)
        
        product_id = product_model.create_product(
            farmer_id=farmer_id,
            category_id=data.get('category_id'),
            name_en=data.get('name_en'),
            name_hi=data.get('name_hi'),
            description_en=data.get('description_en'),
            description_hi=data.get('description_hi'),
            price_per_unit=data.get('price_per_unit'),
            unit_type=data.get('unit_type', 'kg'),
            available_quantity=data.get('available_quantity'),
            quality_grade=data.get('quality_grade', 'Standard'),
            state=data.get('state'),
            district=data.get('district'),
            is_organic=data.get('is_organic', False),
            season=data.get('season', 'perennial'),
            harvest_date=data.get('harvest_date')
        )
        
        if product_id:
            return jsonify({
                "message": "Product created successfully",
                "product_id": product_id
            }), 201
        else:
            return jsonify({"error": "Failed to create product"}), 500
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500