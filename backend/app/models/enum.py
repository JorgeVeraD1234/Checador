from enum import Enum


class user_rol(Enum):
    ADMINISTRADOR = "Administrador"
    USUARIO = "Usuario"


class vacaciones_estado(Enum):
    PENDIENTE = "PENDIENTE"
    APROBADA = "APROBADA"
    RECHAZADA = "RECHAZADA"