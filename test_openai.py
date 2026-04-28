"""Test OpenAI API connection"""
import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

# Initialize client
api_key = os.getenv('OPENAI_API_KEY')
if not api_key:
    print("❌ Error: OPENAI_API_KEY not found in .env file")
    exit(1)

client = OpenAI(api_key=api_key)

print("🔄 Testing OpenAI API connection...")
print(f"Using model: gpt-3.5-turbo\n")

try:
    response = client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {
                "role": "system",
                "content": "You are a helpful poultry health assistant."
            },
            {
                "role": "user",
                "content": "Write a haiku about chickens"
            }
        ],
        max_tokens=100
    )
    
    answer = response.choices[0].message.content
    print("✅ API Connection Successful!\n")
    print(f"Response:\n{answer}\n")
    print("🎉 OpenAI API is ready to use!")
    
except Exception as e:
    print(f"❌ Error: {str(e)}")
    exit(1)
