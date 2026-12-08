"""Persistence boundary between application services and the database.

Each repository takes a session, filters every user-owned query by the
verified user ID, and returns domain data rather than leaking query details.
"""
