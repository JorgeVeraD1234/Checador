from app.database.db import db
from app.models.horario_model import Horario
from app.models.user_model import Usuario
from datetime import datetime

def ccreate_horario(data):
    nombre = data.get("nombre")
    hora_entrada = data.get("hora_entrada")
    hora_salida = data.get("hora_salida")
    tolerancia_minutos = data.get("tolerancia_minutos")

    if not nombre or not hora_entrada or not hora_salida:
        return {"error": "Faltan datos"}

    if Horario.query.filter_by(nombre=nombre).first():
        return {"error": "Ya existe un horario con ese nombre"}

    try:
        hora_entrada = datetime.strptime(
            hora_entrada,
            "%H:%M"
        ).time()

        hora_salida = datetime.strptime(
            hora_salida,
            "%H:%M"
        ).time()

    except ValueError:
        return {
            "error": "Las horas deben tener formato HH:MM"
        }

    horario = Horario(
        nombre=nombre,
        hora_entrada=hora_entrada,
        hora_salida=hora_salida,
        tolerancia_minutos=tolerancia_minutos
    )

    db.session.add(horario)
    db.session.commit()

    return {
        "msg": "Horario creado correctamente",
        "horario": horario.to_dict()
    }


from datetime import datetime


def cupdate_horario(horario_id, data):
    horario = Horario.query.filter_by(id=horario_id).first()

    if not horario:
        return {"error": "Horario no encontrado"}

    campos_mutables = [
        "nombre",
        "hora_entrada",
        "hora_salida",
        "tolerancia_minutos"
    ]

    for key, value in data.items():

        if key not in campos_mutables:
            return {
                "error": f"El campo {key} es inmutable"
            }

        if key == "nombre":

            existe = Horario.query.filter(
                Horario.nombre == value,
                Horario.id != horario_id
            ).first()

            if existe:
                return {
                    "error": "Ya existe un horario con ese nombre"
                }

            setattr(horario, key, value)

        elif key in ["hora_entrada", "hora_salida"]:

            try:
                hora = datetime.strptime(
                    value,
                    "%H:%M"
                ).time()

                setattr(horario, key, hora)

            except ValueError:
                return {
                    "error": "Las horas deben tener formato HH:MM"
                }

        else:
            setattr(horario, key, value)

    db.session.commit()

    return {
        "msg": "Horario actualizado correctamente",
        "horario": horario.to_dict()
    }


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
    horario = Horario.query.filter_by(
        id=horario_id
    ).first()

    if not horario:
        return {
            "error": "Horario no encontrado"
        }, 404

    # Buscar solamente usuarios ACTIVOS
    usuarios = Usuario.query.filter_by(
        horario_id=horario_id,
        activo=True
    ).all()

    # Si hay usuarios activos usando este horario,
    # no permitimos eliminarlo.
    if usuarios:
        return {
            "error": "No se puede eliminar un horario asignado a usuarios activos"
        }, 409

    try:
        db.session.delete(horario)
        db.session.commit()

        return {
            "msg": "Horario eliminado correctamente"
        }, 200

    except Exception as e:
        db.session.rollback()

        return {
            "error": "No se pudo eliminar el horario",
            "detalle": str(e)
        }, 500








