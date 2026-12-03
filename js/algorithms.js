/* Four exact 0/1 knapsack algorithms. Each returns {value, weight, indices}. */
(function () {
  "use strict";

  function resultFrom(indices, items) {
    const chosen = indices.slice().sort((a, b) => a - b);
    return {
      indices: chosen,
      value: chosen.reduce((sum, i) => sum + items[i].value, 0),
      weight: chosen.reduce((sum, i) => sum + items[i].weight, 0)
    };
  }

  // 1. Brute force: enumerate every subset using a bit mask.
  function bruteForce(items, capacity) {
    const n = items.length;
    let bestIndices = [];
    let bestValue = 0;
    for (let mask = 0; mask < (1 << n); mask++) {
      let weight = 0, value = 0;
      const selected = [];
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) {
          weight += items[i].weight;
          value += items[i].value;
          selected.push(i);
        }
      }
      if (weight <= capacity && value > bestValue) {
        bestValue = value;
        bestIndices = selected;
      }
    }
    return resultFrom(bestIndices, items);
  }

  // 2. Backtracking: recursively include/exclude items; stop when overweight.
  function backtracking(items, capacity) {
    let bestIndices = [];
    let bestValue = 0;
    const chosen = [];
    function search(index, weight, value) {
      if (weight > capacity) return;
      if (index === items.length) {
        if (value > bestValue) {
          bestValue = value;
          bestIndices = chosen.slice();
        }
        return;
      }
      search(index + 1, weight, value);
      chosen.push(index);
      search(index + 1, weight + items[index].weight, value + items[index].value);
      chosen.pop();
    }
    search(0, 0, 0);
    return resultFrom(bestIndices, items);
  }

  // 3. Dynamic programming: dp[i][w] is the best value using first i items
  //    with capacity w. Trace backwards to recover the chosen items.
  function dynamicProgramming(items, capacity) {
    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
    for (let i = 1; i <= n; i++) {
      const item = items[i - 1];
      for (let w = 0; w <= capacity; w++) {
        dp[i][w] = dp[i - 1][w];
        if (item.weight <= w) {
          dp[i][w] = Math.max(dp[i][w], item.value + dp[i - 1][w - item.weight]);
        }
      }
    }
    const selected = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
      if (dp[i][w] !== dp[i - 1][w]) {
        selected.push(i - 1);
        w -= items[i - 1].weight;
      }
    }
    return resultFrom(selected, items);
  }

  // 4. Branch and bound: explore high value/weight items first. A fractional
  //    knapsack upper bound tells us when a branch cannot beat the current best.
  function branchAndBound(items, capacity) {
    const sorted = items.map((item, index) => ({ ...item, index, ratio: item.value / item.weight }))
      .sort((a, b) => b.ratio - a.ratio);
    let bestValue = 0;
    let bestIndices = [];

    function upperBound(level, weight, value) {
      if (weight > capacity) return 0;
      let bound = value;
      let room = capacity - weight;
      for (let i = level; i < sorted.length; i++) {
        const item = sorted[i];
        if (item.weight <= room) {
          room -= item.weight;
          bound += item.value;
        } else {
          bound += item.value * (room / item.weight);
          break;
        }
      }
      return bound;
    }

    function search(level, weight, value, chosen) {
      if (weight <= capacity && value > bestValue) {
        bestValue = value;
        bestIndices = chosen.slice();
      }
      if (level >= sorted.length || upperBound(level, weight, value) <= bestValue) return;

      const item = sorted[level];
      if (weight + item.weight <= capacity) {
        chosen.push(item.index);
        search(level + 1, weight + item.weight, value + item.value, chosen);
        chosen.pop();
      }
      search(level + 1, weight, value, chosen);
    }

    search(0, 0, 0, []);
    return resultFrom(bestIndices, items);
  }

  window.KnapsackAlgorithms = { bruteForce, backtracking, dynamicProgramming, branchAndBound };
})();