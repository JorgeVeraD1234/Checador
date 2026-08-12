from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.controllers.users_controllers import (
    ccreate_user,
    cupdate_user,
    cget_users,
    cget_user,
    cdelete_user,
    clogin_user
)

user_bp = Blueprint("users", __name__, url_prefix="/users")


@user_bp.route("/login", methods=["POST"])
def login_user():
    data = request.get_json()
    return clogin_user(data)


@user_bp.route("/register", methods=["POST"])
def register_user():
    data = request.get_json()
    user = ccreate_user(data)
    return user


@user_bp.route("/update/<int:user_id>", methods=["PUT"])
@jwt_required()
def update_user(user_id):
    data = request.get_json()
    user = cupdate_user(user_id, data)
    return user


@user_bp.route("/", methods=["GET"])
def get_users():
    users = cget_users()
    return users


@user_bp.route("/get/<int:user_id>", methods=["GET"])
def get_user(user_id):
    user = cget_user(user_id)
    return user


@user_bp.route("/delete/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    user = cdelete_user(user_id)
    return user
