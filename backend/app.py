from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from pymongo import MongoClient
from bson import ObjectId
import datetime
from utils import read_pdf, split_chunks, get_qa_chain, ans_query, generate_quiz
import os
import json

app = Flask(__name__)

CORS(app, supports_credentials=True)
app.config['JWT_SECRET_KEY'] = 'pranjal_super_secret'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = datetime.timedelta(hours=1)
jwt = JWTManager(app)

bcrypt = Bcrypt(app)

try:
    client = MongoClient(os.getenv("MONGODB_URI"))
    db = client['QuizzUsers']
    users = db['users']
    print("Connected to MongoDB")
except Exception as e:
    print("Error connecting to MongoDB:", e)

@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"message": "Username and password are required"}), 400

    if users.find_one({"username": username}):
        return jsonify({"message": "User already exists"}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    users.insert_one({"username": username, "password": hashed_password})
    user = users.find_one({"username": username})
    access_token = create_access_token(identity=str(user['_id']))
    return jsonify(access_token=access_token, username=user['username']), 200


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({"message": "Username and password are required"}), 400

    user = users.find_one({"username": username})
    if not user or not bcrypt.check_password_hash(user['password'], password):
        return jsonify({"message": "Invalid credentials"}), 401

    access_token = create_access_token(identity=str(user['_id']))
    return jsonify(access_token=access_token, username=user['username']), 200


@app.route('/logout', methods=['POST'])
def logout():
    return jsonify({"message": "Logged out successfully"}), 200


@app.route('/protected', methods=['GET'])
@jwt_required()
def protected():
    user_id = get_jwt_identity()
    user = users.find_one({"_id": ObjectId(user_id)})
    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify(username=user['username'], message=f"Welcome, {user['username']}!"), 200


@app.route('/upload_pdf', methods=['POST'])
def upload_pdf():
    files = request.files
    file = files['file']
    temp_path = os.path.join("temp_upload.pdf")
    file.save(temp_path)
    print("reading the pdf")
    global chunks
    global qa_chain
    global docs
    docs = read_pdf(temp_path)
    print("making the chunks")
    chunks = split_chunks(docs)
    print(f"Total Chunks: {len(chunks)}")
    print("making the qa chain")
    qa_chain = get_qa_chain(chunks)
    print("all setup complete...")
    os.remove(temp_path)
    return jsonify({"message": "File uploaded successfully"}), 200

@app.route('/queryans', methods=['POST'])
def query_ans():
    data = request.form
    query = data.get('query')
    print("Getting the answer for the query")
    answer = ans_query(qa_chain, query)
    print("Answer obtained")
    return jsonify({"answer": answer}), 200

@app.route('/loadquiz', methods=['POST'])
def load_quiz():
    chunks = split_chunks(docs)
    text = " ".join([c.page_content for c in chunks])
    print("Generating the quiz")
    quiz_json = generate_quiz(text)
    print(quiz_json)
    try:
        quiz_data = json.loads(quiz_json)
        print("After loading json", quiz_data)
    except json.JSONDecodeError as e:
        return jsonify({"message": "Failed to parse quiz JSON", "error": str(e)}), 500

    return jsonify({"quiz": quiz_data}), 200

if __name__ == "__main__":
    app.run(debug=True)
