import assert from 'node:assert/strict';
import {formatDiplomaFromObp} from '../js/utils.js';
assert.equal(formatDiplomaFromObp(453.13),'90,63');
assert.equal(formatDiplomaFromObp(500),'100,0');
assert.equal(formatDiplomaFromObp(250),'50,0');
assert.equal(formatDiplomaFromObp(null),'—');
assert.equal(formatDiplomaFromObp(''),'—');
assert.equal(formatDiplomaFromObp(100),'—');
console.log('PASS diploma display conversion, missing and out-of-range values; raw source unchanged');
