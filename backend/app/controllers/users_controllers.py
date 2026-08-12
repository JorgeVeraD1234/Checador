from app.database.db import db
from app.models.user_model import Usuario
from app.models.enum import user_rol
from app.models.area_model import Area
from app.models.horario_model import Horario
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token, get_jwt_identity


def clogin_user(data):
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return {"error": "Email y contraseña son obligatorios"}

    usuario = Usuario.query.filter_by(
        email=email,
        activo=True
    ).first()

    if not usuario:
        return {"error": "Credenciales incorrectas"}

    if not check_password_hash(usuario.password, password):
        return {"error": "Credenciales incorrectas"}

    token = create_access_token(
        identity=str(usuario.id)
    )

    return {
        "msg": "Login exitoso",
        "token": token,
        "usuario": usuario.to_dict()
    }


def ccreate_user(data):
    nombre = data.get("nombre")
    apellido = data.get("apellido")
    email = data.get("email")
    numero_empleado = data.get("numero_empleado")
    password = data.get("password")

    # Los usuarios nuevos siempre empiezan como USUARIO
    rol = user_rol.USUARIO

    activo = True
    area_id = data.get("area_id")
    horario_id = data.get("horario_id")

    if (
        not nombre
        or not apellido
        or not email
        or not numero_empleado
        or not password
        or not area_id
        or not horario_id
    ):
        return {"error": "Faltan datos"}

    if Usuario.query.filter_by(
        email=email,
        activo=True
    ).first():
        return {
            "error": "La cuenta pertenece a un usuario activo"
        }

    if Usuario.query.filter_by(
        numero_empleado=numero_empleado
    ).first():
        return {
            "error": "Ya existe un empleado con ese numero"
        }

    if not Area.query.get(area_id) or not Horario.query.get(horario_id):
        return {
            "error": "No se encontro la area o el horario asignado"
        }

    hash_password = generate_password_hash(password)

    usuario = Usuario(
        nombre=nombre,
        apellido=apellido,
        email=email,
        numero_empleado=numero_empleado,
        password=hash_password,
        rol=rol,
        activo=activo,
        area_id=area_id,
        horario_id=horario_id
    )

    db.session.add(usuario)
    db.session.commit()

    return {
        "msg": "Se creo con exito",
        "usuario": usuario.to_dict()
    }


def cupdate_user(user_id, data):

    usuario = Usuario.query.filter_by(
        id=user_id,
        activo=True
    ).first()

    if not usuario:
        return {"error": "Usuario no encontrado"}

    # Usuario que está realizando la modificación
    usuario_actual_id = get_jwt_identity()

    usuario_actual = Usuario.query.filter_by(
        id=int(usuario_actual_id),
        activo=True
    ).first()

    if not usuario_actual:
        return {
            "error": "Usuario autenticado no encontrado"
        }

    campos_mutables = [
        "nombre",
        "apellido",
        "email",
        "password",
        "area_id",
        "horario_id",
        "rol"
    ]

    for key, value in data.items():

        if key not in campos_mutables:
            return {
                "error": f"El campo {key} es inmutable"
            }

        # SOLAMENTE ADMIN PUEDE CAMBIAR EL ROL
        elif key == "rol":

            if usuario_actual.rol != user_rol.ADMIN:
                return {
                    "error": "Solo un administrador puede modificar el rol"
                }

            try:
                nuevo_rol = user_rol(value)
            except ValueError:
                return {
                    "error": "El rol no es valido"
                }

            usuario.rol = nuevo_rol

        elif key == "password":

            setattr(
                usuario,
                key,
                generate_password_hash(value)
            )

        elif key == "email":

            if Usuario.query.filter(
                Usuario.email == value,
                Usuario.id != usuario.id
            ).first():
                return {
                    "error": "Ya existe un usuario asignado a este email"
                }

            setattr(usuario, key, value)

        elif key == "area_id":

            if not Area.query.get(value):
                return {
                    "error": "No existe esa area"
                }

            setattr(usuario, key, value)

        elif key == "horario_id":

            if not Horario.query.get(value):
                return {
                    "error": "No existe ese horario"
                }

            setattr(usuario, key, value)

        else:
            setattr(usuario, key, value)

    db.session.commit()

    return {
        "msg": "Usuario actualizado",
        "usuario": usuario.to_dict()
    }


def cget_users():
    usuarios = Usuario.query.filter_by(
        activo=True
    ).all()

    if not usuarios:
        return {
            "error": "No se encontraron usuarios"
        }

    return {
        "usuarios": [
            usuario.to_dict()
            for usuario in usuarios
        ]
    }


def cget_user(user_id):
    usuario = Usuario.query.filter_by(
        id=user_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    return {
        "usuario": usuario.to_dict()
    }


def cdelete_user(user_id):
    usuario = Usuario.query.filter_by(
        id=user_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "Usuario no encontrado"
        }

    usuario.activo = False

    db.session.commit()

    return {
        "msg": "Usuario desactivado correctamente"
    }

