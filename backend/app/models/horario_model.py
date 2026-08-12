from app.database.db import db


class Horario(db.Model):
    __tablename__ = "horarios"

    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(120), nullable=False)
    hora_entrada = db.Column(db.Time, nullable=False)
    hora_salida = db.Column(db.Time, nullable=False)
    tolerancia_minutos = db.Column(db.Integer, default=10)

    usuarios = db.relationship(
        "Usuario",
        back_populates="horario",
        lazy=True
    )

    def to_dict(self):
        return {
            "id": self.id,
            "nombre": self.nombre,
            "hora_entrada": (
                self.hora_entrada.strftime("%H:%M:%S")
                if self.hora_entrada else None
            ),
            "hora_salida": (
                self.hora_salida.strftime("%H:%M:%S")
                if self.hora_salida else None
            ),
            "tolerancia_minutos": self.tolerancia_minutos
        }