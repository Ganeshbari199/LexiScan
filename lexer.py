
import re

KEYWORDS = {
    "int", "float", "char", "double", "void", "if", "else",
    "for", "while", "do", "return", "break", "continue",
    "switch", "case", "default", "const", "sizeof", "long",
    "short", "signed", "unsigned", "struct", "typedef",
    "enum", "union", "static", "extern"
}

TOKEN_RULES = [
    ("COMMENT", r"//[^\n]*|/\*[\s\S]*?\*/"),
    ("STRING", r'"(?:\\.|[^"\\])*"'),
    ("CHAR", r"'(?:\\.|[^'\\])*'"),
    ("FLOAT", r"\d+\.\d+(?:[eE][+-]?\d+)?"),
    ("INTEGER", r"\d+"),
    ("IDENTIFIER", r"[A-Za-z_][A-Za-z0-9_]*"),
    ("OPERATOR", r"==|!=|<=|>=|\+\+|--|&&|\|\||\+=|-=|\*=|/=|%|[+\-*/=<>!&|^~]"),
    ("SEPARATOR", r"[(){}\[\],;:.?]"),
    ("WHITESPACE", r"\s+"),
]

MASTER_PATTERN = re.compile(
    "|".join(
        f"(?P<{name}>{pattern})"
        for name, pattern in TOKEN_RULES
    )
)

def analyze_code(source_code):
    tokens = []
    errors = []
    line_number = 1
    position = 0

    while position < len(source_code):
        match = MASTER_PATTERN.match(source_code, position)

        if not match:
            char = source_code[position]
            errors.append({
                "value": char,
                "line": line_number,
                "message": f"Unrecognized character: {char}"
            })

            if char == "\n":
                line_number += 1

            position += 1
            continue

        token_type = match.lastgroup
        value = match.group()

        if token_type == "WHITESPACE":
            line_number += value.count("\n")

        elif token_type == "COMMENT":
            tokens.append({
                "type": "Comment",
                "value": value,
                "line": line_number
            })
            line_number += value.count("\n")

        else:
            if token_type == "IDENTIFIER" and value in KEYWORDS:
                token_type = "KEYWORD"

            if token_type == "FLOAT":
                token_type = "Float Literal"

            elif token_type == "INTEGER":
                token_type = "Integer Literal"

            elif token_type == "STRING":
                token_type = "String Literal"

            elif token_type == "CHAR":
                token_type = "Character Literal"

            elif token_type == "IDENTIFIER":
                token_type = "Identifier"

            elif token_type == "OPERATOR":
                token_type = "Operator"

            elif token_type == "SEPARATOR":
                token_type = "Separator"

            tokens.append({
                "type": token_type,
                "value": value,
                "line": line_number
            })

        position = match.end()

    return tokens, errors
