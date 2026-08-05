from flask import Blueprint, request
from app.controllers.vacaciones_controllers import ccreate_vacaciones, cget_vacaciones, cget_vacacion, cget_vacaciones_usuario, cupdate_vacaciones, cdelete_vacaciones


vacaciones_bp = Blueprint("vacaciones", __name__, url_prefix="/vacaciones")


@vacaciones_bp.route("/register", methods=["POST"])
def register_vacacion():
    data = request.get_json()
    vacacion = ccreate_vacaciones(data)
    return vacacion


@vacaciones_bp.route("/", methods=["GET"])
def get_vacaciones():
    vacaciones = cget_vacaciones()
    return vacaciones


@vacaciones_bp.route("/get/<int:vacacion_id>", methods=["GET"])
def get_vacacion(vacacion_id):
    vacacion = cget_vacacion(vacacion_id)
    return vacacion


@vacaciones_bp.route("/get_by_user/<int:user_id>", methods=["GET"])
def get_vacaciones_usuario(user_id):
    vacaciones = cget_vacaciones_usuario(user_id)
    return vacaciones


@vacaciones_bp.route("/update/<int:vacacion_id>", methods=["PUT"])
def update_vacacion(vacacion_id):
    data = request.get_json()
    vacacion = cupdate_vacaciones(vacacion_id, data)
    return vacacion


@vacaciones_bp.route("/delete/<int:vacacion_id>", methods=["DELETE"])
def delete_vacacion(vacacion_id):
    vacacion = cdelete_vacaciones(vacacion_id)
    return vacacion