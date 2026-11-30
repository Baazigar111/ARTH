def get_token_and_user(client, email, name="Task User"):
    reg_res = client.post("/api/auth/register", json={"name": name, "email": email, "password": "password123"})
    user_id = reg_res.json()["data"]["id"]
    login_res = client.post("/api/auth/login", json={"email": email, "password": "password123"})
    token = login_res.json()["data"]["access_token"]
    return token, user_id

def test_tasks_crud_and_pbac_policies(client):
    owner_token, owner_id = get_token_and_user(client, "task_owner@example.com", "Task Owner")
    member_token, member_id = get_token_and_user(client, "task_member@example.com", "Task Member")
    outsider_token, outsider_id = get_token_and_user(client, "task_outsider@example.com", "Task Outsider")

    owner_h = {"Authorization": f"Bearer {owner_token}"}
    member_h = {"Authorization": f"Bearer {member_token}"}
    outsider_h = {"Authorization": f"Bearer {outsider_token}"}

    proj_res = client.post("/api/projects", json={"name": "Task Test Project"}, headers=owner_h)
    project_id = proj_res.json()["data"]["id"]
    client.post(f"/api/projects/{project_id}/members", json={"email": "task_member@example.com"}, headers=owner_h)

    create_outsider = client.post(
        f"/api/projects/{project_id}/tasks",
        json={"title": "Unauthorized Task", "description": "Desc"},
        headers=outsider_h
    )
    assert create_outsider.status_code == 403

    create_member = client.post(
        f"/api/projects/{project_id}/tasks",
        json={"title": "Member Created Task", "description": "Valid desc", "priority": "High"},
        headers=member_h
    )
    assert create_member.status_code == 201
    task_id = create_member.json()["data"]["id"]

    view_member = client.get(f"/api/tasks/{task_id}", headers=member_h)
    assert view_member.status_code == 200

    view_outsider = client.get(f"/api/tasks/{task_id}", headers=outsider_h)
    assert view_outsider.status_code == 403

    update_outsider = client.put(
        f"/api/tasks/{task_id}",
        json={"title": "Outsider Edit Attempt"},
        headers=outsider_h
    )
    assert update_outsider.status_code == 403

    update_creator = client.put(
        f"/api/tasks/{task_id}",
        json={"title": "Creator Updated Title", "assignee_id": member_id},
        headers=member_h
    )
    assert update_creator.status_code == 200
    assert update_creator.json()["data"]["title"] == "Creator Updated Title"

    complete_fail_no_assignee = client.post(
        f"/api/projects/{project_id}/tasks",
        json={"title": "Unassigned Task", "description": "Desc"},
        headers=owner_h
    )
    unassigned_task_id = complete_fail_no_assignee.json()["data"]["id"]

    fail_complete = client.put(
        f"/api/tasks/{unassigned_task_id}",
        json={"status": "Completed"},
        headers=owner_h
    )
    assert fail_complete.status_code == 400

    complete_success = client.put(
        f"/api/tasks/{task_id}",
        json={"status": "Completed"},
        headers=member_h
    )
    assert complete_success.status_code == 200
    assert complete_success.json()["data"]["status"] == "Completed"

    delete_in_progress = client.delete(f"/api/tasks/{task_id}", headers=owner_h)
    assert delete_in_progress.status_code == 403

    todo_task_res = client.post(
        f"/api/projects/{project_id}/tasks",
        json={"title": "Deletable Todo Task", "description": "Will be deleted"},
        headers=member_h
    )
    todo_task_id = todo_task_res.json()["data"]["id"]

    del_by_member = client.delete(f"/api/tasks/{todo_task_id}", headers=member_h)
    assert del_by_member.status_code == 403

    del_by_owner = client.delete(f"/api/tasks/{todo_task_id}", headers=owner_h)
    assert del_by_owner.status_code == 200

def test_tasks_search_filter_pagination(client):
    token, _ = get_token_and_user(client, "search_user@example.com", "Search User")
    headers = {"Authorization": f"Bearer {token}"}

    p = client.post("/api/projects", json={"name": "Search Project"}, headers=headers).json()["data"]

    for i in range(12):
        client.post(
            f"/api/projects/{p['id']}/tasks",
            json={
                "title": f"Feature item {i}",
                "description": "Critical performance requirement" if i % 2 == 0 else "Normal update",
                "priority": "High" if i % 3 == 0 else "Low"
            },
            headers=headers
        )

    search_res = client.get("/api/tasks?search=performance", headers=headers)
    assert search_res.status_code == 200
    assert search_res.json()["data"]["total"] == 6

    filter_res = client.get("/api/tasks?priority=High", headers=headers)
    assert filter_res.status_code == 200
    assert filter_res.json()["data"]["total"] == 4

    paged_res = client.get("/api/tasks?page=1&limit=5", headers=headers)
    assert paged_res.status_code == 200
    assert len(paged_res.json()["data"]["items"]) == 5
    assert paged_res.json()["data"]["total"] == 12
    assert paged_res.json()["data"]["total_pages"] == 3

def test_dashboard_statistics(client):
    token, _ = get_token_and_user(client, "dash_user@example.com", "Dash User")
    headers = {"Authorization": f"Bearer {token}"}

    res = client.get("/api/dashboard/stats", headers=headers)
    assert res.status_code == 200
    stats = res.json()["data"]
    assert "total_projects" in stats
    assert "active_projects" in stats
    assert "total_tasks" in stats
    assert "completed_tasks" in stats
    assert "pending_tasks" in stats
