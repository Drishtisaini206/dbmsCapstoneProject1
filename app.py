import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)  # Enable CORS so your frontend can talk to this API

# (Keep your existing /buy-ticket route and app.run code below this line)

DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'port': int(os.environ.get('DB_PORT') or 3306),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', '32145xyz'),  
    'database': os.environ.get('DB_NAME', 'highconcurrencyticketingdb')

}

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

@app.route('/buy-ticket', methods=['POST'])
def buy_ticket():
    data = request.json
    user_id = data.get('user_id')
    tier_id = data.get('tier_id', 1)  # Default to tier 1 if not provided
    
    connection = get_db_connection()
    cursor = connection.cursor()
    try:
        # Fetch current stock and version for selected tier
        cursor.execute("SELECT available_stock, version FROM TicketTiers WHERE tier_id = %s", (tier_id,))
        result = cursor.fetchone()
        
        if not result or result[0] <= 0:
            return jsonify({"status": "sold_out", "message": "Tickets are sold out!"}), 400
            
        current_version = result[1]

        # Atomic update using Optimistic Concurrency Control
        update_query = """
            UPDATE TicketTiers
            SET available_stock = available_stock - 1, version = version + 1
            WHERE tier_id = %s AND available_stock > 0 AND version = %s
        """
        cursor.execute(update_query, (tier_id, current_version))
        connection.commit()

        if cursor.rowcount > 0:
            cursor.execute("INSERT INTO Orders (user_id, tier_id, quantity, status) VALUES (%s, %s, 1, 'success')", (user_id, tier_id))
            connection.commit()
            return jsonify({"status": "success", "message": f"User {user_id} successfully booked a ticket!"}), 200
        else:
            return jsonify({"status": "conflict", "message": "Concurrency conflict! Try again."}), 409
    except Exception as e:
        connection.rollback()
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        cursor.close()
        connection.close()

# Fetch Active Events list for User Booking Selector
@app.route('/api/events', methods=['GET'])
def get_active_events():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    try:
        query = """
            SELECT e.event_id, e.title, e.description, t.tier_id, t.tier_name, t.price, t.available_stock, t.version
            FROM Events e
            JOIN TicketTiers t ON e.event_id = t.event_id
            WHERE t.available_stock > 0
            ORDER BY e.created_at DESC
        """
        cursor.execute(query)
        events = cursor.fetchall()
        return jsonify(events), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        connection.close()
        

# 1. Create a New Event & Initial Ticket Tier
@app.route('/api/admin/events', methods=['POST'])
def create_event():
    data = request.json
    event_name = data.get('event_name')
    description = data.get('description')
    total_stock = data.get('total_stock')
    price = data.get('price')

    connection = get_db_connection()
    cursor = connection.cursor()
    try:
        # Insert into Events table
        cursor.execute(
            "INSERT INTO Events (title, description, event_date) VALUES (%s, %s, NOW())",
            (event_name, description)
        )
        event_id = cursor.lastrowid

        # Insert corresponding Ticket Tier with OCC version initialized to 0
        cursor.execute(
            "INSERT INTO TicketTiers (event_id, tier_name, price, total_stock, available_stock, version) VALUES (%s, %s, %s, %s, %s, 0)",
            (event_id, "General Admission", price, total_stock, total_stock)
        )
        connection.commit()
        return jsonify({"message": "Event created successfully!", "event_id": event_id}), 201
    except Exception as e:
        connection.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        connection.close()

# 2. Fetch System Metrics for Admin Dashboard
@app.route('/api/admin/metrics', methods=['GET'])
def get_admin_metrics():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    try:
        cursor.execute("SELECT COUNT(*) as total_orders FROM Orders")
        orders_count = cursor.fetchone()['total_orders']

        cursor.execute("SELECT SUM(available_stock) as remaining_stock, SUM(total_stock) as total_capacity FROM TicketTiers")
        stock_data = cursor.fetchone()

        return jsonify({
            "total_bookings": orders_count,
            "remaining_stock": stock_data['remaining_stock'] or 0,
            "total_capacity": stock_data['total_capacity'] or 0
        }), 200
    finally:
        cursor.close()
        connection.close()

# Fetch Confirmed Orders & User Tickets
@app.route('/api/orders', methods=['GET'])
def get_orders():
    user_id = request.args.get('user_id')
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)
    try:
        if user_id:
            query = """
                SELECT o.order_id, o.user_id, o.quantity, o.status, o.created_at,
                       e.title AS event_title, t.tier_name, t.price
                FROM Orders o
                JOIN TicketTiers t ON o.tier_id = t.tier_id
                JOIN Events e ON t.event_id = e.event_id
                WHERE o.user_id = %s
                ORDER BY o.order_id DESC
            """
            cursor.execute(query, (user_id,))
        else:
            query = """
                SELECT o.order_id, o.user_id, o.quantity, o.status, o.created_at,
                       e.title AS event_title, t.tier_name, t.price
                FROM Orders o
                JOIN TicketTiers t ON o.tier_id = t.tier_id
                JOIN Events e ON t.event_id = e.event_id
                ORDER BY o.order_id DESC
                LIMIT 20
            """
            cursor.execute(query)
        orders = cursor.fetchall()
        return jsonify(orders), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        connection.close()
        
if __name__ == '__main__':
    app.run(debug=True, port=5000)
