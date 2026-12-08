"""Private object storage for lesion images (Supabase Storage, ADR 0002).

Responsibilities: put and delete objects by key, and issue short-lived signed
read URLs after the caller has passed an ownership check. Buckets stay private:
never create public objects or public URLs here. This is the only code that
talks to the storage provider.
"""
