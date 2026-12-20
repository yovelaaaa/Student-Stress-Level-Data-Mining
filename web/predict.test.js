import test from 'node:test'
import assert from 'node:assert/strict'
import { predict } from './src/predict.js'

const sample = {
  Screen_Time: 7,
  Social_Media_Use: 4,
  Exam_Frequency: 5,
  Assignment_Load: 6,
  Sleep_Hours: 7,
  Family_Support: 6,
  Anxiety_Level: 5,
  Physical_Exercise: 'Yes',
}

test('the SVM classifies both sides of each survey cutoff', () => {
  for (const [screen, exercise, level] of [
    [5, 'Yes', 'Low'],
    [6, 'Yes', 'Medium'],
    [11, 'No', 'Medium'],
  ]) {
    assert.equal(
      predict({ ...sample, Screen_Time: screen, Physical_Exercise: exercise })
        .SVM,
      level,
    )
  }
  for (const [anxiety, level] of [
    [7, 'Medium'],
    [8, 'High'],
  ]) {
    assert.equal(
      predict({
        ...sample,
        Screen_Time: 11,
        Physical_Exercise: 'No',
        Anxiety_Level: anxiety,
      }).SVM,
      level,
    )
  }
})
test('each classifier returns its own prediction', () => {
  const predictions = predict({ ...sample, Screen_Time: 6 })
  assert.equal(Object.keys(predictions).length, 5)
  assert.ok(new Set(Object.values(predictions)).size > 1)
})
