"""
Contact Manager API
Simple REST API for managing contacts with SQLite backend
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Import route blueprints
from routes.contacts import contacts_bp

app = Flask(__name__)

# Enable CORS for all API routes
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Register blueprints
app.register_blueprint(contacts_bp)


# Root endpoint for health check
@app.route('/', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'message': 'Contact Manager API is running'}), 200


@app.route('/api', methods=['GET'])
def api_info():
    """API info endpoint."""
    return jsonify({'status': 'ok', 'message': 'Contact Manager API', 'endpoints': [
        'GET /api/contacts',
        'POST /api/contacts',
        'GET /api/contacts/:id',
        'PUT /api/contacts/:id',
        'DELETE /api/contacts/:id'
    ]}), 200


if __name__ == '__main__':
    from routes.contacts import init_db
    init_db()
    app.run(debug=True, port=5000)


if __name__ == '__main__':
    from routes.contacts import init_db
    init_db()

    port = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'

    print(f'\n  ✅  Contact Manager API running at  http://localhost:{port}\n')
    app.run(debug=debug, port=port)
