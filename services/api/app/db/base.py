from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Declarative base for ORM models; all tables are in the private `app` schema."""

    metadata = MetaData(schema="app")
