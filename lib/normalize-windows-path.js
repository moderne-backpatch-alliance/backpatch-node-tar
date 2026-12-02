// on windows, either \ or / are valid directory separators.
// on unix, \ is a valid character in filenames.
// so, on windows, and only on windows, we replace all \ chars with /,
// so that we can use / as our one and only directory separator char.

// 6.x callers pass null/undefined (e.g. ReadEntry linkpath) where 7.x
// callers guard first, so those must pass through, not become 'null'.
const str = p => p === null || p === undefined ? p : String(p)
const platform = process.env.TESTING_TAR_FAKE_PLATFORM || process.platform
module.exports = platform !== 'win32' ? str
  : p => {
    const s = str(p)
    return s ? s.replace(/\\/g, '/') : s
  }
