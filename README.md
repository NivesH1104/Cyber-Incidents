# IncidentIQ
Cyber incident operations dashboard with interactive implementations of core data structures and algorithms, built in vanilla JavaScript.
IncidentIQ is a client-side incident management platform that pairs a practical operations dashboard with from-scratch implementations of classic data structures and algorithms, all running on the same incident dataset.

## Features
- Create, view, edit, and delete incident records
- Fields: country, year, target industry, financial loss (USD millions), affected users, resolution time (hours)
- Form validation, text search, multi-field filtering, and sortable columns
- Persistent storage in the browser via `localStorage`
- Overview dashboard with summary statistics and an industry impact snapshot
- Preloaded with 25 sample incidents (2017-2024)

### Phase 1: Linear Structures
- **Singly linked list:** insert at end, search by any field, update, delete, display, and size
- **Queue:** enqueue, dequeue, peek, and display (FIFO incident processing)
- **Stack:** push, pop, peek, display, and clear (LIFO system action history)
- **Bracket validation:** stack-based balanced-expression checker with a push/pop trace
- **Recursion:** recursive count, sum, and maximum analysis over the linked list

### Phase 2: Trees and Graphs
- **Binary tree:** level-order insertion, with resolution time as the node value
- **Binary search tree:** keyed on financial loss, with insert, search, and search-path highlighting
- **Inorder traversal:** animated Left, Root, Right walk
- **Graph:** undirected country-to-industry graph with an adjacency list
- **BFS and DFS:** animated traversal trees showing visit order and levels

### Phase 3: Search, Sort, and Analytics
- **Linear search** for text and categorical fields
- **Binary search** for exact values in numeric fields
- **Sorting:** Insertion Sort and Merge Sort, with no built-in `sort()`
- **Priority processing:** impact-per-hour scoring
- **Analytics:** filterable charts for financial loss, resolution time, and affected users
- **Insights:** country and industry comparisons, rule-based risk classification (High / Medium / Low), and key findings including loss-vs-users correlation

### Phase 4: Optimization
- **Greedy algorithm:** selects incidents under a response-hour budget and an incident-count limit
- Criteria: combined impact per response hour, or shortest resolution time
- Execution chart showing each incident as selected or skipped

## Tech Stack
- HTML5
- CSS3
- JavaScript (ES6+)
- No frameworks, libraries, or build tools

Fonts (DM Sans and Manrope) are loaded from Google Fonts; the app falls back to system fonts if offline.

## Getting Started
```bash
# Clone the repository
git clone https://github.com/<your-username>/incidentiq.git
cd incidentiq
```

Then open `index.html` in any modern browser. No installation or build step is required.

To serve it locally instead:

```bash
# Python 3
python -m http.server 8000
# then visit http://localhost:8000
```

## Project Structure
```
incidentiq/
├── index.html   # Application markup and views
├── styles.css   # Styling and responsive layout
└── app.js       # Data structures, algorithms, and UI logic
```

## Data Storage
Incident records are stored in your browser's `localStorage` under the key `incidentiq.records.v1`. Clearing site data resets the app to the original sample dataset.
