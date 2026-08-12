from app.database.db import db
from app.models.vacaciones_model import Vacaciones
from app.models.user_model import Usuario
from app.models.enum import vacaciones_estado
from flask_jwt_extended import get_jwt_identity
from datetime import datetime


# ============================================================
# AUXILIAR
# ============================================================

def convertir_fecha(fecha):
    """
    Convierte una fecha YYYY-MM-DD a objeto date.
    """

    if not fecha:
        return None

    if hasattr(fecha, "year"):
        return fecha

    try:
        return datetime.strptime(
            fecha,
            "%Y-%m-%d"
        ).date()

    except (ValueError, TypeError):
        return None


# ============================================================
# CREAR VACACIONES
# POST /vacaciones/create
# ============================================================

def ccreate_vacaciones(data):

    if not data:
        return {
            "error": "Faltan datos"
        }

    usuario_id = data.get("usuario_id")
    fecha_inicio = data.get("fecha_inicio")
    fecha_fin = data.get("fecha_fin")
    motivo = data.get("motivo") or "Sin especificar"

    # --------------------------------------------------------
    # VALIDAR DATOS
    # --------------------------------------------------------

    if not usuario_id or not fecha_inicio or not fecha_fin:
        return {
            "error": "Faltan datos"
        }

    # --------------------------------------------------------
    # VALIDAR USUARIO
    # --------------------------------------------------------

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    # --------------------------------------------------------
    # CONVERTIR FECHAS
    # --------------------------------------------------------

    fecha_inicio_obj = convertir_fecha(fecha_inicio)
    fecha_fin_obj = convertir_fecha(fecha_fin)

    if not fecha_inicio_obj or not fecha_fin_obj:
        return {
            "error": "Formato de fecha inválido. Use YYYY-MM-DD"
        }

    # --------------------------------------------------------
    # VALIDAR RANGO
    # --------------------------------------------------------

    if fecha_fin_obj < fecha_inicio_obj:
        return {
            "error": "La fecha de fin no puede ser anterior a la fecha de inicio"
        }

    # --------------------------------------------------------
    # ESTADO INICIAL
    # --------------------------------------------------------

    estado = vacaciones_estado.PENDIENTE

    # --------------------------------------------------------
    # CREAR
    # --------------------------------------------------------

    vacaciones = Vacaciones(
        usuario_id=usuario_id,
        fecha_inicio=fecha_inicio_obj,
        fecha_fin=fecha_fin_obj,
        motivo=motivo,
        estado=estado
    )

    try:

        db.session.add(vacaciones)
        db.session.commit()

    except Exception as e:

        db.session.rollback()

        return {
            "error": f"No se pudieron registrar las vacaciones: {str(e)}"
        }

    return {
        "msg": "Vacaciones registradas correctamente",
        "vacacion": vacaciones.to_dict()
    }


# ============================================================
# OBTENER TODAS
# GET /vacaciones/
# ============================================================

def cget_vacaciones():

    vacaciones = Vacaciones.query.all()

    return {
        "vacaciones": [
            vacacion.to_dict()
            for vacacion in vacaciones
        ]
    }


# ============================================================
# OBTENER UNA
# GET /vacaciones/get/<vacacion_id>
# ============================================================

def cget_vacacion(vacacion_id):

    vacacion = Vacaciones.query.filter_by(
        id=vacacion_id
    ).first()

    if not vacacion:
        return {
            "error": "Vacación no encontrada"
        }

    return {
        "vacacion": vacacion.to_dict()
    }


# ============================================================
# OBTENER VACACIONES DE UN USUARIO
# GET /vacaciones/usuario/<usuario_id>
# ============================================================

def cget_vacaciones_usuario(usuario_id):

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    vacaciones = Vacaciones.query.filter_by(
        usuario_id=usuario_id
    ).all()

    return {
        "vacaciones": [
            vacacion.to_dict()
            for vacacion in vacaciones
        ]
    }


# ============================================================
# ACTUALIZAR
# PUT /vacaciones/update/<vacacion_id>
# ============================================================

def cupdate_vacaciones(vacacion_id, data):

    if not data:
        return {
            "error": "No se enviaron datos para actualizar"
        }

    vacacion = Vacaciones.query.filter_by(
        id=vacacion_id
    ).first()

    if not vacacion:
        return {
            "error": "Vacación no encontrada"
        }

    # --------------------------------------------------------
    # CAMPOS QUE SE PUEDEN MODIFICAR
    # --------------------------------------------------------

    campos_mutables = [
        "fecha_inicio",
        "fecha_fin",
        "motivo",
        "estado"
    ]

    # --------------------------------------------------------
    # VALIDAR CAMPOS
    # --------------------------------------------------------

    for key in data.keys():

        if key not in campos_mutables:

            return {
                "error": f"El campo {key} es inmutable"
            }

    # --------------------------------------------------------
    # FECHA DE INICIO
    # --------------------------------------------------------

    if "fecha_inicio" in data:

        fecha_inicio = convertir_fecha(
            data.get("fecha_inicio")
        )

        if not fecha_inicio:

            return {
                "error": "Fecha de inicio inválida. Use YYYY-MM-DD"
            }

        vacacion.fecha_inicio = fecha_inicio

    # --------------------------------------------------------
    # FECHA DE FIN
    # --------------------------------------------------------

    if "fecha_fin" in data:

        fecha_fin = convertir_fecha(
            data.get("fecha_fin")
        )

        if not fecha_fin:

            return {
                "error": "Fecha de fin inválida. Use YYYY-MM-DD"
            }

        vacacion.fecha_fin = fecha_fin

    # --------------------------------------------------------
    # VALIDAR RANGO DE FECHAS
    # --------------------------------------------------------

    if vacacion.fecha_fin < vacacion.fecha_inicio:

        return {
            "error": "La fecha de fin no puede ser anterior a la fecha de inicio"
        }

    # --------------------------------------------------------
    # MOTIVO
    # --------------------------------------------------------

    if "motivo" in data:

        vacacion.motivo = (
            data.get("motivo")
            or "Sin especificar"
        )

    # --------------------------------------------------------
    # ESTADO
    # --------------------------------------------------------

    if "estado" in data:

        estado_recibido = data.get("estado")

        estados_validos = [
            estado.value
            for estado in vacaciones_estado
        ]

        if estado_recibido not in estados_validos:

            return {
                "error": "Estado no válido"
            }

        vacacion.estado = vacaciones_estado(
            estado_recibido
        )

    # --------------------------------------------------------
    # GUARDAR
    # --------------------------------------------------------

    try:

        db.session.commit()

    except Exception as e:

        db.session.rollback()

        return {
            "error": f"No se pudo actualizar la vacación: {str(e)}"
        }

    return {
        "msg": "Vacación actualizada correctamente",
        "vacacion": vacacion.to_dict()
    }


# ============================================================
# ELIMINAR
# DELETE /vacaciones/delete/<vacacion_id>
# ============================================================

def cdelete_vacaciones(vacacion_id):

    vacacion = Vacaciones.query.filter_by(
        id=vacacion_id
    ).first()

    if not vacacion:
        return {
            "error": "Vacación no encontrada"
        }

    try:

        db.session.delete(vacacion)
        db.session.commit()

    except Exception as e:

        db.session.rollback()

        return {
            "error": f"No se pudo eliminar la vacación: {str(e)}"
        }

    return {
        "msg": "Vacación eliminada correctamente"
    }


# ============================================================
# USUARIO - CREAR SUS PROPIAS VACACIONES
# POST /vacaciones/user/create
# ============================================================

def ccreate_vacacion_usuario(data):

    if not data:
        return {
            "error": "Faltan datos"
        }

    # ========================================================
    # OBTENER USUARIO AUTENTICADO
    # ========================================================

    usuario_id = get_jwt_identity()

    if not usuario_id:
        return {
            "error": "Usuario no autenticado"
        }

    try:
        usuario_id = int(usuario_id)
    except (ValueError, TypeError):
        return {
            "error": "Identidad de usuario inválida"
        }

    fecha_inicio = data.get("fecha_inicio")
    fecha_fin = data.get("fecha_fin")
    motivo = data.get("motivo") or "Sin especificar"

    # ========================================================
    # VALIDAR DATOS
    # ========================================================

    if not fecha_inicio or not fecha_fin:
        return {
            "error": "Faltan datos"
        }

    # ========================================================
    # VALIDAR USUARIO
    # ========================================================

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    # ========================================================
    # CONVERTIR FECHAS
    # ========================================================

    fecha_inicio_obj = convertir_fecha(fecha_inicio)
    fecha_fin_obj = convertir_fecha(fecha_fin)

    if not fecha_inicio_obj or not fecha_fin_obj:
        return {
            "error": "Formato de fecha inválido. Use YYYY-MM-DD"
        }

    # ========================================================
    # VALIDAR RANGO
    # ========================================================

    if fecha_fin_obj < fecha_inicio_obj:
        return {
            "error": "La fecha de fin no puede ser anterior a la fecha de inicio"
        }

    # ========================================================
    # CREAR VACACIÓN
    # ========================================================

    vacaciones = Vacaciones(
        usuario_id=usuario_id,
        fecha_inicio=fecha_inicio_obj,
        fecha_fin=fecha_fin_obj,
        motivo=motivo,
        estado=vacaciones_estado.PENDIENTE
    )

    try:

        db.session.add(vacaciones)
        db.session.commit()

    except Exception as e:

        db.session.rollback()

        return {
            "error": f"No se pudieron registrar las vacaciones: {str(e)}"
        }

    return {
        "msg": "Vacaciones registradas correctamente",
        "vacacion": vacaciones.to_dict()
    }


# ============================================================
# USUARIO - OBTENER SUS VACACIONES
# GET /vacaciones/user
# ============================================================

def cget_vacaciones_usuario_actual():

    usuario_id = get_jwt_identity()

    if not usuario_id:
        return {
            "error": "Usuario no autenticado"
        }

    try:
        usuario_id = int(usuario_id)
    except (ValueError, TypeError):
        return {
            "error": "Identidad de usuario inválida"
        }

    usuario = Usuario.query.filter_by(
        id=usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    vacaciones = Vacaciones.query.filter_by(
        usuario_id=usuario_id
    ).all()

    return {
        "vacaciones": [
            vacacion.to_dict()
            for vacacion in vacaciones
        ]
    }
