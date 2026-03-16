from flask import request
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.service.facade import facade

api = Namespace('users', description='User operations and consent management')

# === Modèles Swagger / validation ===
user_model = api.model('User', {
    'first_name': fields.String(required=False, description='Prénom'),
    'name': fields.String(required=True, description='Nom de famille'),
    'email': fields.String(required=True, description='Email of the user'),
    'password': fields.String(required=True, description='Password of the user'),
    'consent_given': fields.Boolean(required=True, description='Consent to process and audit data'),
    'consent_text': fields.String(required=False, description='Texte complet du contrat accepté'),
})

user_update_model = api.model('UserUpdate', {
    'name': fields.String(required=False, description='Nom de famille'),
    'email': fields.String(required=False, description='Email'),
    'password': fields.String(required=False, description='Nouveau mot de passe'),
})


# -----------------------------
# Liste des utilisateurs (admin only)
# -----------------------------
@api.route('/')
class UserList(Resource):
    @jwt_required()
    @api.response(200, 'Users retrieved successfully')
    def get(self):
        """List all users (admin only)"""
        claims = get_jwt()
        if not claims.get("is_admin"):
            return {'error': 'Admin access required'}, 403

        users = facade.list_users()
        return [{
            'id': u['id'],
            'name': u['name'],
            'email': u['email']
        } for u in users], 200

    def options(self):
        """Handle preflight CORS requests"""
        return {}, 200


# -----------------------------
# Inscription d'un utilisateur (publique)
# -----------------------------
@api.route('/register')
class UserRegister(Resource):
    @api.expect(user_model, validate=True)
    @api.response(201, 'User registered successfully')
    @api.response(400, 'Email already registered or consent missing')
    def post(self):
        """Register a new user"""
        user_data = api.payload

        if not user_data.get('consent_given', False):
            return {'error': 'User must give consent to proceed'}, 400

        if facade.get_user_by_email(user_data['email']):
            return {'error': 'Email already registered'}, 400

        try:
            user = facade.create_user(
                first_name=user_data.get('first_name', ''),
                name=user_data['name'],
                email=user_data['email'],
                password=user_data['password'],
                consent_ip=request.remote_addr or "127.0.0.1",
                consent_text=user_data.get('consent_text')
            )
        except ValueError as e:
            return {'error': str(e)}, 400

        return {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
            'message': 'User registered successfully'
        }, 201

    def options(self):
        return {}, 200


# -----------------------------
# Profil de l'utilisateur connecté
# -----------------------------
@api.route('/me')
class UserMe(Resource):
    @jwt_required()
    @api.response(200, 'User retrieved successfully')
    def get(self):
        """Get the current logged-in user's profile"""
        current_user_id = get_jwt_identity()
        user = facade.get_user(current_user_id)
        if not user:
            return {'error': 'User not found'}, 404
        return {
            'id': user['id'],
            'name': user['name'],
            'email': user['email'],
        }, 200

    @jwt_required()
    @api.expect(user_update_model, validate=False)
    @api.response(200, 'User updated successfully')
    @api.response(400, 'Validation error')
    def put(self):
        """Update the current logged-in user's profile or password"""
        current_user_id = get_jwt_identity()
        user = facade.get_user(current_user_id)
        if not user:
            return {'error': 'User not found'}, 404

        data = api.payload or {}
        update_data = {}

        if 'name' in data and data['name']:
            update_data['name'] = data['name']

        if 'email' in data and data['email']:
            existing = facade.get_user_by_email(data['email'])
            if existing and existing['id'] != current_user_id:
                return {'error': 'Email already in use'}, 400
            update_data['email'] = data['email']

        if 'password' in data and data['password']:
            try:
                from app.models.user import User
                User.validate_password(data['password'])
            except ValueError as e:
                return {'error': str(e)}, 400
            update_data['password'] = data['password']

        if not update_data:
            return {'error': 'No valid fields to update'}, 400

        updated = facade.user_repo.update_user(current_user_id, update_data)
        if not updated:
            return {'error': 'Update failed'}, 500

        # Sérialisation sûre
        result = updated if isinstance(updated, dict) else updated.to_dict()

        return {
            'id': result['id'],
            'name': result['name'],
            'email': result['email'],
            'message': 'User updated successfully'
        }, 200

    def options(self):
        return {}, 200


# -----------------------------
# Gestion d'un utilisateur spécifique (JWT)
# -----------------------------
@api.route('/<string:user_id>')
class UserResource(Resource):
    @jwt_required()
    @api.response(200, 'User retrieved successfully')
    @api.response(404, 'User not found')
    def get(self, user_id):
        """Get user details (self or admin only)"""
        current_user_id = get_jwt_identity()
        claims = get_jwt()

        if current_user_id != user_id and not claims.get("is_admin"):
            return {'error': 'Unauthorized access'}, 403

        user = facade.get_user(user_id)
        if not user:
            return {'error': 'User not found'}, 404

        return {
            'id': user['id'],
            'name': user['name'],
            'email': user['email']
        }, 200

    @jwt_required()
    @api.expect(user_update_model, validate=False)
    @api.response(200, 'User updated successfully')
    @api.response(404, 'User not found')
    def put(self, user_id):
        """Update user info (self or admin only)"""
        current_user_id = get_jwt_identity()
        claims = get_jwt()

        if current_user_id != user_id and not claims.get("is_admin"):
            return {'error': 'Unauthorized access'}, 403

        user = facade.get_user(user_id)
        if not user:
            return {'error': 'User not found'}, 404

        data = api.payload or {}
        update_data = {}

        if data.get('name'):
            update_data['name'] = data['name']
        if data.get('email'):
            update_data['email'] = data['email']
        if data.get('password'):
            update_data['password'] = data['password']

        updated = facade.user_repo.update_user(user_id, update_data)
        if not updated:
            return {'error': 'Update failed'}, 500

        result = updated if isinstance(updated, dict) else updated.to_dict()

        return {
            'id': result['id'],
            'name': result['name'],
            'email': result['email'],
            'message': 'User updated successfully'
        }, 200

    @jwt_required()
    @api.response(200, 'User deleted successfully')
    @api.response(404, 'User not found')
    def delete(self, user_id):
        """Delete user (self or admin only)"""
        current_user_id = get_jwt_identity()
        claims = get_jwt()

        if current_user_id != user_id and not claims.get("is_admin"):
            return {'error': 'Unauthorized access'}, 403

        deleted = facade.delete_user(user_id)
        if not deleted:
            return {'error': 'User not found'}, 404

        return {'message': 'User deleted successfully'}, 200

    def options(self, user_id):
        return {}, 200
