'use strict'
const { lstatSync, readFileSync, writeFileSync } = require('fs')
const { resolve } = require('path')
const t = require('tap')
const Header = require('../lib/header.js')
const x = require('../lib/extract.js')

const getTar = () => {
  const header = Buffer.alloc(512)
  new Header({
    path: 'drive_relative_hard',
    type: 'Link',
    size: 0,
    linkpath: 'c:../secret.txt',
  }).encode(header, 0)
  return Buffer.concat([header, Buffer.alloc(1024)])
}

const dir = t.testdir({
  'secret.txt': 'ORIGINAL DATA',
  'drive-relative.tar': getTar(),
  out: {},
})
const out = resolve(dir, 'out')

t.test('hard link with a drive-relative .. linkpath is not extracted', async t => {
  const warnings = []
  await x({
    cwd: out,
    file: resolve(dir, 'drive-relative.tar'),
    onwarn: (code, msg) => warnings.push([code, msg]),
  })
  t.throws(() => lstatSync(resolve(out, 'drive_relative_hard')), {
    code: 'ENOENT',
  })
  t.same(warnings, [['TAR_ENTRY_ERROR', "linkpath contains '..'"]])

  writeFileSync(resolve(out, 'drive_relative_hard'), 'OVERWRITTEN')
  t.equal(readFileSync(resolve(dir, 'secret.txt'), 'utf8'), 'ORIGINAL DATA')
})
