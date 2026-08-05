from app.database.db import db
from app.models.vacaciones_model import Vacaciones
from app.models.user_model import Usuario
from app.models.enum import vacaciones_estado


def ccreate_vacaciones(data):
    user_id=data.get("usuario_id")
    fecha_inicio=data.get("fecha_inicio")
    fecha_fin=data.get("fecha_fin")
    motivo=data.get("motivo") or "Sin especificar"
    estado=vacaciones_estado.PENDIENTE

    if not user_id or not fecha_inicio or not fecha_fin:
        return {"error":"Faltan datos"}

    usuario=Usuario.query.filter_by(id=user_id, activo=True).first()

    if not usuario:
        return {"error":"Usuario no encontrado"}

    vacaciones=Vacaciones(
        usuario_id=user_id,
        fecha_inicio=fecha_inicio,
        fecha_fin=fecha_fin,
        motivo=motivo,
        estado=estado
    )

    db.session.add(vacaciones)
    db.session.commit()

    return {"msg":"Vacaciones registradas correctamente", "vacacion":vacaciones.to_dict()}


def cupdate_vacaciones(vacacion_id, data):
    vacacion=Vacaciones.query.filter_by(id=vacacion_id).first()

    if not vacacion:
        return {"error":"Vacacion no encontrada"}

    campos_mutables=[
        "fecha_inicio",
        "fecha_fin",
        "motivo",
        "estado"
    ]

    for key,value in data.items():
        if key not in campos_mutables:
            return {"error":f"El campo {key} es inmutable"}
        elif key=="estado":
            if value not in [estado.value for estado in vacaciones_estado]:
                return {"error":"Estado no valido"}
            setattr(vacacion,key,vacaciones_estado(value))
        else:
            setattr(vacacion,key,value)
            
    db.session.commit()
    return {"msg":"Vacacion actualizada", "vacacion":vacacion.to_dict()}


def cget_vacaciones():
    vacaciones=Vacaciones.query.all()

    if not vacaciones:
        return {"error":"No se encontraron vacaciones"}

    return {"vacaciones":[vacacion.to_dict() for vacacion in vacaciones]}


def cget_vacacion(vacacion_id):
    vacaciones=Vacaciones.query.filter_by(id=vacacion_id).first()

    if not vacaciones:
        return {"error":"vacaciones no encontrada"}

    return {"vacaciones":vacaciones.to_dict()}


def cget_vacaciones_usuario(usuario_id):
    usuario=Usuario.query.filter_by(id=usuario_id,activo=True).first()

    if not usuario:
        return {"error":"Usuario no encontrado"}

    vacaciones=Vacaciones.query.filter_by(usuario_id=usuario_id).all()

    if not vacaciones:
        return {"error":"El usuario no tiene vacaciones registradas"}

    return {"vacaciones":[vacacion.to_dict() for vacacion in vacaciones]}


def cdelete_vacaciones(vacacion_id):
    vacaciones=Vacaciones.query.filter_by(id=vacacion_id).first()

    if not vacaciones:
        return {"error":"Vacaciones no encontrada"}

    db.session.delete(vacaciones)
    db.session.commit()
    return {"msg":"vacaciones eliminada correctamente"}