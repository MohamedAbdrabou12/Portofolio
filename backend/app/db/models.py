"""Model registry: import every module's models so Base.metadata is complete.

Alembic and the test suite import this module. Add new model modules here.
"""

from __future__ import annotations

from app.modules.admin.models import AdminNote, AdminUser
from app.modules.contact.models import Submission
from app.modules.notifications.models import Notification
from app.modules.portfolio.models import ContentDocument
from app.modules.projects.models import ProjectRecord

__all__ = [
    "AdminNote",
    "AdminUser",
    "ContentDocument",
    "Notification",
    "ProjectRecord",
    "Submission",
]
