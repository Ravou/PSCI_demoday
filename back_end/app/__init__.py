import os
from flask import Flask, redirect
from flask_sqlalchemy import SQLAlchemy
from flask_restx import Api
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from config import config
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

bcrypt = Bcrypt()
jwt = JWTManager()
db = SQLAlchemy()
migrate = Migrate()

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[]
)

def create_app(config_name=None):
    if config_name is None:
        config_name = os.getenv("FLASK_ENV", "development")

    app = Flask(__name__)
    config_class = config.get(config_name, config['default'])
    app.config.from_object(config_class)

    limiter.init_app(app)

    # CORS : origins restreints (ne pas utiliser * avec credentials)
    allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    CORS(app, resources={
        r"/api/*": {
            "origins": allowed_origins,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True
        }
    })

    bcrypt.init_app(app)
    jwt.init_app(app)
    db.init_app(app)
    migrate.init_app(app, db)

    from app.api.user import api as user_ns
    from app.api.audit import api as audit_ns
    from app.api.auth import api as auth_ns
    from app.api.protected import api as protected_ns
    from app.api.admin import api as admin_ns

    authorizations = {
        'Bearer Auth': {
            'type': 'apiKey',
            'in': 'header',
            'name': 'Authorization',
            'description': "Type 'Bearer <JWT token>' to authorize."
        }
    }

    api = Api(
        app,
        version='1.0',
        title='User Consent and Audit API',
        description='PSCI application API',
        doc='/api/',
        authorizations=authorizations,
        security='Bearer Auth'
    )

    api.add_namespace(user_ns, path='/api/users')
    api.add_namespace(audit_ns, path='/api/audit')
    api.add_namespace(auth_ns, path='/api/auth')
    api.add_namespace(protected_ns, path='/api/protected')
    api.add_namespace(admin_ns, path='/api/admin')

    @app.route('/')
    def index():
        return redirect('/api/')

    return app
