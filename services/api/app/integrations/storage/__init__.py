"""Private object storage for lesion images (Google Cloud Storage, ADR 0002).

Responsibilities: put and delete objects by key, and issue short-lived signed
read URLs after the caller has passed an ownership check. Buckets stay private:
never create public objects or public URLs here.
"""
