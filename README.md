# Find & Fix: Electrical Safety Adventure

An educational game designed to teach children (Ages 5+) about electrical safety in public and outdoor environments.

## How to Run on a New PC

Follow these steps to set up the game on your computer:

### 1. Prerequisites
- **Python 3.10+** installed on your system.
- **Git** (optional, for cloning).

### 2. Setup
Clone the repository or download the source code:
```bash
git clone https://github.com/killerbone/Find-Fix.git
cd Find-Fix
```

### 3. Create a Virtual Environment
It is recommended to use a virtual environment to manage dependencies:
```bash
# Create venv
python -m venv venv

# Activate venv (Windows)
.\venv\Scripts\activate

# Activate venv (Mac/Linux)
source venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

### 5. Run the Server
```bash
python manage.py runserver
```

### 6. Play the Game
Open your web browser and go to:
[http://127.0.0.1:8000](http://127.0.0.1:8000)

## Tech Stack
- **Backend**: Django (Python)
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript
- **Theme**: Immersive Dark Mode
