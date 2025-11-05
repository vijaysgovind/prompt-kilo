from __future__ import annotations

from datetime import date, datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field, field_validator

class TodoBase(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    priority: Literal["High","Medium","Low"] = "Medium"
    due_date: Optional[date] = None
    completed: bool = False

    @field_validator("due_date")
    @classmethod
    def check_due_date_not_past(cls, v: Optional[date]) -> Optional[date]:
        from datetime import date as _date
        if v is not None and v < _date.today():
            raise ValueError("due_date cannot be before today")
        return v

class TodoCreate(TodoBase):
    pass

class TodoUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    priority: Optional[Literal["High","Medium","Low"]] = None
    due_date: Optional[date] = None
    completed: Optional[bool] = None

    @field_validator("due_date")
    @classmethod
    def check_due_date_not_past(cls, v: Optional[date]) -> Optional[date]:
        from datetime import date as _date
        if v is not None and v < _date.today():
            raise ValueError("due_date cannot be before today")
        return v

class TodoOut(TodoBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
