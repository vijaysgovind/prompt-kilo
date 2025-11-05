from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import get_db
from .models import Todo, PriorityEnum
from .schemas import TodoCreate, TodoOut, TodoUpdate
from .filters import apply_filters, default_order

router = APIRouter(prefix="/api", tags=["todos"])

@router.get("/todos")
def list_todos(
    q: Optional[str] = None,
    priority: Optional[PriorityEnum] = Query(default=None),
    completed: Optional[bool] = Query(default=None),
    due_before: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = select(Todo)
    # Normalize enum to raw value for filter helper
    priority_value = priority.value if isinstance(priority, PriorityEnum) else priority
    stmt = apply_filters(stmt, q, priority_value, completed, due_before)
    stmt = stmt.order_by(*default_order())
    items = db.execute(stmt).scalars().all()
    return {
        "items": [TodoOut.model_validate(it) for it in items],
        "total": len(items),
    }

@router.post("/todos", response_model=TodoOut, status_code=status.HTTP_201_CREATED)
def create_todo(payload: TodoCreate, db: Session = Depends(get_db)):
    todo = Todo(
        title=payload.title,
        description=payload.description,
        priority=PriorityEnum(payload.priority),
        due_date=payload.due_date,
        completed=payload.completed,
    )
    db.add(todo)
    db.flush()
    db.refresh(todo)
    return TodoOut.model_validate(todo)

@router.get("/todos/{todo_id}", response_model=TodoOut)
def get_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.get(Todo, todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return TodoOut.model_validate(todo)

@router.patch("/todos/{todo_id}", response_model=TodoOut)
def update_todo(todo_id: int, payload: TodoUpdate, db: Session = Depends(get_db)):
    todo = db.get(Todo, todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    data = payload.model_dump(exclude_unset=True)
    if "priority" in data and data["priority"] is not None:
        data["priority"] = PriorityEnum(data["priority"])
    for k, v in data.items():
        setattr(todo, k, v)
    db.flush()
    db.refresh(todo)
    return TodoOut.model_validate(todo)

@router.delete("/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.get(Todo, todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(todo)
    db.flush()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
