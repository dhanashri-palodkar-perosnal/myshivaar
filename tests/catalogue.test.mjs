import test from 'node:test';
import assert from 'node:assert/strict';
import {httpsUrl,approvedLocale,publicCatalogue,matchesQuery} from '../lib/catalogue.mjs';
const sample={id:'test',status:'verified',verified_at:'2026-12-20',category:'Equipment',
 scheme_translations:[{language_code:'en',name:'Farm equipment'},{language_code:'mr',name:'कृषी अवजारे'}],
 scheme_sources:[{source_name:'Example',source_url:'https://example.org/',last_checked_at:'2026-12-20'}],
 scheme_documents:[]};
test('only HTTPS links without credentials',()=>{
 assert.equal(httpsUrl('javascript:alert(1)'),null);
 assert.equal(httpsUrl('https://user:pass@example.org'),null);
 assert.equal(httpsUrl('https://example.org'), 'https://example.org/');
});
test('locale falls back only to reviewed English rows supplied by API',()=>{
 assert.equal(approvedLocale(sample.scheme_translations,'mr').language_code,'mr');
 assert.equal(approvedLocale(sample.scheme_translations,'hi').language_code,'en');
 assert.equal(approvedLocale([],'hi'),null);
});
test('drafts, missing English and missing source provenance are excluded',()=>{
 assert.equal(publicCatalogue([sample]).length,1);
 assert.equal(publicCatalogue([{...sample,status:'draft'},{...sample,scheme_translations:[]},{...sample,scheme_sources:[]}]).length,0);
 assert.throws(()=>publicCatalogue(null));
});
test('multilingual search',()=>{
 const [row]=publicCatalogue([sample]);
 assert.equal(matchesQuery(row,'FARM equipment'),true);
 assert.equal(matchesQuery(row,'अवजारे'),true);
 assert.equal(matchesQuery(row,'tractor'),false);
});
