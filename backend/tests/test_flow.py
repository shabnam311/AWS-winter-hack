import io, json, os, sys
import boto3, pytest
from moto import mock_aws

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
os.environ.update(AWS_REGION="ap-south-1", AWS_DEFAULT_REGION="ap-south-1", TABLE="t", BUCKET="media-test",
                  MODEL_ID="m", DAILY_LIMIT="2", AWS_ACCESS_KEY_ID="test", AWS_SECRET_ACCESS_KEY="test")
import api, checks, pipeline
from models import Gesture, Ingredient, Question, Recipe, Step

def word(t, s):
    return {"type": "pronunciation", "start_time": str(s), "end_time": str(s + 0.4),
            "alternatives": [{"content": t}]}

WORDS = [word(w, 1 + i * 0.5) for i, w in enumerate("thoda sa ghee dalo".split())] + \
        [word(w, 10 + i * 0.5) for i, w in enumerate("ek glass doodh".split())]

FAKE = Recipe(title="Halwa", ingredients=[
    Ingredient(name="ghee", her_words="thoda sa ghee", segments=[0], quantity="1 tablespoon"),
    Ingredient(name="milk", her_words="ek glass doodh", segments=[1], quantity="1 glass"),
    Ingredient(name="saffron", her_words="kesar daalo", segments=[1], quantity="a pinch")],
    steps=[Step(text_en="Add 2 tablespoons ghee", checks=[], segments=[0],
                timer_seconds=60)],
    questions=[Question(text="How much ghee?", ingredient=0)])

@pytest.fixture
def aws():
    with mock_aws():
        boto3.client("s3").create_bucket(Bucket="media-test",
            CreateBucketConfiguration={"LocationConstraint": "ap-south-1"})
        boto3.client("dynamodb").create_table(TableName="t", BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": "pk", "AttributeType": "S"}],
            KeySchema=[{"AttributeName": "pk", "KeyType": "HASH"}])
        machine = boto3.client("stepfunctions").create_state_machine(
            name="p", roleArn="arn:aws:iam::123456789012:role/r",
            definition=json.dumps({"StartAt": "A", "States": {"A": {"Type": "Succeed"}}}))
        os.environ["STATE_MACHINE"] = machine["stateMachineArn"]
        yield

def call(method, path, body=None, key=""):
    r = api.handler({"requestContext": {"http": {"method": method}}, "rawPath": path,
                     "headers": {"x-edit-key": key}, "body": json.dumps(body or {})}, None)
    return r["statusCode"], json.loads(r["body"])

def test_whole_journey(aws, monkeypatch):
    code, up = call("POST", "/uploads", {"frameSeconds": [0, 2, 4], "consent": True})
    rid, key = up["recipeId"], up["editKey"]
    assert code == 200
    assert call("POST", f"/recipes/{rid}/process", key="wrong")[0] == 403
    assert call("POST", f"/recipes/{rid}/process", key=key)[0] == 409      # no video yet
    s3 = boto3.client("s3")
    s3.put_object(Bucket="media-test", Key=f"videos/{rid}.mp4", Body=b"v")
    for s in (0, 2, 4):
        s3.put_object(Bucket="media-test", Key=f"frames/{rid}/{s:05d}.jpg", Body=b"j")
    s3.put_object(Bucket="media-test", Key=f"transcripts/{rid}.json",
                  Body=json.dumps({"results": {"items": WORDS}}))
    assert call("POST", f"/recipes/{rid}/process", key=key)[0] == 202
    assert call("POST", f"/recipes/{rid}/process", key=key)[1]["status"] == "PROCESSING"

    monkeypatch.setattr(pipeline, "ask", lambda c, schema, system=None, **kw:
                        FAKE if schema is Recipe else pipeline.VisualBatch(servings=2, items=[pipeline.VisualItem(index=0, image=2, estimated_quantity="~1 tbsp", note="A small spoonful.")]))
    monkeypatch.setattr(pipeline, "translate_doc", lambda doc: None)   # Amazon Translate is not mocked
    pipeline.handler({"recipeId": rid}, None)
    ghee, milk, saffron = call("GET", f"/recipes/{rid}")[1]["recipe"]["ingredients"]
    assert ghee["quantity"] == "~1 tbsp" and ghee["source"] == "shown"     # invented amount removed, then estimated from a frame
    assert milk["quantity"] == "1 glass" and milk["source"] == "said"
    assert saffron["verified"] is False and saffron["quantity"] is None    # never said
    step = call("GET", f"/recipes/{rid}")[1]["recipe"]["steps"][0]
    assert step["needs_review"] and step["timer_seconds"] is None

    assert call("POST", f"/recipes/{rid}/updates", {"target": "question:0", "value": "2 spoons", "by": "cook"}, key)[0] == 200
    assert call("GET", f"/recipes/{rid}")[1]["updates"][0]["by"] == "cook"
    assert call("DELETE", f"/recipes/{rid}", key=key)[0] == 200
    assert call("GET", f"/recipes/{rid}")[0] == 404
    assert "Contents" not in s3.list_objects_v2(Bucket="media-test")

def test_limits_and_bad_input(aws):
    assert call("POST", "/uploads", {"frameSeconds": [0]})[0] == 400                  # no consent
    assert call("POST", "/uploads", {"frameSeconds": [9999], "consent": True})[0] == 400
    ok = {"frameSeconds": [0], "consent": True}
    assert [call("POST", "/uploads", ok)[0] for _ in range(3)] == [200, 200, 429]
    assert call("GET", "/recipes/../etc")[0] == 404

def test_number_check():
    assert checks.invented("add one cup milk", "doodh dalo") == {1.0}
    assert not checks.invented("1 glass", "ek glass doodh")
    assert not checks.invented("Add one more stir", "stir it")
    assert not checks.invented("1/2 teaspoon", "aadha teaspoon cocoa")
    assert not checks.invented("1 1/2 cups", "dedh cup doodh")
    assert not checks.invented("2 teaspoons", "do teaspoon brown sugar")
    assert not checks.invented("3 cubes", "teen cube dark chocolate")
    assert checks.invented("4 cups", "ek cup doodh") == {4.0}

def test_translate_doc_adds_languages_and_keeps_quotes(monkeypatch):
    class FakeTranslate:
        def translate_text(self, Text, SourceLanguageCode, TargetLanguageCode):
            return {"TranslatedText": "\n".join(f"[{TargetLanguageCode}] {t}" for t in Text.split("\n"))}
    real = boto3.client
    monkeypatch.setattr(pipeline.boto3, "client",
                        lambda name, *a, **k: FakeTranslate() if name == "translate" else real(name, *a, **k))
    doc = {"ingredients": [{"name": "ghee", "her_words": "thoda sa ghee"}],
           "steps": [{"text_en": "Heat the ghee", "checks": ["it smells nutty", "it shines"]}],
           "warnings": []}
    pipeline.translate_doc(doc)
    assert doc["ingredients"][0]["name_ta"] == "[ta] ghee"
    assert doc["steps"][0]["text_hi"] == "[hi] Heat the ghee"
    assert doc["steps"][0]["checks_te"] == ["[te] it smells nutty", "[te] it shines"]
    assert doc["ingredients"][0]["her_words"] == "thoda sa ghee"      # quote untouched
    assert doc["warnings"] == []

def test_translate_failure_falls_back_with_warning(monkeypatch):
    class Broken:
        def translate_text(self, **kw):
            raise RuntimeError("no translate")
    monkeypatch.setattr(pipeline.boto3, "client", lambda name, *a, **k: Broken())
    doc = {"ingredients": [], "steps": [{"text_en": "Stir", "checks": []}], "warnings": []}
    pipeline.translate_doc(doc)
    assert len(doc["warnings"]) == 3 and "text_ta" not in doc["steps"][0]

def test_no_estimate_without_a_frame(aws, monkeypatch):
    monkeypatch.setattr(pipeline, "estimate_from_video", lambda f, t, title: (["frames/x/00000.jpg"], pipeline.VisualBatch(items=[pipeline.VisualItem(index=0, image=None, estimated_quantity="unclear", note="")])))
    doc = pipeline.verify(FAKE.model_copy(deep=True), [(1.0, 2.0, "thoda sa ghee dalo"), (10.0, 11.0, "ek glass doodh")], [(0, "frames/x/00000.jpg")])
    ghee = doc["ingredients"][0]
    assert ghee["quantity"] is None and ghee["source"] == "not_said"
