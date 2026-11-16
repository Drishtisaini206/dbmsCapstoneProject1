import concurrent.futures
import requests

URL = "http://127.0.0.1:5000/buy-ticket"

def send_request(user_id):
    try:
        response = requests.post(URL, json={"user_id": user_id})
        return user_id, response.status_code, response.json()
    except Exception as e:
        return user_id, 500, {"error": str(e)}

def run_load_test():
    print("--- Starting HTTP Concurrency Load Test (15 Users, 5 Tickets) ---")
    
    # We will simulate users 1 through 15 trying to buy tickets simultaneously
    users = list(range(1, 16))
    
    # Use ThreadPoolExecutor to send requests concurrently
    with concurrent.futures.ThreadPoolExecutor(max_workers=15) as executor:
        futures = [executor.submit(send_request, uid) for uid in users]
        
        for future in concurrent.futures.as_completed(futures):
            user_id, status_code, data = future.result()
            if status_code == 200:
                print(f"SUCCESS: [User-{user_id}] -> {data['message']}")
            else:
                print(f"CONFLICT/FAILED: [User-{user_id}] ({status_code}) -> {data.get('message', data)}")

    print("--- HTTP Load Test Ended ---")

if __name__ == "__main__":
    run_load_test()