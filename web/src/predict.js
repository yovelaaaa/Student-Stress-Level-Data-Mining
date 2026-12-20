import data from './models.json' with { type: 'json' }

const labels = ['Low', 'Medium', 'High']
const winner = (scores) => labels[scores.indexOf(Math.max(...scores))]

function leaf(node, x, strict = false) {
  while (node.length === 4) {
    const [i, cut, left, right] = node
    node = (strict ? x[i] < cut : x[i] <= cut) ? left : right
  }
  return node
}

export function predict(profile) {
  const x = [...data.base]
  data.fields.forEach((key, j) => {
    const i = data.indices[j]
    x[i] =
      key === 'Physical_Exercise'
        ? Number(profile[key] === 'Yes')
        : (profile[key] - data.mean[i]) / data.scale[i]
  })

  // libsvm uses one vote per pair of classes.
  const [weights, intercept] = data.svm
  const votes = [0, 0, 0]
  ;[
    [0, 1],
    [0, 2],
    [1, 2],
  ].forEach(([a, b], k) => {
    const margin = weights[k].reduce(
      (sum, w, i) => sum + w * x[i],
      intercept[k],
    )
    votes[margin > 0 ? a : b]++
  })
  const [means, variances] = data.bayes
  const likelihood = means.map((row, k) =>
    row.reduce((sum, mean, i) => {
      const v = variances[k][i]
      return sum - Math.log(v) - (x[i] - mean) ** 2 / v
    }, 0),
  )

  const floats = x.map(Math.fround)
  const forest = [0, 0, 0]
  for (const tree of data.forest) {
    leaf(tree, floats).forEach((p, i) => {
      forest[i] += p
    })
  }
  const boost = [0.5, 0.5, 0.5]
  data.boost.forEach((tree, i) => {
    boost[i % 3] = Math.fround(
      boost[i % 3] + Math.fround(leaf(tree, floats, true)),
    )
  })
  return {
    SVM: winner(votes),
    XGBoost: winner(boost),
    'Naive Bayes': winner(likelihood),
    'Random Forest': winner(forest),
    'Decision Tree': winner(leaf(data.tree, floats)),
  }
}
