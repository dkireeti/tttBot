"""Test connection to free LLM providers for LangChain agent."""
import os
from dotenv import load_dotenv

load_dotenv()

def test_groq():
    """Test Groq (Llama 3) - OpenAI compatible, very fast."""
    try:
        from langchain_groq import ChatGroq
        
        llm = ChatGroq(
            model="llama-3.3-70b-versatile",  # or "llama-3.1-8b-instant" for faster/cheaper
            api_key=os.getenv("GROQ_API_KEY"),
            temperature=0.7,
        )
        
        response = llm.invoke("Say 'Connection successful!' in exactly 3 words.")
        print(f"✅ Groq (Llama 3): {response.content}")
        return True
    except Exception as e:
        print(f"❌ Groq failed: {e}")
        return False

def test_gemini():
    """Test Google Gemini - good free tier."""
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
        
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GEMINI_API_KEY"),
            temperature=0.7,
        )
        
        response = llm.invoke("Say 'Connection successful!' in exactly 3 words.")
        print(f"✅ Gemini: {response.content}")
        return True
    except Exception as e:
        print(f"❌ Gemini failed: {e}")
        return False

def test_openai_compatible():
    """Test any OpenAI-compatible endpoint (Arko, local, etc.)"""
    try:
        from langchain_openai import ChatOpenAI
        
        # Example for Arko (if you have their key)
        arko_key = os.getenv("ARKO_API_KEY")
        if not arko_key:
            print("⚠️  Skipping OpenAI-compatible test: ARKO_API_KEY not set")
            return False
            
        llm = ChatOpenAI(
            base_url="https://api.arko.net/v1",  # Replace with actual Arko endpoint
            api_key=arko_key,
            model="gpt-3.5-turbo",  # Arko might use different model names
            temperature=0.7,
        )
        
        response = llm.invoke("Say 'Connection successful!' in exactly 3 words.")
        print(f"✅ OpenAI-compatible: {response.content}")
        return True
    except Exception as e:
        print(f"❌ OpenAI-compatible failed: {e}")
        return False

def test_groq_with_openai_sdk():
    """
    IMPORTANT: Groq is ALSO OpenAI-compatible!
    You can use ChatOpenAI with Groq's endpoint.
    """
    try:
        from langchain_openai import ChatOpenAI
        
        llm = ChatOpenAI(
            base_url="https://api.groq.com/openai/v1",
            api_key=os.getenv("GROQ_API_KEY"),
            model="llama-3.3-70b-versatile",
            temperature=0.7,
        )
        
        response = llm.invoke("Say 'OpenAI SDK works with Groq!' in exactly 5 words.")
        print(f"✅ Groq via OpenAI SDK: {response.content}")
        return True
    except Exception as e:
        print(f"❌ Groq via OpenAI SDK failed: {e}")
        return False

if __name__ == "__main__":
    print("🔌 Testing LLM connections for LangChain agent...\n")
    
    results = []
    
    # Test based on what's in your .env file
    if os.getenv("GROQ_API_KEY"):
        results.append(("Groq (native)", test_groq()))
        results.append(("Groq via OpenAI SDK", test_groq_with_openai_sdk()))
    else:
        print("⚠️  GROQ_API_KEY not found in .env")
    
    if os.getenv("GEMINI_API_KEY"):
        results.append(("Gemini", test_gemini()))
    else:
        print("⚠️  GEMINI_API_KEY not found in .env")
    
    print("\n" + "="*50)
    print("📊 Summary:")
    for name, success in results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"  {status} - {name}")
    
    if not any(success for _, success in results):
        print("\n💡 No keys found or all tests failed.")
        print("   Get free API keys from:")
        print("   • Groq: https://console.groq.com")
        print("   • Gemini: https://aistudio.google.com")