"""Cross-cutting API infrastructure: typed settings, security, logging, errors.

Settings (database URL, storage bucket, credentials source) are read here once
from the environment and injected elsewhere with FastAPI ``Depends``. Nothing
in this package imports routes, services, or repositories.
"""
