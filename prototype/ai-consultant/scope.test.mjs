import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scopeQuestion} from './public/consultation-scope.mjs';
import {validateInput} from './worker.mjs';
test('specific optional scope question for bookings, stores and apps, in both languages',()=>{
 assert.match(scopeQuestion({type:'website',goal:['booking']}).label,/termínov/);assert.match(scopeQuestion({type:'shop'},'en').label,/stock and orders/);assert.equal(scopeQuestion({type:'app',goal:['booking']}).key,'app');assert.equal(scopeQuestion({type:'website',features:['automation']}).key,'automation');assert.equal(scopeQuestion({type:'website',url:'https://example.com/'}).key,'existing');
});
test('scope answer is optional, bounded and bound to current project question',()=>{
 const a=validateInput({type:'website',goal:['booking'],scopeQuestion:'booking',scopeAnswer:'Dva servisy, bez online platby'});assert.equal(a.scopeAnswer,'Dva servisy, bez online platby');
 assert.equal(validateInput({type:'website',scopeQuestion:'booking',scopeAnswer:'stale'}).scopeAnswer,'');assert.equal(validateInput({type:'website'}).scopeAnswer,'');assert.throws(()=>validateInput({type:'website',scopeQuestion:'website',scopeAnswer:'a'.repeat(501)}));
});
