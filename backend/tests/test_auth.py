def test_user_registration_success(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Developer", "email": "alice@example.com", "password": "password123"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True
    assert data["data"]["email"] == "alice@example.com"
    assert "password" not in data["data"]
    assert "password_hash" not in data["data"]

def test_user_registration_duplicate_email(client):
    client.post(
        "/api/auth/register",
        json={"name": "Alice Developer", "email": "alice2@example.com", "password": "password123"}
    )
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Duplicate", "email": "alice2@example.com", "password": "password456"}
    )
    assert response.status_code == 409
    assert response.json()["success"] is False

def test_user_registration_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Bad Email", "email": "not-an-email", "password": "password123"}
    )
    assert response.status_code == 422

def test_user_login_success(client):
    client.post(
        "/api/auth/register",
        json={"name": "Bob Tester", "email": "bob@example.com", "password": "password123"}
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert data["data"]["token_type"] == "bearer"
    assert data["data"]["user"]["email"] == "bob@example.com"

def test_user_login_incorrect_password(client):
    client.post(
        "/api/auth/register",
        json={"name": "Charlie", "email": "charlie@example.com", "password": "correctpassword"}
    )
    response = client.post(
        "/api/auth/login",
        json={"email": "charlie@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 401
    assert response.json()["success"] is False

def test_get_current_user_me(client):
    client.post(
        "/api/auth/register",
        json={"name": "Dave", "email": "dave@example.com", "password": "password123"}
    )
    login_res = client.post(
        "/api/auth/login",
        json={"email": "dave@example.com", "password": "password123"}
    )
    token = login_res.json()["data"]["access_token"]
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["data"]["email"] == "dave@example.com"

def test_unauthenticated_request_rejected(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 401

def test_invalid_token_rejected(client):
    response = client.get("/api/auth/me", headers={"Authorization": "Bearer invalid_garbage_token"})
    assert response.status_code == 401
