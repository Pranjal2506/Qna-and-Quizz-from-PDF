import os
from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.chains import RetrievalQA
from dotenv import load_dotenv
import json
from jsonschema import validate, ValidationError


text_splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=150)
embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")
llm = ChatGoogleGenerativeAI(model="gemini-flash-latest", google_api_key=api_key, temperature=0.7)

quiz_schema = {
    "type": "array",
    "items": {
        "type": "object",
        "properties": {
            "question": {"type": "string"},
            "options": {
                "type": "array",
                "items": {"type": "string"},
                "minItems": 4,
                "maxItems": 4
            },
            "correct_answer": {"type": "string"}
        },
        "required": ["question", "options", "correct_answer"]
    }
}


def read_pdf(path):
    loader = PyPDFLoader(path)
    docs = loader.load()
    return docs

def split_chunks(docs):
    chunks = text_splitter.split_documents(docs)
    return chunks

def get_qa_chain(chunks):
    vectorstore = FAISS.from_documents(chunks, embeddings)
    retriever = vectorstore.as_retriever(search_kwargs={"k": 3})
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        retriever=retriever,
        chain_type="stuff"
    )
    return qa_chain

def ans_query(qa_chain, query):
    ans = qa_chain.invoke({"query": query})
    return ans["result"]

def generate_quiz(text):
    prompt = f"""
    You are a quiz generator. Based on the text below, create **10 multiple-choice questions**.
    Each question must have exactly **4 options** (A, B, C, D) and **one correct answer**.

    Text:
    {text}  # limit to avoid overflow

    Return output as JSON:
    [
      {{
        "question": "...",
        "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
        "correct_answer": "B"
      }},
      ...
    ]
    
    Instructions:
    - Ensure there is no markdown formatting in the output.
    - Validate the output against this JSON schema: {json.dumps(quiz_schema)}
    - Do not include any explanations or additional text, only return the JSON array.
    - I want to use the response programmatically, so strict adherence to the format is crucial.
    """
    response = llm.invoke(prompt)
    quiz_str = response.text()
    if quiz_str.startswith("```json"):
        quiz_str = quiz_str.strip("```json").strip("```").strip()
    return quiz_str
