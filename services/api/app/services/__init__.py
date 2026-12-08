"""Application services that orchestrate use cases.

``AnalysisService`` coordinates validation, image storage, inference, expert
evaluation, and persistence. Services depend on repositories and integration
interfaces, never on a concrete provider SDK.
"""
