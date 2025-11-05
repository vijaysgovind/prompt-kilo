from __future__ import annotations

from datetime import date as _date
from typing import Optional
from sqlalchemy import or_, case
from sqlalchemy.sql import Select

from .models import Todo, PriorityEnum

def apply_filters(stmt: Select, q: Optional[str], priority: Optional[str], completed: Optional[bool], due_before: Optional[_date]) -> Select:
    if q:
        ilike = f"%{q}%"
        stmt = stmt.where(or_(Todo.title.ilike(ilike), Todo.description.ilike(ilike)))
    if priority:
        stmt = stmt.where(Todo.priority == PriorityEnum(priority))
    if completed is not None:
        stmt = stmt.where(Todo.completed == completed)
    if due_before is not None:
        stmt = stmt.where(Todo.due_date.is_not(None)).where(Todo.due_date <= due_before)
    return stmt

def default_order():
    return [
        Todo.completed.asc(),  # incomplete first
        case(
            (Todo.priority == PriorityEnum.High, 3),
            (Todo.priority == PriorityEnum.Medium, 2),
            else_=1
        ).desc(),
        case((Todo.due_date.is_(None), 1), else_=0).asc(),
        Todo.due_date.asc(),
        Todo.created_at.asc(),
        Todo.updated_at.desc(),
    ]
