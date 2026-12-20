import base64, datetime, hashlib, hmac, json, logging, os, re, secrets
from decimal import Decimal
import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

log = logging.getLogger()
MAX_VIDEO = 300 * 1024 * 1024
_CLIENTS = {}
_GALLERY_CACHE = {"ts": 0.0, "data": None}

def _is_test():
    return os.environ.get("AWS_ACCESS_KEY_ID") == "test"

def s3():
    if _is_test():
        region = os.environ["AWS_REGION"]
        return boto3.client("s3", region_name=region, endpoint_url=f"https://s3.{region}.amazonaws.com",
                            config=Config(signature_version="s3v4", s3={"addressing_style": "virtual"}))
    if "s3" not in _CLIENTS:
        region = os.environ["AWS_REGION"]
        _CLIENTS["s3"] = boto3.client("s3", region_name=region, endpoint_url=f"https://s3.{region}.amazonaws.com",
                                      config=Config(signature_version="s3v4", s3={"addressing_style": "virtual"}))
    return _CLIENTS["s3"]

def table():
    if _is_test():
        return boto3.resource("dynamodb").Table(os.environ["TABLE"])
    if "table" not in _CLIENTS:
        _CLIENTS["table"] = boto3.resource("dynamodb").Table(os.environ["TABLE"])
    return _CLIENTS["table"]

def sfn():
    if _is_test():
        return boto3.client("stepfunctions")
    if "sfn" not in _CLIENTS:
        _CLIENTS["sfn"] = boto3.client("stepfunctions")
    return _CLIENTS["sfn"]

def polly():
    if _is_test():
        return boto3.client("polly")
    if "polly" not in _CLIENTS:
        _CLIENTS["polly"] = boto3.client("polly")
    return _CLIENTS["polly"]

def _json_default(o):
    if isinstance(o, Decimal):
        return int(o) if o == int(o) else float(o)
    raise TypeError(f"Object of type {type(o).__name__} is not JSON serializable")

def reply(code, body):
    return {"statusCode": code, "headers": {"content-type": "application/json"},
            "body": json.dumps(body, ensure_ascii=False, default=_json_default)}

def get_url(key):
    return s3().generate_presigned_url("get_object", ExpiresIn=3600,
                                       Params={"Bucket": os.environ["BUCKET"], "Key": key})

def post_form(key, content_type, max_bytes):
    return s3().generate_presigned_post(
        os.environ["BUCKET"], key, ExpiresIn=900, Fields={"Content-Type": content_type},
        Conditions=[{"Content-Type": content_type}, ["content-length-range", 1, max_bytes]])

def under_daily_limit():
    try:
        table().update_item(
            Key={"pk": f"LIMIT#{datetime.date.today()}"}, UpdateExpression="ADD n :one",
            ConditionExpression="attribute_not_exists(n) OR n < :max",
            ExpressionAttributeValues={":one": 1, ":max": int(os.environ["DAILY_LIMIT"])})
        return True
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return False
        raise

def upload(body):
    seconds = body.get("frameSeconds", [])
    if not (isinstance(seconds, list) and len(seconds) <= 300
            and all(isinstance(s, int) and 0 <= s <= 600 for s in seconds)):
        return reply(400, {"error": "Video must be 10 minutes or shorter."})
    if body.get("consent") is not True:
        return reply(400, {"error": "Please confirm the cook agreed to be recorded."})
    if not under_daily_limit():
        return reply(429, {"error": "Today's upload limit is reached. Try the sample recipe."})
    rid, key = secrets.token_hex(8), secrets.token_urlsafe(24)
    table().put_item(Item={"pk": f"RECIPE#{rid}", "status": "UPLOADING", "attempt": 0,
                           "keyHash": hashlib.sha256(key.encode()).hexdigest(), "updates": []})
    return reply(200, {
        "recipeId": rid, "editKey": key,
        "video": post_form(f"videos/{rid}.mp4", "video/mp4", MAX_VIDEO),
        "frames": {s: post_form(f"frames/{rid}/{s:05d}.jpg", "image/jpeg", 300_000) for s in seconds}})

def view(rid, item):
    out = {"status": item["status"], "stage": item.get("stage"), "error": item.get("error"),
           "updates": item.get("updates", [])}
    if item["status"] == "READY":
        recipe = json.loads(item["recipe"])
        for ing in recipe["ingredients"]:
            if "gesture" in ing:
                ing["gesture"]["url"] = get_url(ing["gesture"]["frame"])
        for step in recipe["steps"]:
            if step.get("frame"):
                step["frameUrl"] = get_url(step["frame"])
        out.update(recipe=recipe, videoUrl=get_url(f"videos/{rid}.mp4"))
    return reply(200, out)

def process(rid, item):
    if item["status"] not in ("UPLOADING", "FAILED"):
        return reply(202, {"status": item["status"]})
    try:
        s3().head_object(Bucket=os.environ["BUCKET"], Key=f"videos/{rid}.mp4")
    except ClientError:
        return reply(409, {"error": "The video has not finished uploading."})
    attempt = int(item["attempt"]) + 1
    if attempt > 3:
        return reply(429, {"error": "This video failed three times. Please record a new one."})
    try:
        table().update_item(
            Key={"pk": f"RECIPE#{rid}"}, UpdateExpression="SET #s = :p, attempt = :a REMOVE #e",
            ConditionExpression="attempt = :old",          # stops a double click starting two runs
            ExpressionAttributeNames={"#s": "status", "#e": "error"},
            ExpressionAttributeValues={":p": "PROCESSING", ":a": attempt, ":old": attempt - 1})
    except ClientError as e:
        if e.response["Error"]["Code"] == "ConditionalCheckFailedException":
            return reply(202, {"status": "PROCESSING"})
        raise
    sfn().start_execution(
        stateMachineArn=os.environ["STATE_MACHINE"], name=f"{rid}-{attempt}",
        input=json.dumps({"recipeId": rid}))
    return reply(202, {"status": "PROCESSING"})

def add_update(rid, item, body):
    target, value = body.get("target"), str(body.get("value", "")).strip()
    if not (re.fullmatch(r"(ingredient|step|question):\d{1,2}", str(target)) and 0 < len(value) <= 300
            and body.get("by") in ("cook", "family")):
        return reply(400, {"error": "Invalid update."})
    if len(item.get("updates", [])) >= 100:
        return reply(429, {"error": "Too many edits on this recipe."})
    entry = {"target": target, "value": value, "by": body["by"],
             "when": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    table().update_item(Key={"pk": f"RECIPE#{rid}"},
                        UpdateExpression="SET updates = list_append(updates, :u)",
                        ExpressionAttributeValues={":u": [entry]})
    return reply(200, entry)

def speak(rid, item, body):
    lang, n = body.get("lang"), body.get("step")
    steps = json.loads(item.get("recipe", "{}")).get("steps", [])
    if lang not in ("hi", "en") or not isinstance(n, int) or not 0 <= n < len(steps):
        return reply(400, {"error": "Unknown step or language."})
    key = f"audio/{rid}/{n}-{lang}.mp3"
    try:
        s3().head_object(Bucket=os.environ["BUCKET"], Key=key)
    except ClientError:
        audio = polly().synthesize_speech(
            Text=steps[n][f"text_{lang}"][:600], VoiceId="Kajal", Engine="neural",
            LanguageCode=f"{lang}-IN", OutputFormat="mp3")["AudioStream"].read()
        s3().put_object(Bucket=os.environ["BUCKET"], Key=key, Body=audio, ContentType="audio/mpeg")
    return reply(200, {"audioUrl": get_url(key)})

def delete(rid):
    bucket = os.environ["BUCKET"]
    for prefix in (f"videos/{rid}.", f"transcripts/{rid}.", f"frames/{rid}/", f"audio/{rid}/"):
        for page in s3().get_paginator("list_objects_v2").paginate(Bucket=bucket, Prefix=prefix):
            for obj in page.get("Contents", []):
                s3().delete_object(Bucket=bucket, Key=obj["Key"])
    table().delete_item(Key={"pk": f"RECIPE#{rid}"})
    return reply(200, {"deleted": True})

def gallery_list():
    now = datetime.datetime.now(datetime.timezone.utc).timestamp()
    if not _is_test() and _GALLERY_CACHE["data"] is not None and now - _GALLERY_CACHE["ts"] < 15:
        return reply(200, _GALLERY_CACHE["data"])
    item = table().get_item(Key={"pk": "GALLERY#INDEX"}).get("Item")
    entries = item.get("entries", []) if item else []
    out = []
    for entry in entries:
        row = dict(entry)
        thumb_key = row.pop("thumbKey", None)
        if thumb_key and not row.get("thumb"):
            row["thumb"] = get_url(thumb_key)
        out.append(row)
    if not _is_test():
        _GALLERY_CACHE.update(ts=now, data=out)
    return reply(200, out)

def publish(rid, item, body):
    if item.get("status") != "READY":
        return reply(409, {"error": "Recipe is not ready to publish yet."})
    recipe = json.loads(item["recipe"])
    thumb_key = None
    thumb_data = body.get("thumb")
    if isinstance(thumb_data, str) and thumb_data.startswith("data:image/jpeg;base64,"):
        raw_bytes = base64.b64decode(thumb_data.split(",", 1)[1])
        if 0 < len(raw_bytes) <= 500_000:
            thumb_key = f"frames/{rid}/thumb.jpg"
            s3().put_object(Bucket=os.environ["BUCKET"], Key=thumb_key, Body=raw_bytes, ContentType="image/jpeg")
    counts = {"said": 0, "shown": 0, "not_said": 0, "answered": 0}
    for ing in recipe.get("ingredients", []):
        if ing.get("corrected"):
            counts["answered"] += 1
        elif ing.get("quantity") is None:
            counts["not_said"] += 1
        elif ing.get("source") == "shown":
            counts["shown"] += 1
        elif ing.get("source") == "said":
            counts["said"] += 1
        else:
            counts["not_said"] += 1
    steps = recipe.get("steps", [])
    duration_sec = max([int(s.get("end", 0)) for s in steps], default=0)
    entry = {
        "slug": rid,
        "title": recipe.get("title", "Untitled recipe"),
        "cook": recipe.get("cook") or {"name": "Home cook"},
        "tags": [],
        "duration_sec": duration_sec,
        "thumbKey": thumb_key,
        "counts": counts,
        "video": {"kind": "file", "url": ""},
    }
    existing = table().get_item(Key={"pk": "GALLERY#INDEX"}).get("Item")
    entries = [e for e in (existing.get("entries", []) if existing else []) if e.get("slug") != rid]
    entries.insert(0, entry)
    table().put_item(Item={"pk": "GALLERY#INDEX", "entries": entries[:24]})
    _GALLERY_CACHE.update(ts=0.0, data=None)
    return reply(200, {"published": True, "slug": rid})

def route(event):
    method = event["requestContext"]["http"]["method"]
    if method == "OPTIONS":
        return {"statusCode": 204, "body": ""}
    path = event["rawPath"].strip("/").split("/")
    try:
        body = json.loads(event.get("body") or "{}")
        assert isinstance(body, dict)
    except (ValueError, AssertionError):
        return reply(400, {"error": "Invalid request."})
    if method == "GET" and path == ["gallery"]:
        return gallery_list()
    if method == "POST" and path == ["uploads"]:
        return upload(body)
    if len(path) < 2 or path[0] != "recipes" or not re.fullmatch(r"[0-9a-f]{16}", path[1]):
        return reply(404, {"error": "Not found."})
    rid, action = path[1], "/".join(path[2:])
    item = table().get_item(Key={"pk": f"RECIPE#{rid}"}).get("Item")
    if not item:
        return reply(404, {"error": "This recipe does not exist or was deleted."})
    if method == "GET" and not action:          # anyone with the link can read
        return view(rid, item)
    if method == "POST" and action == "speak":
        return speak(rid, item, body)
    sent = event["headers"].get("x-edit-key", "")
    if not hmac.compare_digest(hashlib.sha256(sent.encode()).hexdigest(), item["keyHash"]):
        return reply(403, {"error": "Only the person who uploaded this recipe can change it."})
    if method == "POST" and action == "process":
        return process(rid, item)
    if method == "POST" and action == "publish":
        return publish(rid, item, body)
    if method == "POST" and action == "updates":
        return add_update(rid, item, body)
    if method == "DELETE" and not action:
        return delete(rid)
    return reply(404, {"error": "Not found."})

def handler(event, _context):
    try:
        return route(event)
    except Exception:
        log.exception("request failed")
        return reply(500, {"error": "Something went wrong. Please try again."})
