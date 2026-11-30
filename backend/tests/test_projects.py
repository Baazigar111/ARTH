def get_token(client, email, name="Test User"):
    client.post("/api/auth/register", json={"name": name, "email": email, "password": "password123"})
    res = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    return res.json()["data"]["access_token"]

def test_project_crud_and_pbac(client):
    owner_token = get_token(client, "proj_owner@example.com", "Project Owner")
    member_token = get_token(client, "proj_member@example.com", "Project Member")
    outsider_token = get_token(client, "proj_outsider@example.com", "Outsider")

    owner_headers = {"Authorization": f"Bearer {owner_token}"}
    member_headers = {"Authorization": f"Bearer {member_token}"}
    outsider_headers = {"Authorization": f"Bearer {outsider_token}"}

    create_res = client.post(
        "/api/projects",
        json={"name": "Alpha Platform", "description": "Flagship product"},
        headers=owner_headers
    )
    assert create_res.status_code == 201
    project_id = create_res.json()["data"]["id"]

    add_mem_res = client.post(
        f"/api/projects/{project_id}/members",
        json={"email": "proj_member@example.com"},
        headers=owner_headers
    )
    assert add_mem_res.status_code == 201

    view_owner = client.get(f"/api/projects/{project_id}", headers=owner_headers)
    assert view_owner.status_code == 200

    view_member = client.get(f"/api/projects/{project_id}", headers=member_headers)
    assert view_member.status_code == 200

    view_outsider = client.get(f"/api/projects/{project_id}", headers=outsider_headers)
    assert view_outsider.status_code == 403

    update_owner = client.put(
        f"/api/projects/{project_id}",
        json={"name": "Alpha Platform Updated", "description": "Updated"},
        headers=owner_headers
    )
    assert update_owner.status_code == 200
    assert update_owner.json()["data"]["name"] == "Alpha Platform Updated"

    update_member = client.put(
        f"/api/projects/{project_id}",
        json={"name": "Member Hack", "description": "Hacked"},
        headers=member_headers
    )
    assert update_member.status_code == 403

    non_owner_add = client.post(
        f"/api/projects/{project_id}/members",
        json={"email": "proj_outsider@example.com"},
        headers=member_headers
    )
    assert non_owner_add.status_code == 403

    del_member = client.delete(f"/api/projects/{project_id}", headers=member_headers)
    assert del_member.status_code == 403

    del_outsider = client.delete(f"/api/projects/{project_id}", headers=outsider_headers)
    assert del_outsider.status_code == 403

    del_owner = client.delete(f"/api/projects/{project_id}", headers=owner_headers)
    assert del_owner.status_code == 200

    view_after_del = client.get(f"/api/projects/{project_id}", headers=owner_headers)
    assert view_after_del.status_code == 404
