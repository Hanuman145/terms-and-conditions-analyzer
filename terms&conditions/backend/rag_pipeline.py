import os
import json
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate
from langchain_core.documents import Document
from dotenv import load_dotenv

# Load environment variables (like GOOGLE_API_KEY)
load_dotenv()

# We expect the user to have GOOGLE_API_KEY set in their environment
def get_llm():
    # Use gemini-2.5-flash as it's part of the free tier and very fast
    return ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.2)

def get_embeddings():
    return GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-2")

prompt_template = """
You are an expert legal assistant. Your task is to analyze the following Terms and Conditions document.
Identify the "Pros" (benefits, protections, positive aspects for the user) and "Cons" (risks, liabilities, hidden clauses, negative aspects for the user).

Context from the document:
{context}

Question: {question}

Return your response strictly as a JSON object with the following structure. Do not include markdown formatting or backticks outside of the JSON structure itself.
{{
    "pros": ["Pro 1", "Pro 2", ...],
    "cons": ["Con 1", "Con 2", ...]
}}
"""

PROMPT = PromptTemplate(
    template=prompt_template, input_variables=["context", "question"]
)

def run_rag_pipeline(docs):
    """
    Given a list of Langchain Documents, runs the RAG pipeline.
    """
    if not os.environ.get("GOOGLE_API_KEY"):
        return {"error": "GOOGLE_API_KEY is not set in the environment. Please set it to use the Gemini LLM."}

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    splits = text_splitter.split_documents(docs)

    # Create an ephemeral FAISS vector store
    vectorstore = FAISS.from_documents(documents=splits, embedding=get_embeddings())
    
    # Retrieve the most relevant chunks
    retriever = vectorstore.as_retriever(search_kwargs={"k": 5})
    
    llm = get_llm()
    qa_chain = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        chain_type_kwargs={"prompt": PROMPT}
    )
    
    # Run the query
    result = qa_chain.invoke({"query": "What are the pros and cons of these terms and conditions for a user?"})
    response_text = result["result"]
    
    # Attempt to parse JSON response
    try:
        # Strip potential markdown code block markers
        clean_text = response_text.replace("```json", "").replace("```", "").strip()
        parsed_result = json.loads(clean_text)
        return parsed_result
    except json.JSONDecodeError:
        # Fallback if the LLM didn't return valid JSON
        return {
            "pros": ["Could not parse structured pros. Raw response: " + response_text],
            "cons": ["Could not parse structured cons."]
        }

def analyze_document_text(text: str):
    doc = Document(page_content=text, metadata={"source": "text_input"})
    return run_rag_pipeline([doc])

def analyze_pdf_file(pdf_path: str):
    loader = PyPDFLoader(pdf_path)
    docs = loader.load()
    return run_rag_pipeline(docs)
