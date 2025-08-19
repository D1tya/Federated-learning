from flask import Flask, render_template, send_from_directory, jsonify
import os
import json

app = Flask(__name__)

# Directory containing the metrics data
METRICS_DIR = 'metrics_data'
# Directory containing the static files (HTML, CSS, JS)
STATIC_DIR = 'static'

# Serve the main HTML page
@app.route('/')
def index():
    return send_from_directory(STATIC_DIR, 'index.html')

# Serve the metric JSON files
@app.route('/metrics/<method_name>')
def get_metrics(method_name):
    try:
        with open(os.path.join(METRICS_DIR, f'fl_metrics_{method_name}.json'), 'r') as f:
            data = json.load(f)
        return jsonify(data)
    except FileNotFoundError:
        return jsonify({"error": f"No data found for {method_name}"}), 404

# Serve the all methods comparison data
@app.route('/metrics/all')
def get_all_metrics():
    try:
        with open(os.path.join(METRICS_DIR, 'fl_all_metrics.json'), 'r') as f:
            data = json.load(f)
        return jsonify(data)
    except FileNotFoundError:
        return jsonify({"error": "No comparison data found"}), 404

# Serve static files (CSS, JS, etc.)
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(STATIC_DIR, path)

if __name__ == '__main__':
    # Create directories if they don't exist
    if not os.path.exists(METRICS_DIR):
        os.makedirs(METRICS_DIR)
    if not os.path.exists(STATIC_DIR):
        os.makedirs(STATIC_DIR)

    # Copy the dashboard HTML file to the static directory
    if not os.path.exists(os.path.join(STATIC_DIR, 'index.html')):
        try:
            with open('dashboard.html', 'r') as src, open(os.path.join(STATIC_DIR, 'index.html'), 'w') as dst:
                dst.write(src.read())
            print(f"Copied dashboard.html to {STATIC_DIR}/index.html")
        except FileNotFoundError:
            print("Warning: dashboard.html not found. Please place the dashboard HTML file in the project root directory.")

    # Start the server
    print("Starting server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5001, debug=True)