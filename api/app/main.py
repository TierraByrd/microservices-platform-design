from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid

app = FastAPI(title="Microservices API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Item(BaseModel):
    id: Optional[str] = None
    name: str
    description: str


_items: List[Item] = [
    Item(id="1", name="Widget A", description="A sturdy, reliable widget"),
    Item(id="2", name="Widget B", description="A lightweight widget for everyday use"),
]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/items", response_model=List[Item])
def list_items():
    return _items


@app.get("/api/items/{item_id}", response_model=Item)
def get_item(item_id: str):
    item = next((i for i in _items if i.id == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@app.post("/api/items", response_model=Item)
def create_item(item: Item):
    item.id = str(uuid.uuid4())
    _items.append(item)
    return item


@app.delete("/api/items/{item_id}", status_code=204)
def delete_item(item_id: str):
    global _items
    original_len = len(_items)
    _items = [i for i in _items if i.id != item_id]
    if len(_items) == original_len:
        raise HTTPException(status_code=404, detail="Item not found")
