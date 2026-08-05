from app.database.db import db
from app.models.horario_model import Horario
from app.models.user_model import Usuario


def ccreate_horario(data):
    nombre=data.get("nombre")
    hora_entrada=data.get("hora_entrada")
    hora_salida=data.get("hora_salida")
    tolerancia_minutos=data.get("tolerancia_minutos")

    if not nombre or not hora_entrada or not hora_salida or not tolerancia_minutos:
        return {"error":"Faltan datos"}

    if Horario.query.filter_by(nombre=nombre).first():
        return {"error":"Ya existe un horario con ese nombre"}

    horario=Horario(nombre=nombre,hora_entrada=hora_entrada, hora_salida=hora_salida, tolerancia_minutos=tolerancia_minutos)
    db.session.add(horario)
    db.session.commit()
    return {"msg":"Horario creado correctamente", "horario":horario.to_dict()}



def cupdate_horario(horario_id,data):
    horario=Horario.query.filter_by(id=horario_id).first()
    if not horario:
        return {"error":"Horario no encontrado"}

    campos_mutables=[
        "nombre",
        "hora_entrada",
        "hora_salida",
        "tolerancia_minutos"
    ]

    for key,value in data.items():
        if key not in campos_mutables:
            return {"error":f"El campo {key} es inmutable"}
        elif key=="nombre":
            existe=Horario.query.filter(Horario.nombre==value, Horario.id!=horario_id).first()
            if existe:
                return {"error":"Ya existe un horario con ese nombre"}
            setattr(horario, key, value)
        else:
            setattr(horario, key, value)

    db.session.commit()
    return {"msg":"Horario actualizado correctamente", "horario":horario.to_dict()}



def cget_horarios():
    horarios = Horario.query.all()
    if not horarios:
        return {"error":"No se encontraron horarios"}

    return {"horarios":[horario.to_dict() for horario in horarios]}



def cget_horario(horario_id):
    horario=Horario.query.filter_by(id=horario_id ).first()
    if not horario:
        return {"error":"Horario no encontrado" }

    return {"horario":horario.to_dict()}



def cdelete_horario(horario_id):
    horario=Horario.query.filter_by(id=horario_id).first()
    if not horario:
        return {"error":"Horario no encontrado"}

    usuarios=Usuario.query.filter_by(horario_id=horario_id).all()
    if usuarios:
        return {"error":"No se puede eliminar un horario asignado a usuarios"}

    db.session.delete(horario)
    db.session.commit()
    return {"msg":"Horario eliminado correctamente"}












