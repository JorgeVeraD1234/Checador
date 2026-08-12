from app.database.db import db
from app.models.asistencia_model import Asistencia
from app.models.user_model import Usuario
from app.models.enum import user_rol
from flask_jwt_extended import get_jwt_identity
from datetime import datetime, timedelta


def ccreate_asistencia(usuario_id):

    if not usuario_id:
        return {"error": "Falta el usuario"}

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {"error": "Usuario no encontrado"}

    fecha_actual = datetime.now().date()
    hora_entrada = datetime.now().time()

    asistencia_existente = Asistencia.query.filter_by(
        usuario_id=usuario_id,
        fecha=fecha_actual
    ).first()

    if asistencia_existente:
        return {
            "error": "El usuario ya tiene asistencia registrada hoy"
        }

    asistencia = Asistencia(
        usuario_id=usuario_id,
        fecha=fecha_actual,
        hora_entrada=hora_entrada,
        hora_salida=None
    )

    db.session.add(asistencia)
    db.session.commit()

    return {
        "msg": "Entrada registrada correctamente",
        "asistencia": asistencia.to_dict()
    }


def cregister_exit(asistencia_id):

    asistencia = Asistencia.query.filter_by(
        id=asistencia_id
    ).first()

    if not asistencia:
        return {"error": "Asistencia no encontrada"}

    if asistencia.fecha != datetime.now().date():
        return {
            "error": "La asistencia no corresponde al día actual"
        }

    if asistencia.hora_salida:
        return {
            "error": "La salida ya fue registrada"
        }

    asistencia.hora_salida = datetime.now().time()

    db.session.commit()

    return {
        "msg": "Salida registrada correctamente",
        "asistencia": asistencia.to_dict()
    }


def cregister_rostro_asistencia(usuario_id, confianza):

    if not usuario_id:
        return {"error": "Falta el usuario"}

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {"error": "Usuario no encontrado"}

    fecha_actual = datetime.now().date()
    hora_actual = datetime.now().time()

    asistencia_existente = Asistencia.query.filter_by(
        usuario_id=usuario_id,
        fecha=fecha_actual
    ).first()

    if not asistencia_existente:

        asistencia = Asistencia(
            usuario_id=usuario_id,
            fecha=fecha_actual,
            hora_entrada=hora_actual,
            hora_salida=None,
            confianza=confianza
        )

        db.session.add(asistencia)
        db.session.commit()

        return {
            "msg": "Entrada registrada correctamente",
            "tipo": "entrada",
            "asistencia": asistencia.to_dict()
        }

    if asistencia_existente.hora_salida is None:

        asistencia_existente.hora_salida = hora_actual

        db.session.commit()

        return {
            "msg": "Salida registrada correctamente",
            "tipo": "salida",
            "asistencia": asistencia_existente.to_dict()
        }

    return {
        "msg": "La entrada y salida ya fueron registradas hoy",
        "tipo": "completa",
        "asistencia": asistencia_existente.to_dict()
    }


def cupdate_asistencia(asistencia_id, data):

    asistencia = Asistencia.query.filter_by(
        id=asistencia_id
    ).first()

    if not asistencia:
        return {"error": "Asistencia no encontrada"}

    campos_mutables = [
        "hora_entrada",
        "hora_salida"
    ]

    for key, value in data.items():

        if key not in campos_mutables:
            return {
                "error": f"El campo {key} es inmutable"
            }

        setattr(asistencia, key, value)

    db.session.commit()

    return {
        "msg": "Asistencia actualizada correctamente",
        "asistencia": asistencia.to_dict()
    }


# =====================================================
# OBTENER ASISTENCIAS CON FILTRO
# SOLO ADMIN
# =====================================================

def cget_asistencias(periodo=None):

    usuario_actual_id = int(get_jwt_identity())

    usuario_actual = Usuario.query.filter_by(
        id=usuario_actual_id,
        activo=True
    ).first()

    if not usuario_actual:
        return {
            "error": "Usuario autenticado no encontrado"
        }

    if usuario_actual.rol != user_rol.ADMINISTRADOR:
        return {
            "error": "Solo los administradores pueden consultar todas las asistencias"
        }

    query = Asistencia.query

    hoy = datetime.now().date()

    if periodo == "semana":

        inicio = hoy - timedelta(days=hoy.weekday())
        fin = inicio + timedelta(days=6)

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo == "mes":

        inicio = hoy.replace(day=1)

        if hoy.month == 12:
            siguiente_mes = hoy.replace(
                year=hoy.year + 1,
                month=1,
                day=1
            )
        else:
            siguiente_mes = hoy.replace(
                month=hoy.month + 1,
                day=1
            )

        fin = siguiente_mes - timedelta(days=1)

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo == "ano":

        inicio = hoy.replace(
            month=1,
            day=1
        )

        fin = hoy.replace(
            month=12,
            day=31
        )

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo not in [None, "dia", "semana", "mes", "ano"]:

        return {
            "error": "Periodo inválido. Usa: dia, semana, mes o ano"
        }

    if periodo == "dia":

        query = query.filter(
            Asistencia.fecha == hoy
        )

    asistencias = query.order_by(
        Asistencia.fecha.desc()
    ).all()

    return {
        "periodo": periodo or "todos",
        "asistencias": [
            asistencia.to_dict()
            for asistencia in asistencias
        ]
    }


# =====================================================
# OBTENER UNA ASISTENCIA
# ADMIN O DUEÑO DE LA ASISTENCIA
# =====================================================

def cget_asistencia(asistencia_id):

    asistencia = Asistencia.query.filter_by(
        id=asistencia_id
    ).first()

    if not asistencia:
        return {
            "error": "Asistencia no encontrada"
        }

    usuario_actual_id = int(get_jwt_identity())

    usuario_actual = Usuario.query.filter_by(
        id=usuario_actual_id,
        activo=True
    ).first()

    if not usuario_actual:
        return {
            "error": "Usuario autenticado no encontrado"
        }

    if (
        usuario_actual.rol != user_rol.ADMINISTRADOR
        and asistencia.usuario_id != usuario_actual_id
    ):
        return {
            "error": "No tienes permiso para consultar esta asistencia"
        }

    return {
        "asistencia": asistencia.to_dict()
    }


# =====================================================
# HISTORIAL DE USUARIO CON FILTRO
# USUARIO SOLO PUEDE VERSE A SÍ MISMO
# ADMIN PUEDE VER CUALQUIER USUARIO
# =====================================================

def cget_asistencias_usuario(
    usuario_id,
    periodo=None
):

    usuario_actual_id = int(get_jwt_identity())

    usuario_actual = Usuario.query.filter_by(
        id=usuario_actual_id,
        activo=True
    ).first()

    if not usuario_actual:
        return {
            "error": "Usuario autenticado no encontrado"
        }

    if (
        usuario_actual.rol != user_rol.ADMINISTRADOR
        and usuario_id != usuario_actual_id
    ):
        return {
            "error": "No tienes permiso para consultar estas asistencias"
        }

    usuario = Usuario.query.filter_by(
        id=usuario_id
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    query = Asistencia.query.filter_by(
        usuario_id=usuario_id
    )

    hoy = datetime.now().date()

    if periodo == "semana":

        inicio = hoy - timedelta(days=hoy.weekday())
        fin = inicio + timedelta(days=6)

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo == "mes":

        inicio = hoy.replace(day=1)

        if hoy.month == 12:
            siguiente_mes = hoy.replace(
                year=hoy.year + 1,
                month=1,
                day=1
            )
        else:
            siguiente_mes = hoy.replace(
                month=hoy.month + 1,
                day=1
            )

        fin = siguiente_mes - timedelta(days=1)

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo == "ano":

        inicio = hoy.replace(
            month=1,
            day=1
        )

        fin = hoy.replace(
            month=12,
            day=31
        )

        query = query.filter(
            Asistencia.fecha >= inicio,
            Asistencia.fecha <= fin
        )

    elif periodo == "dia":

        query = query.filter(
            Asistencia.fecha == hoy
        )

    elif periodo not in [None, "dia", "semana", "mes", "ano"]:

        return {
            "error": "Periodo inválido. Usa: dia, semana, mes o ano"
        }

    asistencias = query.order_by(
        Asistencia.fecha.desc()
    ).all()

    return {
        "usuario_id": usuario_id,
        "periodo": periodo or "todos",
        "asistencias": [
            asistencia.to_dict()
            for asistencia in asistencias
        ]
    }


# =====================================================
# ELIMINAR
# =====================================================

def cdelete_asistencia(asistencia_id):

    asistencia = Asistencia.query.filter_by(
        id=asistencia_id
    ).first()

    if not asistencia:
        return {
            "error": "Asistencia no encontrada"
        }

    db.session.delete(asistencia)
    db.session.commit()

    return {
        "msg": "Asistencia eliminada correctamente"
    }
