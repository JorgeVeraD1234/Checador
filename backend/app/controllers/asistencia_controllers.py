from app.database.db import db
from app.models.asistencia_model import Asistencia
from app.models.user_model import Usuario
from datetime import datetime


def ccreate_asistencia(data):
    usuario_id=data.get("usuario_id")
    hora_entrada=data.get("hora_entrada")
    
    if not usuario_id or not hora_entrada:
        return {"error":"Faltan datos"}

    usuario = Usuario.query.filter_by(id=usuario_id, activo=True).first()
    if not usuario:
        return {"error":"Usuario no encontrado"}

    
    fecha_actual=datetime.now().date()
    asistencia_existente=Asistencia.query.filter_by(usuario_id=usuario_id,fecha=fecha_actual).first()
    if asistencia_existente:
        return {"error":"El usuario ya tiene asistencia registrada hoy"}

    asistencia=Asistencia(usuario_id=usuario_id, fecha=fecha_actual, hora_entrada=hora_entrada, hora_salida=None)
    db.session.add(asistencia)
    db.session.commit()
    return {"msg":"Entrada registrada correctamente","asistencia":asistencia.to_dict()}



def cregister_exit(data):
    usuario_id=data.get("usuario_id")
    hora_salida=data.get("hora_salida")

    if not usuario_id or not hora_salida:
        return {"error":"Faltan datos"}

    usuario=Usuario.query.filter_by(id=usuario_id, activo=True).first()
    if not usuario:
        return {"error":"Usuario no encontrado"}

    fecha_actual=datetime.now().date()
    asistencia=Asistencia.query.filter_by( usuario_id=usuario_id,fecha=fecha_actual).first()
    if not asistencia:
        return {"error":"No existe una entrada registrada hoy"}

    if asistencia.hora_salida:
        return {"error":"La salida ya fue registrada"}

    asistencia.hora_salida=hora_salida
    db.session.commit()
    return {"msg":"Salida registrada correctamente", "asistencia":asistencia.to_dict()}



def cupdate_asistencia(asistencia_id, data):
    asistencia=Asistencia.query.filter_by(id=asistencia_id).first() 
    if not asistencia:
        return {"error":"Asistencia no encontrada"}

    campos_mutables=[
        "hora_entrada",
        "hora_salida"
    ]

    for key,value in data.items():
        if key not in campos_mutables:
            return {"error":f"El campo {key} es inmutable"}

        setattr(asistencia, key, value)

    db.session.commit()
    return {"msg":"Asistencia actualizada correctamente", "asistencia":asistencia.to_dict()}



def cget_asistencias():
    asistencias=Asistencia.query.all()

    if not asistencias:
        return { "error":"No se encontraron asistencias"}

    return {"asistencias":[asistencia.to_dict() for asistencia in asistencias]}



def cget_asistencia(asistencia_id):
    asistencia=Asistencia.query.filter_by(id=asistencia_id).first()

    if not asistencia:
        return {"error":"Asistencia no encontrada"}

    return {"asistencia":asistencia.to_dict()}



def cget_asistencias_usuario(usuario_id):
    usuario=Usuario.query.filter_by(id=usuario_id).first()
    if not usuario:
        return {"error":"Usuario no encontrado"}

    asistencias=Asistencia.query.filter_by(usuario_id=usuario_id).all()
    if not asistencias:
        return {"error":"El usuario no tiene asistencias registradas"}

    return {"asistencias":[asistencia.to_dict() for asistencia in asistencias]}



def cdelete_asistencia(asistencia_id):
    asistencia=Asistencia.query.filter_by(id=asistencia_id).first()

    if not asistencia:
        return {"error":"Asistencia no encontrada"}

    db.session.delete(asistencia)
    db.session.commit()
    return { "msg":"Asistencia eliminada correctamente"}