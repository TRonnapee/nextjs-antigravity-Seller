import requests

BASE_URL = "http://127.0.0.1:8000/api"

def test_signup():
    print("Testing Signup...")
    payload = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "password123",
        "phone": "0812345678"
    }
    try:
        response = requests.post(f"{BASE_URL}/auth/signup", json=payload)
        print(f"Status: {response.status_code}")
        try:
            print(f"Response: {response.json()}")
        except:
            print(f"Raw Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

def test_signin():
    print("\nTesting Signin...")
    payload = {
        "email": "test@example.com",
        "password": "password123"
    }
    try:
        response = requests.post(f"{BASE_URL}/auth/signin", json=payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_signup()
    test_signin()
