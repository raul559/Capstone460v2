"""Adapters for external providers: identity, object storage, and the assistant.

Provider SDKs are imported only inside these adapters, so the rest of the API
can be tested with fakes and a provider can be swapped without touching
services or routes.
"""
