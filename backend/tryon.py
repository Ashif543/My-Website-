from gradio_client import Client
import sys
import os

person = sys.argv[1]
cloth = sys.argv[2]

client = Client(
    "yisol/IDM-VTON",
    hf_token=os.getenv("HF_TOKEN")
)

# Do NOT specify api_name
result = client.predict(
    person,
    cloth
)

print(result)
