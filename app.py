
from flask import Flask, render_template, request
from lexer import analyze_code
from database import initialize_database, save_analysis, get_history

app = Flask(__name__)

initialize_database()

@app.route("/", methods=["GET", "POST"])
def home():
    tokens = []
    errors = []
    source_code = ""
    history = get_history()

    if request.method == "POST":
        source_code = request.form.get("code", "")

        tokens, errors = analyze_code(source_code)

        if tokens:
            save_analysis(source_code, tokens)

        history = get_history()

    return render_template(
        "index.html",
        tokens=tokens,
        errors=errors,
        code=source_code,
        history=history
    )

if __name__ == "__main__":
    app.run(debug=True)

