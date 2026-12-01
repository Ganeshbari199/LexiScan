# LexiScan — C Language Lexical Analyzer

A Python-based web application for lexical analysis of C source code, combined with interactive Compiler Design learning resources.

## Overview

LexiScan is a web-based lexical analysis tool developed using Python and Flask. It analyzes C source code and identifies different lexical components such as keywords, identifiers, operators, separators, literals and comments.

The platform also provides a student-friendly learning environment with token analysis, learning guides, flashcards, quizzes and analysis history.

## Features

- **C Code Analysis:** Analyze C source code through a web interface.
- **Token Identification:** Identify keywords, identifiers, operators, separators, literals and other supported token categories.
- **Token Statistics:** Display token counts and category statistics.
- **Token Stream:** View extracted tokens and their corresponding categories.
- **Symbol Table:** Explore symbol table functionality provided by the application.
- **Search and Filtering:** Search and filter tokens in the analysis results.
- **CSV Export:** Export token analysis results if supported by the current implementation.
- **Compiler Design Learning Guide:** Learn the fundamentals of lexical analysis.
- **Interactive Flashcards:** Review Compiler Design concepts.
- **Quick Quiz:** Test your understanding of lexical analysis.
- **Analysis History:** View saved analysis records.
- **Responsive Interface:** Use the application through a modern web interface.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | Web application framework |
| HTML5 | Web page structure |
| CSS3 | Styling and interface design |
| JavaScript | Frontend interactivity |
| SQLite | Database storage |
| Regex-based Lexer | Lexical token recognition |

## Project Structure

```text
LexiScan/
│
├── app.py
├── lexer.py
├── database.py
├── lexiscan.db
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Ganeshbari199/LexiScan.git
```

### 2. Navigate to the project directory

```bash
cd LexiScan
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Run the application

```bash
python app.py
```

### 5. Open the application

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## How to Use

1. Open LexiScan in your browser.
2. Enter or load a C source code sample.
3. Click the Analyze Code button.
4. View the extracted token stream.
5. Explore token categories and statistics.
6. Use the learning guide, flashcards and quiz to understand lexical analysis.
7. Explore analysis history if available.

## Compiler Design Concept

Lexical analysis is the first phase of a compiler.

It reads the source code character by character and groups the characters into meaningful sequences called lexemes. These lexemes are classified into tokens such as keywords, identifiers, operators and literals.

The output of lexical analysis is a sequence of tokens that can be used by the subsequent compiler phases.

## Project Objective

The objective of LexiScan is to develop an interactive web-based lexical analyzer that helps students understand the first phase of Compiler Design through practical source code analysis and educational resources.

## Future Scope

- Syntax analysis and parsing visualization.
- Semantic analysis demonstrations.
- Intermediate code generation.
- Improved lexical error handling.
- Advanced symbol table visualization.
- Support for additional programming languages.
- More interactive Compiler Design learning modules.

## Author

Developed as a Compiler Design educational project.

## License

This project is intended for educational and learning purposes.
