import pytest
from fastapi.testclient import TestClient
from app.main import app, _items

client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_items():
    from app import main
    main._items = [
        main.Item(id="1", name="Widget A", description="A sturdy, reliable widget"),
        main.Item(id="2", name="Widget B", description="A lightweight widget for everyday use"),
    ]
    yield


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_list_items():
    response = client.get("/api/items")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) == 2


def test_get_item():
    response = client.get("/api/items/1")
    assert response.status_code == 200
    assert response.json()["name"] == "Widget A"


def test_get_item_not_found():
    response = client.get("/api/items/nonexistent")
    assert response.status_code == 404


def test_create_item():
    payload = {"name": "New Widget", "description": "Brand new"}
    response = client.post("/api/items", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "New Widget"
    assert data["id"] is not None


def test_delete_item():
    response = client.delete("/api/items/1")
    assert response.status_code == 204
    assert client.get("/api/items/1").status_code == 404


def test_delete_item_not_found():
    response = client.delete("/api/items/nonexistent")
    assert response.status_code == 404
