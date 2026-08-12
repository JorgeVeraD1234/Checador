from flask import Blueprint, request
from app.controllers.horario_controllers import ccreate_horario, cupdate_horario, cget_horarios, cget_horario, cdelete_horario


horario_bp = Blueprint("horarios", __name__, url_prefix="/horarios")




@horario_bp.route("/create", methods=["POST"])
def create_horario():
    data = request.get_json()
    horario = ccreate_horario(data)
    return horario

@horario_bp.route("/update/<int:horario_id>", methods=["PUT"])
def update_horario(horario_id):
    data = request.get_json()
    horario = cupdate_horario(horario_id, data)
    return horario

@horario_bp.route("/", methods=["GET"])
def get_horarios():
    horarios = cget_horarios()
    return horarios

@horario_bp.route("/get/<int:horario_id>", methods=["GET"])
def get_horario(horario_id):
    horario = cget_horario(horario_id)
    return horario

@horario_bp.route("/delete/<int:horario_id>", methods=["DELETE"])
def delete_horario(horario_id):
    resultado, status = cdelete_horario(horario_id)

    return resultado, status



