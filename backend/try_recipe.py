"""Run one Transcribe JSON through the recipe logic on your laptop. No deployment needed."""
import json, os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "src"))
os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")
os.environ.setdefault("MODEL_ID", "global.amazon.nova-2-lite-v1:0")
import pipeline
from models import Recipe

with open(sys.argv[1], encoding="utf-8") as f:
    lines = pipeline.segments(json.load(f))
text = "\n".join(f"[{i}] {t}" for i, (_, _, t) in enumerate(lines))
print("WHAT TRANSCRIBE HEARD\n" + text)

recipe = pipeline.ask(f"<transcript>\n{text}\n</transcript>", Recipe, system=pipeline.RULES, timeout=150)
result = pipeline.verify(recipe, lines, frames=[])
with open("result.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)
print("\nINGREDIENTS")
for i in result["ingredients"]:
    print(f"- {i['name']}: {i['quantity']} | {i['source']} | quote found: {i['verified']} | \"{i['her_words']}\"")
print("\nQUESTIONS")
for q in result["questions"]:
    print("-", q["text"])
print("\nFull output saved in result.json")
