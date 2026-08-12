from app.database.db import db
from datetime import datetime
from sqlalchemy import JSON


class Rostro(db.Model):
    __tablename__ = "rostros"

    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(
        db.Integer,
        db.ForeignKey("usuarios.id"),
        unique=True,
        nullable=False
    )
    imagen_path = db.Column(db.String(255), nullable=False)
    embedding = db.Column(JSON, nullable=False)
    fecha_registro = db.Column(db.DateTime, default=datetime.now)

    def to_dict(self):
        rostro = {
            "id": self.id,
            "usuario_id": self.usuario_id,
            "imagen_path": self.imagen_path,
            "embedding": self.embedding,
            "fecha_registro": self.fecha_registro.isoformat() if self.fecha_registro else None
        }

        return rostro