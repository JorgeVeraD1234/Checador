from flask import Blueprint, request
from app.controllers.asistencia_controllers import ccreate_asistencia,  cregister_exit, cget_asistencias, cget_asistencia, cget_asistencias_usuario, cupdate_asistencia, cdelete_asistencia



asistencia_bp = Blueprint("asistencias", __name__, url_prefix="/asistencias")



@asistencia_bp.route("/register", methods=["POST"])
def register_asistencia():
    data = request.get_json()
    asistencia = ccreate_asistencia(data)
    return asistencia

@asistencia_bp.route("/exit/<int:asistencia_id>", methods=["PUT"])
def register_exit(asistencia_id):
    asistencia = cregister_exit(asistencia_id)
    return asistencia

@asistencia_bp.route("/update/<int:asistencia_id>", methods=["PUT"])
def update_asistencia(asistencia_id):
    data = request.get_json()
    asistencia = cupdate_asistencia(asistencia_id, data)
    return asistencia

@asistencia_bp.route("/", methods=["GET"])
def get_asistencias():
    asistencias = cget_asistencias()
    return asistencias

@asistencia_bp.route("/get/<int:asistencia_id>", methods=["GET"])
def get_asistencia(asistencia_id):
    asistencia = cget_asistencia(asistencia_id)
    return asistencia

@asistencia_bp.route("/get_by_user/<int:user_id>", methods=["GET"])
def get_asistencias_usuario(user_id):
    asistencias = cget_asistencias_usuario(user_id)
    return asistencias

@asistencia_bp.route("/delete/<int:asistencia_id>", methods=["DELETE"])
def delete_asistencia(asistencia_id):
    asistencia = cdelete_asistencia(asistencia_id)
    return asistencia