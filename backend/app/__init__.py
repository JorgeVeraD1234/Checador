from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from app.config import Config
from app.database.db import db


migrate = Migrate()
jwt = JWTManager()


def create_app():
    app = Flask(__name__)
    app.config_from_object(Config)
    
    
    from app.models.enum import Enum, user_rol, vacaciones_estado
    from app.models.asistencia_model import Asistencia
    from app.models.vacaciones_model import Vacaciones
    from app.models.horario_model import Horario
    from app.models.rostro_model import Rostro
    from app.models.user_model import Usuario
    from app.models.area_model import Area
    
    from backend.app.routes.vacaciones_routes import vacaciones_bp
    from backend.app.routes.asistencia_routes import asistencia_bp
    from backend.app.routes.horario_routes import horario_bp
    from backend.app.routes.user_routes import user_bp
    from backend.app.routes.area_routes import area_bp
    
    
    app.register_blueprint(vacaciones_bp)
    app.register_blueprint(asistencia_bp)
    app.register_blueprint(horario_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(area_bp)

    
    
    
    jwt.init_app(app)
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app)
    return app










