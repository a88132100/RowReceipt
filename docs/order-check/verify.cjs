"use strict"
const {test} = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8")
const extract = id => html.match(new RegExp('<script[^>]* id="'+id+'">([^]*?)</script>'))[1]
const numeric = extract("numbers"), exact = extract("strings")
const context = {}
vm.runInNewContext(extract("logic"), context)
const lookup = (wire,i) => context.lookup(wire,exact,i)
const a = "9007199254740992", b = "9007199254740993"

test("the numeric wire text contains both unrounded Java IDs", () => {
  assert.ok(numeric.includes(a) && numeric.includes(b))
  assert.notEqual(a,b)
})
test("ordinary parsing collapses both numbers before string conversion", () => {
  assert.deepEqual(JSON.parse(numeric).map(x=>String(x.id)),[a,a])
  assert.equal(lookup(numeric,0).match,true)
  assert.equal(lookup(numeric,1).match,false)
  assert.equal(lookup(numeric,1).returned.item,"TEA")
  assert.equal(lookup(numeric,1).distinct,1)
})
test("string IDs return their own records without changing quantities", () => {
  assert.deepEqual(JSON.parse(exact).map(x=>x.id), [a,b])
  for (const i of [0,1]) {
    const r = lookup(exact,i)
    assert.equal(r.match,true)
    assert.equal(r.returned.item,["TEA","CUP"][i])
    assert.equal(r.returned.count,[2,1][i])
    assert.equal(r.distinct,2)
  }
})
test("nearest safe ID and an exactly representable but unsafe ID stay distinct here", () => {
  const s = '[{"id":9007199254740991},{"id":9007199254740992}]'
  assert.equal(context.lookup(s,s,0).distinct,2)
  assert.equal(Number.isSafeInteger(JSON.parse(s)[1].id),false)
})
test("optional Java output exactly matches both payloads plus 10 signed-long samples",
  {skip: process.env.ORDER_PROOF ? false : "Set ORDER_PROOF to OrderProof.java stdout"},
  () => {
    const rows = fs.readFileSync(process.env.ORDER_PROOF,"utf8").trim().split(/\r?\n/)
    assert.equal(rows[0],numeric)
    assert.equal(rows[1],exact)
    const expected = [1n,42n,2147483647n,2147483648n,2n**53n-1n,2n**53n,2n**53n+1n,
      2n**53n+2n,2n**63n-2n,2n**63n-1n].map(String)
    const got = rows.slice(2).map(x=>JSON.parse(x))
    assert.deepEqual(got.map(x=>x.id),expected)
    assert.ok(got.every(x=>x.count===1))
    assert.equal(new Set(got.map(x=>x.id)).size,10)
  })
