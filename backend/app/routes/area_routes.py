from flask import Blueprint, request
from app.controllers.area_controllers import ccreate_area, cupdate_area, cget_areas, cget_area, cdelete_area


area_bp = Blueprint("areas", __name__, url_prefix="/areas") 




@area_bp.route("/create", methods=["POST"])
def create_area():
    data = request.get_json()
    area = ccreate_area(data)
    return area

@area_bp.route("/update/<int:area_id>", methods=["PUT"])
def update_area(area_id):
    data = request.get_json()
    area = cupdate_area(area_id, data)
    return area

@area_bp.route("/", methods=["GET"])
def get_areas():
    areas = cget_areas()
    return areas

@area_bp.route("/get/<int:area_id>", methods=["GET"])
def get_area(area_id):
    area = cget_area(area_id)
    return area

@area_bp.route("/delete/<int:area_id>", methods=["DELETE"])
def delete_area(area_id):
    area = cdelete_area(area_id)
    return area

