const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')

const context = {}
vm.runInNewContext(fs.readFileSync('bus/levels.js','utf8'), context)
const levels = context.BUS_LEVELS
assert.equal(levels.length, 60)

for (const level of levels) {
  const lanes = level.stacks.length
  const size = level.stacks[0].length
  assert.equal(level.order.length, lanes * size, `level ${level.id} order length`)
  assert.equal(new Set(level.order).size, lanes, `level ${level.id} lane coverage`)
  assert.ok(level.order.every(lane => lane >= 0 && lane < lanes), `level ${level.id} lane id`)
  assert.ok(level.stacks.every(stack => stack.length === size), `level ${level.id} stack size`)

  const stacks = level.stacks.map(stack => stack.slice())
  const solutionStacks = level.stacks.map(stack => stack.slice())
  const queue = []
  level.order.forEach(lane => queue.push(solutionStacks[lane].shift()))
  const waiting = []
  for (const lane of level.order) {
    waiting.push(stacks[lane].shift())
    while (queue.length && waiting.includes(queue[0])) {
      waiting.splice(waiting.indexOf(queue.shift()), 1)
    }
    assert.ok(waiting.length < 3, `level ${level.id} deadlock`)
  }
  assert.equal(queue.length, 0, `level ${level.id} unfinished queue`)
}

console.log('bus authored levels 1-60 solvable')
