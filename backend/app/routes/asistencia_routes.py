from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.controllers.asistencia_controllers import (
    ccreate_asistencia,
    cregister_exit,
    cget_asistencias,
    cget_asistencia,
    cget_asistencias_usuario,
    cupdate_asistencia,
    cdelete_asistencia,
)

asistencia_bp = Blueprint(
    "asistencias",
    __name__,
    url_prefix="/asistencias"
)


@asistencia_bp.route("/register", methods=["POST"])
@jwt_required()
def register_asistencia():
    data = request.get_json()
    asistencia = ccreate_asistencia(data)
    return asistencia


@asistencia_bp.route("/exit/<int:asistencia_id>", methods=["PUT"])
@jwt_required()
def register_exit(asistencia_id):
    asistencia = cregister_exit(asistencia_id)
    return asistencia


@asistencia_bp.route("/update/<int:asistencia_id>", methods=["PUT"])
@jwt_required()
def update_asistencia(asistencia_id):
    data = request.get_json()
    asistencia = cupdate_asistencia(asistencia_id, data)
    return asistencia


@asistencia_bp.route("/", methods=["GET"])
@jwt_required()
def get_asistencias():
    periodo = request.args.get("periodo")

    asistencias = cget_asistencias(periodo)

    return asistencias


@asistencia_bp.route("/get/<int:asistencia_id>", methods=["GET"])
@jwt_required()
def get_asistencia(asistencia_id):
    asistencia = cget_asistencia(asistencia_id)
    return asistencia


@asistencia_bp.route("/get_by_user/<int:user_id>", methods=["GET"])
@jwt_required()
def get_asistencias_usuario(user_id):
    periodo = request.args.get("periodo")

    asistencias = cget_asistencias_usuario(
        user_id,
        periodo
    )

    return asistencias


@asistencia_bp.route("/delete/<int:asistencia_id>", methods=["DELETE"])
@jwt_required()
def delete_asistencia(asistencia_id):
    asistencia = cdelete_asistencia(asistencia_id)
    return asistencia