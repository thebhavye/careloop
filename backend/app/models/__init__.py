"""ORM models. Importing this package registers every model on Base.metadata."""

from app.db.base import Base
from app.models.conversation import Conversation
from app.models.customer import Customer
from app.models.email_event import EmailEvent
from app.models.message import Message
from app.models.support_ticket import SupportTicket
from app.models.user import User
from app.models.knowledge_document import KnowledgeDocument
from app.models.knowledge_chunk import KnowledgeChunk

__all__ = [
    "Base",
    "Conversation",
    "Customer",
    "EmailEvent",
    "Message",
    "SupportTicket",
    "User",
    "KnowledgeDocument",
    "KnowledgeChunk",
]
