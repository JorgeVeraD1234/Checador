from flask import Blueprint, request
from app.controllers.rostro_controllers import ccreate_rostro, cget_rostros, cget_rostro, cget_rostro_usuario, cupdate_rostro, cdelete_rostro, crecognize_rostro


rostro_bp = Blueprint("rostros", __name__, url_prefix="/rostros")


@rostro_bp.route("/register", methods=["POST"])
def create_rostro():
    usuario_id = request.form.get("usuario_id")
    imagen = request.files.get("imagen")
    rostro = ccreate_rostro(usuario_id, imagen)
    return rostro


@rostro_bp.route("/", methods=["GET"])
def get_rostros():
    rostros = cget_rostros()
    return rostros


@rostro_bp.route("/get/<int:rostro_id>", methods=["GET"])
def get_rostro(rostro_id):
    rostro = cget_rostro(rostro_id)
    return rostro


@rostro_bp.route("/get_by_user/<int:user_id>", methods=["GET"])
def get_rostro_usuario(user_id):
    rostro = cget_rostro_usuario(user_id)
    return rostro


@rostro_bp.route("/update/<int:rostro_id>", methods=["PUT"])
def update_rostro(rostro_id):
    data = request.get_json()
    rostro = cupdate_rostro(rostro_id, data)
    return rostro


@rostro_bp.route("/delete/<int:rostro_id>", methods=["DELETE"])
def delete_rostro(rostro_id):
    rostro = cdelete_rostro(rostro_id)
    return rostro


@rostro_bp.route("/recognize", methods=["POST"])
def recognize_rostro():

    print("========== RECOGNIZE ==========")
    print("Content-Type:", request.content_type)
    print("FILES:", request.files)
    print("FORM:", request.form)
    print("===============================")

    imagen = request.files.get("imagen")

    if not imagen:
        return {
            "error": "Falta la imagen",
            "content_type": request.content_type,
            "files": list(request.files.keys()),
            "form": list(request.form.keys())
        }, 400

    resultado = crecognize_rostro(imagen)

    return resultado