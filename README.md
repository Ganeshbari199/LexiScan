
# LexiScan — C Language Lexical Analyzer

<p align="center">
  <strong>An Interactive Compiler Design Learning Platform</strong>
</p>

<p align="center">
  Analyze C source code, explore tokens, and learn the fundamentals of lexical analysis through an interactive web application.
</p>

<p align="center">
  <a href="https://lexiscan-emyh.onrender.com">Live Demo</a> •
  <a href="https://github.com/Ganeshbari199/LexiScan">GitHub Repository</a>
</p>

---

## Overview

LexiScan is a Python-based web application developed using Flask to perform lexical analysis of C source code and provide an interactive environment for learning Compiler Design.

The application analyzes source code and identifies lexical components such as keywords, identifiers, operators, separators, literals and other supported token categories.

LexiScan also provides learning resources, token statistics, token visualization, flashcards, quizzes and analysis history to help students understand the Lexical Analysis phase of a compiler.

**Live Application:** https://lexiscan-emyh.onrender.com

---

## Features

### Code Analysis
- Analyze C source code through a web interface.
- Enter source code for lexical analysis.
- Load sample code for testing.
- View analysis results interactively.

### Token Identification
- Identify supported keywords.
- Recognize identifiers.
- Detect operators and separators.
- Recognize literals and other supported token categories.
- View extracted tokens in an organized format.

### Token Statistics
- Display token counts.
- Explore token category statistics.
- View categorized analysis results.

### Token Stream and Symbol Table
- View extracted tokens and their categories.
- Explore token analysis results.
- View symbol table functionality available in the application.

### Search and Filtering
- Search token results.
- Filter tokens by category.

### Compiler Design Learning
- Learn the fundamentals of lexical analysis.
- Explore learning guides.
- Understand token classification through examples.

### Interactive Flashcards
- Review Compiler Design concepts.
- Practice token identification.

### Quick Quiz
- Test your understanding of lexical analysis.
- Practice Compiler Design concepts interactively.

### Analysis History
- Explore saved analysis records, if available in the application.

### Responsive Interface
- Modern web interface.
- Interactive components.
- Responsive layout for supported screen sizes.

---

## Screenshots

Screenshots of the application will be added here.

<!-- Add screenshots after uploading them to a screenshots folder in your repository. -->

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | Web application framework |
| HTML5 | Web page structure |
| CSS3 | Styling and interface design |
| JavaScript | Frontend interactivity |
| SQLite | Database storage |
| Regular Expressions | Lexical token recognition |
| Gunicorn | Production application server |
| Render | Web application hosting |

---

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

---

## Installation and Setup

Follow these steps to run LexiScan locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Ganeshbari199/LexiScan.git
```

### 2. Navigate to the Project Directory

```bash
cd LexiScan
```

### 3. Install Dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

### 5. Open in Browser

Open the following address in your browser:

```text
http://127.0.0.1:5000/
```

---

## How to Use

1. Open LexiScan in your browser.
2. Enter C source code or load a sample program.
3. Click the Analyze Code button.
4. View the extracted tokens and their categories.
5. Explore token statistics and token results.
6. Search or filter tokens if available.
7. Explore the learning guide.
8. Practice using flashcards and the quiz.
9. Explore analysis history if available.

---

## Compiler Design Concept: Lexical Analysis

Lexical Analysis is the first phase of the compilation process.

The lexical analyzer reads the source program and groups character sequences into meaningful units called lexemes. These lexemes are classified into tokens such as keywords, identifiers, operators, literals and separators.

The lexical analyzer transforms raw source code into a token stream that can be used by subsequent compiler phases.

### Basic Workflow

```text
Source Code
     |
     v
Lexical Analyzer
     |
     v
Token Recognition
     |
     v
Token Classification
     |
     v
Token Stream
```

---

## Project Objective

The objective of LexiScan is to develop an interactive web-based lexical analyzer that helps students understand the first phase of Compiler Design through practical source code analysis, token visualization and educational learning resources.

---

## Future Scope

- Syntax Analysis and parsing visualization.
- Parse tree demonstrations.
- Semantic Analysis concepts.
- Intermediate Code Generation.
- Improved lexical error handling.
- Advanced symbol table visualization.
- Support for additional programming languages.
- More interactive Compiler Design learning modules.

---

## Deployment

LexiScan is deployed using Render.

**Live Application:** https://lexiscan-emyh.onrender.com

### Deployment Configuration

| Configuration | Value |
|---|---|
| Hosting Platform | Render |
| Framework | Flask |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn app:app` |

---

## Author

Developed as an educational Compiler Design project.

---

## License

This project is intended for educational and learning purposes.
