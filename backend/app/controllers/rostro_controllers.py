from app.database.db import db
from app.models.rostro_model import Rostro
from app.models.user_model import Usuario
from app.controllers.asistencia_controllers import cregister_rostro_asistencia
import os
import uuid
from werkzeug.utils import secure_filename
from deepface import DeepFace
import numpy as np

def ccreate_rostro(usuario_id, imagen):

    if not usuario_id or not imagen:
        return {"error": "Faltan datos"}

    usuario = Usuario.query.filter_by(id=usuario_id, activo=True).first()

    if not usuario:
        return {"error": "Usuario no encontrado"}

    rostro = Rostro.query.filter_by(usuario_id=usuario_id).first()

    if rostro:
        return {"error": "El usuario ya tiene un rostro registrado"}

    extension = os.path.splitext(secure_filename(imagen.filename))[1].lower()

    if extension not in [".jpg", ".jpeg", ".png"]:
        return {"error": "Formato de imagen no permitido"}

    nombre_archivo = f"{uuid.uuid4()}{extension}"

    carpeta = "uploads/rostros"
    os.makedirs(carpeta, exist_ok=True)

    imagen_path = os.path.join(carpeta, nombre_archivo)

    imagen.save(imagen_path)

    try:
        resultado = DeepFace.represent(
            img_path=imagen_path,
            model_name="Facenet512",
            enforce_detection=True
        )

        embedding = resultado[0]["embedding"]

    except Exception as e:
        if os.path.exists(imagen_path):
            os.remove(imagen_path)

        return {
            "error": f"No se pudo procesar el rostro: {str(e)}"
        }

    nuevo_rostro = Rostro(
        usuario_id=usuario_id,
        embedding=embedding,
        imagen_path=imagen_path
    )

    db.session.add(nuevo_rostro)
    db.session.commit()

    return {
        "msg": "Rostro registrado correctamente",
        "rostro": nuevo_rostro.to_dict()
    }
    

def cget_rostros():

    rostros = Rostro.query.all()

    if not rostros:
        return {"error": "No se encontraron rostros"}

    return {
        "rostros": [rostro.to_dict() for rostro in rostros]
    }


def cget_rostro(rostro_id):

    rostro = Rostro.query.filter_by(id=rostro_id).first()

    if not rostro:
        return {"error": "Rostro no encontrado"}

    return {
        "rostro": rostro.to_dict()
    }


def cget_rostro_usuario(usuario_id):

    usuario = Usuario.query.filter_by(id=usuario_id).first()

    if not usuario:
        return {"error": "Usuario no encontrado"}

    rostro = Rostro.query.filter_by(usuario_id=usuario_id).first()

    if not rostro:
        return {"error": "Rostro no encontrado"}

    return {
        "rostro": rostro.to_dict()
    }


def cupdate_rostro(rostro_id, data):

    rostro = Rostro.query.filter_by(id=rostro_id).first()

    if not rostro:
        return {"error": "Rostro no encontrado"}

    campos_mutables = [
        "imagen_path",
        "embedding"
    ]

    for key, value in data.items():

        if key not in campos_mutables:
            return {"error": f"El campo {key} es inmutable"}

        setattr(rostro, key, value)

    db.session.commit()

    return {
        "msg": "Rostro actualizado correctamente",
        "rostro": rostro.to_dict()
    }

def cdelete_rostro(rostro_id):

    rostro = Rostro.query.filter_by(id=rostro_id).first()

    if not rostro:
        return {"error": "Rostro no encontrado"}

    # Eliminar archivo físico
    if rostro.imagen_path and os.path.exists(rostro.imagen_path):
        os.remove(rostro.imagen_path)

    # Eliminar registro de BD
    db.session.delete(rostro)
    db.session.commit()

    return {
        "msg": "Rostro eliminado correctamente"
    }


def crecognize_rostro(imagen):

    if not imagen:
        return {"error": "Falta la imagen"}

    extension = os.path.splitext(
        secure_filename(imagen.filename)
    )[1].lower()

    if extension not in [".jpg", ".jpeg", ".png"]:
        return {"error": "Formato de imagen no permitido"}

    nombre_archivo = f"{uuid.uuid4()}{extension}"

    carpeta = "uploads/temp"
    os.makedirs(carpeta, exist_ok=True)

    imagen_path = os.path.join(carpeta, nombre_archivo)

    imagen.save(imagen_path)

    try:
        resultado = DeepFace.represent(
            img_path=imagen_path,
            model_name="Facenet512",
            enforce_detection=True
        )

        embedding_nuevo = np.array(
            resultado[0]["embedding"],
            dtype=np.float32
        )

    except Exception as e:

        if os.path.exists(imagen_path):
            os.remove(imagen_path)

        return {
            "error": f"No se pudo procesar el rostro: {str(e)}"
        }

    if os.path.exists(imagen_path):
        os.remove(imagen_path)

    rostros = Rostro.query.all()

    if not rostros:
        return {
            "error": "No hay rostros registrados"
        }

    mejor_rostro = None
    mejor_distancia = float("inf")

    for rostro in rostros:

        try:
            embedding_bd = np.array(
                rostro.embedding,
                dtype=np.float32
            )

            if embedding_bd.shape != embedding_nuevo.shape:
                continue

            distancia = 1 - np.dot(
                embedding_nuevo,
                embedding_bd
            ) / (
                np.linalg.norm(embedding_nuevo)
                * np.linalg.norm(embedding_bd)
            )

            if distancia < mejor_distancia:
                mejor_distancia = distancia
                mejor_rostro = rostro

        except Exception:
            continue

    if mejor_rostro is None:
        return {
            "error": "No se encontraron embeddings compatibles"
        }

    UMBRAL = 0.40

    if mejor_distancia > UMBRAL:
        return {
            "reconocido": False,
            "msg": "Rostro no reconocido",
            "distancia": float(mejor_distancia)
        }

    usuario = Usuario.query.filter_by(
        id=mejor_rostro.usuario_id,
        activo=True
    ).first()

    if not usuario:
        return {
            "error": "El usuario asociado al rostro no está activo"
        }

    asistencia = cregister_rostro_asistencia(
        usuario.id,
        float(mejor_distancia)
    )

    if "error" in asistencia:
        return {
            "reconocido": True,
            "distancia": float(mejor_distancia),
            "rostro_id": mejor_rostro.id,
            "usuario": {
                "id": usuario.id,
                "nombre": usuario.nombre
            },
            "tipo": asistencia.get("tipo"),
            "msg": asistencia["error"],
            "asistencia": asistencia.get("asistencia")
        }

    return {
        "reconocido": True,
        "distancia": float(mejor_distancia),
        "usuario": {
            "id": usuario.id,
            "nombre": usuario.nombre
        },
        "rostro_id": mejor_rostro.id,
        "tipo": asistencia.get("tipo"),
        "asistencia": asistencia["asistencia"]
    }