import threading
import mysql.connector

# Database Configuration (Update 'password' if your MySQL root user has a password)
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '32145xyz',  
    'database': 'highconcurrencyticketingdb'
}

def book_ticket(user_id, thread_name):
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # 1. Fetch current stock and version
        cursor.execute("SELECT available_stock, version FROM TicketTiers WHERE tier_id = 1")
        result = cursor.fetchone()
        
        if not result or result[0] <= 0:
            print(f"[{thread_name}] Sold out! No tickets left.")
            conn.close()
            return

        current_stock = result[0]
        current_version = result[1]

        # 2. Attempt atomic update using Optimistic Concurrency Control
        update_query = """
            UPDATE TicketTiers 
            SET available_stock = available_stock - 1, version = version + 1 
            WHERE tier_id = 1 AND available_stock > 0 AND version = %s
        """
        cursor.execute(update_query, (current_version,))
        conn.commit()

        # Check if the update actually affected a row
        if cursor.rowcount > 0:
            # 3. Create the order record
            cursor.execute("INSERT INTO Orders (user_id, tier_id, quantity, status) VALUES (%s, 1, 1, 'CONFIRMED')", (user_id,))
            conn.commit()
            print(f"SUCCESS: [{thread_name}] successfully booked ticket #1!")
        else:
            print(f"CONFLICT/FAILED: [{thread_name}] missed out due to a race condition (Stock changed concurrently).")

        cursor.close()
        conn.close()

    except Exception as e:
        print(f"[{thread_name}] Error: {e}")

# --- SIMULATING HIGH CONCURRENCY ---
if __name__ == "__main__":
    print("--- Starting Flash Sale Simulation (Stock: 5, Users: 15) ---")
    
    threads = []
    # Simulate 15 users trying to buy tickets simultaneously at the exact same time
    for i in range(1, 16):
        t = threading.Thread(target=book_ticket, args=(i, f"User-{i}"))
        threads.append(t)

    # Start all threads together
    for t in threads:
        t.start()

    # Wait for all threads to finish
    for t in threads:
        t.join()

    print("--- Flash Sale Ended ---")