# Smart Knapsack Solver — Algorithm Explorer

A responsive, dark-themed educational website that solves the **0/1 Knapsack problem** using four algorithms:

1. Brute Force
2. Backtracking
3. Dynamic Programming
4. Branch and Bound

Built with plain HTML, CSS, and JavaScript. No framework or build step is required.

## Run locally

1. Download and unzip this project.
2. Open the `smart-knapsack-algorithm-explorer` folder.
3. Double-click `index.html`, or use VS Code with the Live Server extension.
4. Add items, set the bag capacity, and click **Run all algorithms**.

## Input rules

- Capacity: whole number from 1 to 1,000.
- Number of items: 1 to 20.
- Each item must have a unique, non-empty name.
- Weight: whole number from 1 to 1,000.
- Value: whole number from 1 to 1,000,000.
- Every item can be selected at most once (0/1 knapsack).

The item limit keeps the exponential algorithms suitable for an interactive classroom demonstration.

## Project structure

```text
smart-knapsack-algorithm-explorer/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── algorithms.js
│   └── app.js
└── README.md
```

## Algorithm logic

### 1. Brute Force
Enumerates all `2^n` subsets. It calculates the total weight and value for each subset, ignores subsets over capacity, and keeps the highest-value valid subset.

- Time: `O(n · 2^n)` because there are `2^n` subsets and each subset can require checking up to `n` items.
- Extra space: `O(n)` for the current/best selection.

### 2. Backtracking
Uses recursion. For each item it explores excluding it and including it. An overweight branch is stopped immediately. This is still exponential in the worst case.

- Time: `O(2^n)` worst case.
- Extra space: `O(n)` recursion and selection stack.

### 3. Dynamic Programming
`dp[i][w]` stores the maximum value achievable using the first `i` items and capacity `w`. Each cell compares skipping the current item with taking it. The table is traced backwards to recover the chosen items.

- Time: `O(n · W)`.
- Space: `O(n · W)`.
- `W` is the integer capacity, so this is pseudo-polynomial.

### 4. Branch and Bound
Sorts items by value/weight ratio. A fractional-knapsack upper bound estimates the best possible value below a search node. If the bound cannot beat the best valid solution so far, that branch is pruned.

- Time: `O(2^n)` worst case (plus sorting).
- Space: `O(n)` recursion stack in this depth-first implementation.
- The practical number of explored nodes can be much smaller, but pruning does not change the exponential worst-case bound.

> Complexity note: The comparison panel reports the strict `O(n · 2^n)` time bound for this brute-force implementation. Branch and bound is implemented as depth-first search, so its auxiliary recursion space is `O(n)`.

## Deploy on GitHub Pages

1. Create/sign in to your GitHub account.
2. Create a new **public** repository, for example `smart-knapsack-algorithm-explorer`.
3. Upload `index.html`, `css/`, `js/`, and `README.md` to the repository root (not inside an extra nested project folder).
4. Open repository **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Choose branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. Your public URL will look like:
   `https://YOUR-GITHUB-USERNAME.github.io/smart-knapsack-algorithm-explorer/`

## Deploy on Vercel

1. Push the project to a GitHub repository.
2. Sign in at https://vercel.com/ using your GitHub account.
3. Choose **Add New → Project**, then import the project repository.
4. For this plain HTML/CSS/JS site, leave the framework preset as **Other**. Leave build command and output directory empty/default; the `index.html` is in the project root.
5. Click **Deploy**.
6. Vercel will provide a public URL similar to `https://your-project-name.vercel.app`.

## Viva preparation

Be ready to explain:

- What is the 0/1 Knapsack problem?
- Why can a greedy value/weight choice fail for 0/1 knapsack?
- Why does brute force consider `2^n` subsets?
- How does backtracking stop an overweight path?
- What does a DP table cell represent?
- Why is DP called pseudo-polynomial in capacity?
- What is an upper bound, and why is it safe to prune when it is no better than the current best?
- Why do all four algorithms return the same maximum value?

## Important

This is a static front-end educational project. The algorithms run in the visitor's browser. No server, database, login, or API is needed. Deploying requires you to sign in to your own GitHub/Vercel account and publish the repository.
