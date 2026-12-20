"""Plain code that checks what the model wrote against what was actually said."""
import re
import unicodedata
from difflib import SequenceMatcher

WORDS = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8,
         "nine": 9, "ten": 10, "half": 0.5, "quarter": 0.25,
         "ek": 1, "do": 2, "teen": 3, "char": 4, "chaar": 4, "paanch": 5, "aadha": 0.5, "dedh": 1.5,
         "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8,
         "दस": 10, "आधा": 0.5, "आधी": 0.5, "डेढ़": 1.5, "ढाई": 2.5}
UNITS = r"(?:cup|glass|spoon|tablespoon|teaspoon|tbsp|tsp|kg|kilo|gram|g|ml|litre|liter|minute|hour|katori)s?"

def clean(text):
    norm = unicodedata.normalize("NFKC", text.lower())
    return " ".join(re.sub(r"[.,!?।\"']", " ", norm).split())

def heard(phrase, lines):
    """True if the phrase really appears in the transcript lines (small spelling gaps allowed)."""
    p, t = clean(phrase), clean(" ".join(lines))
    if not p or not t:
        return False
    m = SequenceMatcher(None, p, t, autojunk=False).find_longest_match()
    return m.size / len(p) >= 0.8

MIXED = re.compile(r"(\d+)\s+(\d+)\s*/\s*(\d+)")
FRAC = re.compile(r"(\d+)\s*/\s*(\d+)")

def digits(text):
    found = set()
    for w, a, b in MIXED.findall(text):
        if float(b):
            found.add(float(w) + float(a) / float(b))
    text = MIXED.sub(" ", text)
    for a, b in FRAC.findall(text):
        if float(b):
            found.add(float(a) / float(b))
    text = FRAC.sub(" ", text)
    return found | {float(n) for n in re.findall(r"\d+(?:\.\d+)?", text)}

def spoken_numbers(text):
    found = digits(text)
    return found | {float(WORDS[w]) for w in clean(text).split() if w in WORDS}

def written_numbers(text):
    """Digits anywhere, plus English number words that sit next to a unit ('one cup')."""
    found = digits(text)
    near = re.findall(rf"\b(one|two|three|four|five|half|quarter)\b(?:\s+(?:a|an))?\s+{UNITS}\b", text.lower())
    return found | {float(WORDS[w]) for w in near}

def invented(text, transcript):
    return written_numbers(text) - spoken_numbers(transcript)
