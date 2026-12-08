"""PostgreSQL access: SQLAlchemy engine, session factory, and declarative base.

Only repositories use sessions from here. Routes and services never open a
session or touch ORM models directly. See ADR 0002 (Milestone 5).
"""
