from app.database.db import db
from app.models.enum import user_rol
from sqlalchemy import Enum


class Usuario(db.Model):
    __tablename__ = "usuarios"

    id = db.Column(db.Integer, primary_key=True)
    nombre = db.Column(db.String(120), nullable=False)
    apellido = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    numero_empleado = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(255))
    rol = db.Column(Enum(user_rol), default=user_rol.USUARIO)
    activo = db.Column(db.Boolean, default=True)

    area_id = db.Column(
        db.Integer,
        db.ForeignKey("areas.id"),
        nullable=False
    )

    horario_id = db.Column(
        db.Integer,
        db.ForeignKey("horarios.id"),
        nullable=False
    )

    area = db.relationship(
        "Area",
        back_populates="usuarios"
    )

    horario = db.relationship(
        "Horario",
        back_populates="usuarios"
    )

    rostro = db.relationship(
        "Rostro",
        backref="usuario",
        uselist=False,
        cascade="all, delete-orphan"
    )

    asistencias = db.relationship(
        "Asistencia",
        backref="usuario",
        lazy=True,
        cascade="all, delete-orphan"
    )

    vacaciones = db.relationship(
        "Vacaciones",
        backref="usuario",
        lazy=True,
        cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "nombre": self.nombre,
            "apellido": self.apellido,
            "email": self.email,
            "numero_empleado": self.numero_empleado,
            "rol": self.rol.value if self.rol else None,
            "activo": self.activo,
            "area_id": self.area_id,
            "horario_id": self.horario_id,

            "area": {
                "id": self.area.id,
                "nombre": self.area.nombre,
                "descripcion": self.area.descripcion
            } if self.area else None,

            "horario": {
                "id": self.horario.id,
                "nombre": self.horario.nombre,
                "hora_entrada": (
                    self.horario.hora_entrada.strftime("%H:%M")
                    if self.horario.hora_entrada
                    else None
                ),
                "hora_salida": (
                    self.horario.hora_salida.strftime("%H:%M")
                    if self.horario.hora_salida
                    else None
                ),
                "tolerancia_minutos": self.horario.tolerancia_minutos
            } if self.horario else None
        }