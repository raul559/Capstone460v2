"""SQLAlchemy persistence models (user, analysis, intake, prediction, ...).

These are storage shapes, not API contracts: map them to Pydantic schemas in
``app/schemas`` before returning anything to the mobile app. Images are not
stored here; an analysis row holds only the object key, MIME type, and checksum.
"""
