from flask import Blueprint, request
from app.controllers.vacaciones_controllers import ccreate_vacaciones, cget_vacaciones, cget_vacacion, cget_vacaciones_usuario, cupdate_vacaciones, cdelete_vacaciones
from flask import Blueprint, request
from flask_jwt_extended import jwt_required


vacaciones_bp = Blueprint("vacaciones", __name__, url_prefix="/vacaciones")


@vacaciones_bp.route("/create", methods=["POST"])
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





from app.controllers.vacaciones_controllers import (
    ccreate_vacaciones,
    cget_vacaciones,
    cget_vacacion,
    cget_vacaciones_usuario,
    cupdate_vacaciones,
    cdelete_vacaciones,
    ccreate_vacacion_usuario,
    cget_vacaciones_usuario_actual
)


vacaciones_bp = Blueprint(
    "vacaciones",
    __name__,
    url_prefix="/vacaciones"
)


# ============================================================
# ADMIN - CREAR VACACIÓN
# POST /vacaciones/create
# ============================================================

@vacaciones_bp.route("/create", methods=["POST"])
def register_vacacion():

    data = request.get_json()

    vacacion = ccreate_vacaciones(data)

    return vacacion


# ============================================================
# ADMIN - OBTENER TODAS
# GET /vacaciones/
# ============================================================

@vacaciones_bp.route("/", methods=["GET"])
def get_vacaciones():

    vacaciones = cget_vacaciones()

    return vacaciones


# ============================================================
# ADMIN - OBTENER UNA
# GET /vacaciones/get/<vacacion_id>
# ============================================================

@vacaciones_bp.route("/get/<int:vacacion_id>", methods=["GET"])
def get_vacacion(vacacion_id):

    vacacion = cget_vacacion(vacacion_id)

    return vacacion


# ============================================================
# ADMIN - OBTENER POR USUARIO
# GET /vacaciones/get_by_user/<user_id>
# ============================================================

@vacaciones_bp.route(
    "/get_by_user/<int:user_id>",
    methods=["GET"]
)
def get_vacaciones_usuario(user_id):

    vacaciones = cget_vacaciones_usuario(user_id)

    return vacaciones


# ============================================================
# ADMIN - ACTUALIZAR
# PUT /vacaciones/update/<vacacion_id>
# ============================================================

@vacaciones_bp.route(
    "/update/<int:vacacion_id>",
    methods=["PUT"]
)
def update_vacacion(vacacion_id):

    data = request.get_json()

    vacacion = cupdate_vacaciones(
        vacacion_id,
        data
    )

    return vacacion


# ============================================================
# ADMIN - ELIMINAR
# DELETE /vacaciones/delete/<vacacion_id>
# ============================================================

@vacaciones_bp.route(
    "/delete/<int:vacacion_id>",
    methods=["DELETE"]
)
def delete_vacacion(vacacion_id):

    vacacion = cdelete_vacaciones(vacacion_id)

    return vacacion


# ============================================================
# USUARIO - CREAR SUS PROPIAS VACACIONES
# POST /vacaciones/user/create
# ============================================================

@vacaciones_bp.route(
    "/user/create",
    methods=["POST"]
)
@jwt_required()
def register_vacacion_usuario():

    data = request.get_json()

    vacacion = ccreate_vacacion_usuario(data)

    return vacacion


# ============================================================
# USUARIO - OBTENER SUS PROPIAS VACACIONES
# GET /vacaciones/user
# ============================================================

@vacaciones_bp.route(
    "/user",
    methods=["GET"]
)
@jwt_required()
def get_mis_vacaciones():

    vacaciones = cget_vacaciones_usuario_actual()

    return vacaciones

