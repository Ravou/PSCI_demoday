from flask_restx import Namespace, Resource, fields
from flask import request
from app.service.facade import facade
from flask_jwt_extended import jwt_required, get_jwt

api = Namespace('admin', description='Admin operations')

# -------------------------------
# Models for Swagger / Validation
# -------------------------------
admin_user_model = api.model('AdminUser', {
    'first_name': fields.String(required=True, description='Prénom'),
    'name': fields.String(required=True, description='Nom de famille'),
    'email': fields.String(required=True, description='Email address'),
    'password': fields.String(required=True, description='Password')
})

admin_user_update_model = api.model('AdminUserUpdate', {
    'name': fields.String(required=False, description='Full name of the user'),
    'email': fields.String(required=False, description='Email address'),
    'password': fields.String(required=False, description='Password')
})

admin_audit_model = api.model('AdminAudit', {
    'user_id': fields.String(required=True, description='ID of the user'),
    'site': fields.String(required=True, description='Target website or domain'),
    'run_perplexity': fields.Boolean(required=False, description='Run Perplexity AI', default=True)
})

# -------------------------------
# Users (Admin only)
# -------------------------------
@api.route('/users/')
class AdminUserCreate(Resource):
    @api.doc(security='Bearer Auth')
    @api.expect(admin_user_model, validate=True)
    @jwt_required()
    def post(self):
        """Create a new user (admin only)"""
        claims = get_jwt()
        if not claims.get('is_admin', False):
            return {'error': 'Admin privileges required'}, 403

        data = api.payload
        first_name = data.get('first_name', '')
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')

        if not email or not password or not name:
            return {'error': 'name, email and password are required'}, 400

        if facade.get_user_by_email(email):
            return {'error': 'Email already registered'}, 400

        user = facade.create_user(
            first_name=first_name,
            name=name,
            email=email,
            password=password,
            consent_ip='admin_panel'
        )
        return {'id': user['id'], 'email': user['email'], 'name': user['name']}, 201


@api.route('/users/<string:user_id>')
class AdminUserModify(Resource):
    @api.doc(security='Bearer Auth')
    @api.expect(admin_user_update_model, validate=True)
    @jwt_required()
    def put(self, user_id):
        """Update an existing user (admin only)"""
        claims = get_jwt()
        if not claims.get('is_admin', False):
            return {'error': 'Admin privileges required'}, 403

        user = facade.get_user(user_id)
        if not user:
            return {'error': 'User not found'}, 404

        data = api.payload
        update_data = {}

        email = data.get('email')
        if email:
            existing_user = facade.get_user_by_email(email)
            if existing_user and existing_user['id'] != user_id:
                return {'error': 'Email already in use'}, 400
            update_data['email'] = email

        if data.get('name'):
            update_data['name'] = data['name']
        if data.get('password'):
            update_data['password'] = data['password']

        updated = facade.user_repo.update_user(user_id, update_data)
        if not updated:
            return {'error': 'Update failed'}, 500

        return {'message': 'User updated successfully', 'user': updated.to_dict()}, 200


# -------------------------------
# Audits (Admin only)
# -------------------------------
@api.route('/audits/')
class AdminAuditCreate(Resource):
    @api.doc(security='Bearer Auth')
    @api.expect(admin_audit_model, validate=True)
    @jwt_required()
    def post(self):
        """Create a new audit for a user (admin only)"""
        claims = get_jwt()
        if not claims.get('is_admin', False):
            return {'error': 'Admin privileges required'}, 403

        data = api.payload
        user_id = data.get('user_id')
        site = data.get('site')
        run_perplexity = data.get('run_perplexity', True)

        if not user_id or not site:
            return {'error': 'user_id and site are required'}, 400

        audit = facade.create_audit(user_id, site, run_perplexity=run_perplexity)
        if not audit:
            return {'error': 'Audit creation failed'}, 500

        return {'message': 'Audit created successfully', 'audit': audit}, 201


@api.route('/audits/<string:user_id>/<string:site>')
class AdminAuditModify(Resource):
    @api.doc(security='Bearer Auth')
    @api.expect(admin_audit_model, validate=True)
    @jwt_required()
    def put(self, user_id, site):
        """Update an existing audit for a user (admin only)"""
        claims = get_jwt()
        if not claims.get('is_admin', False):
            return {'error': 'Admin privileges required'}, 403

        audit = facade.get_audit(user_id, site)
        if not audit:
            return {'error': 'Audit not found'}, 404

        data = api.payload
        new_site = data.get('site', site)
        run_perplexity = data.get('run_perplexity', True)

        updated_audit = facade.create_audit(user_id, new_site, run_perplexity=run_perplexity)
        if not updated_audit:
            return {'error': 'Audit update failed'}, 500

        return {'message': 'Audit updated successfully', 'audit': updated_audit}, 200

    @api.doc(security='Bearer Auth')
    @jwt_required()
    def delete(self, user_id, site):
        """Delete an audit for a user (admin only)"""
        claims = get_jwt()
        if not claims.get('is_admin', False):
            return {'error': 'Admin privileges required'}, 403

        result = facade.delete_audit(user_id, site)
        if result:
            return {'message': 'Audit deleted successfully'}, 200
        return {'error': 'Audit not found'}, 404
