import os
from dotenv import load_dotenv

load_dotenv()  # charge les variables du .env

class Config:
    """Config de base (commune à tous les environnements)"""
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = SECRET_KEY
    DEBUG = False
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL")

class DevelopmentConfig(Config):
    # En dev, on tolère une clé par défaut si absente du .env
    SECRET_KEY = os.getenv("SECRET_KEY", "dev_secret_key_change_in_prod")
    JWT_SECRET_KEY = SECRET_KEY
    DEBUG = True

class ProductionConfig(Config):
    DEBUG = False

    @classmethod
    def validate(cls):
        if not cls.SECRET_KEY:
            raise EnvironmentError("SECRET_KEY doit être définie en production.")
        if not cls.SQLALCHEMY_DATABASE_URI:
            raise EnvironmentError("DATABASE_URL doit être définie en production.")

config = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig
}
