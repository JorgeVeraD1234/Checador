from app.database.db import db
from app.models.enum import vacaciones_estado
from sqlalchemy import Enum


class Vacaciones(db.Model):
    __tablename__ = "vacaciones"

    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuarios.id"), nullable=False)
    fecha_inicio = db.Column(db.Date, nullable=False)
    fecha_fin = db.Column(db.Date, nullable=False)
    motivo = db.Column(db.String(1000))
    estado = db.Column(Enum(vacaciones_estado), default=vacaciones_estado.PENDIENTE)


    def to_dict(self):
        vacaciones = {
            "id": self.id,
            "usuario_id": self.usuario_id,
            "fecha_inicio": self.fecha_inicio.isoformat(),
            "fecha_fin": self.fecha_fin.isoformat(),
            "motivo": self.motivo,
            "estado": self.estado.value
        }

        return vacaciones