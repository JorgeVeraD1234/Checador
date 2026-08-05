from app.database.db import db
from datetime import date, datetime

class Asistencia(db.Model):
    __tablename__ = "asistencias"

    id = db.Column(db.Integer, primary_key=True)
    usuario_id = db.Column(db.Integer, db.ForeignKey("usuarios.id"), nullable=False)
    fecha = db.Column(db.Date, default=date.today, nullable=False)
    hora_entrada = db.Column(db.Time, default=datetime.now().time, nullable=False)
    hora_salida = db.Column(db.Time)
    confianza = db.Column(db.Float)


    def to_dict(self):
        asistencia = {
            "id": self.id,
            "usuario_id": self.usuario_id,
            "fecha": self.fecha.isoformat() if self.fecha else None,
            "hora_entrada": self.hora_entrada.strftime("%H:%M:%S") if self.hora_entrada else None,
            "hora_salida": self.hora_salida.strftime("%H:%M:%S") if self.hora_salida else None,
            "confianza": self.confianza
        }

        return asistencia