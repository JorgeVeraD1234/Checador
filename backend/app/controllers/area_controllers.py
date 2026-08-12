from app.database.db import db
from app.models.area_model import Area
from app.models.user_model import Usuario


def ccreate_area(data):
    nombre=data.get("nombre")
    descripcion=data.get("descripcion")

    if not nombre:
        return {"error":"Faltan datos"}

    if Area.query.filter_by(nombre=nombre).first():
        return {"error":"Ya existe un area con ese nombre"}

    area = Area(nombre=nombre, descripcion=descripcion)
    db.session.add(area)
    db.session.commit()
    return {"msg":"Area creada correctamente", "area":area.to_dict()}


def cupdate_area(area_id, data):
    area = Area.query.filter_by(id=area_id).first()

    if not area:
        return {"error": "Area no encontrada"}

    campos_mutables = [
        "nombre",
        "descripcion"
    ]

    for key, value in data.items():

        if key not in campos_mutables:
            return {
                "error": f"El campo {key} es inmutable"
            }

        elif key == "nombre":

            existe = Area.query.filter(
                Area.nombre == value,
                Area.id != area_id
            ).first()

            if existe:
                return {
                    "error": "Ya existe un area con ese nombre"
                }

            setattr(area, key, value)

        elif key == "descripcion":

            setattr(area, key, value)

    db.session.commit()

    return {
        "msg": "Area actualizada correctamente",
        "area": area.to_dict()
    }

def cget_areas():
    areas=Area.query.all()
    if not areas:
        return {"error":"No se encontraron areas"}

    return {"areas":[area.to_dict() for area in areas]}


def cget_area(area_id):
    area=Area.query.filter_by(id=area_id).first()
    if not area:
        return {"error":"Area no encontrada"}

    return {"area":area.to_dict()}



def cdelete_area(area_id):
    area = Area.query.filter_by(
        id=area_id
    ).first()

    if not area:
        return {
            "error": "Área no encontrada"
        }, 404

    # Buscar solamente usuarios ACTIVOS
    usuarios = Usuario.query.filter_by(
        area_id=area_id,
        activo=True
    ).all()

    # Si hay usuarios activos usando esta área,
    # no permitimos eliminarla.
    if usuarios:
        return {
            "error": "No se puede eliminar un área asignada a usuarios activos"
        }, 409

    try:
        db.session.delete(area)
        db.session.commit()

        return {
            "msg": "Área eliminada correctamente"
        }, 200

    except Exception as e:
        db.session.rollback()

        return {
            "error": "No se pudo eliminar el área",
            "detalle": str(e)
        }, 500