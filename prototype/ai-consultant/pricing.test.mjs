import test from "node:test";
import assert from "node:assert/strict";
import { priceScope, estimatePrice, formatPriceRange } from "./public/pricing.mjs";

const basic = {type:"website",goal:[],features:["basic"],languages:"unknown",budget:"unknown"};
test("reasonable starter prices for each project, and blank optional selections", () => {
  for (const [type,min,max] of [["landing",490,990],["website",790,1490],["shop",1690,2990],["app",2490,4490]]) {
    assert.deepEqual(priceScope({type}),{min,max,items:[{key:type,min,max}]});
  }
  assert.equal(estimatePrice(basic), "790 – 1 490 €");
});
test("budget and timeline never inflate the price", () => {
  for (const budget of ["unknown","under2","2to4","4to8","8plus"]) {
    for (const deadline of ["unknown","month","quarter","flex"])
      assert.deepEqual(priceScope({...basic,budget,deadline}),priceScope(basic));
  }
});
test("standard inquiry, basic references and shop catalog are included", () => {
  assert.deepEqual(priceScope({...basic,goal:["leads"],features:["portfolio","forms","basic"]}),priceScope(basic));
  assert.deepEqual(priceScope({type:"shop",goal:["sales"],features:["catalog","forms"],languages:"sk"}),priceScope({type:"shop"}));
});
test("premium brand site covers bespoke €1990 reference but not every site", () => {
  const price = priceScope({...basic,goal:["brand"]});
  assert.equal(price.min,1090);
  assert.equal(price.max,2090);
  assert.ok(price.min <= 1990 && price.max >= 1990);
});
test("multilingual catalog website scoped with automation covers €3490 reference", () => {
  const price = priceScope({type:"website",goal:["brand","leads"],features:["catalog","automation","forms"],languages:"other"});
  assert.equal(price.min,2190);
  assert.equal(price.max,4440);
  assert.ok(price.min <= 3490 && price.max >= 3490);
  assert.deepEqual(price.items.map(i=>i.key),["website","premium","catalog","automation","multilingual"]);
});
test("reservation functionality and automation are distinct from standard contact forms", () => {
  const price = priceScope({type:"website",goal:["booking"],features:["forms","automation"]});
  assert.deepEqual(price.items.map(i=>i.key),["website","booking","automation"]);
  assert.deepEqual([price.min,price.max],[1390,2840]);
  assert.deepEqual(priceScope({type:"app",goal:["booking"],features:["forms","catalog"]}),priceScope({type:"app"}));
});
test("duplicate selections and multilingual choices don't count twice", () => {
  assert.deepEqual(
    priceScope({type:"website",goal:["brand","brand"],features:["automation","automation"],languages:"other"}),
    priceScope({type:"website",goal:["brand"],features:["automation"],languages:"other"})
  );
  for (const lang of ["en","other"])
    assert.equal(priceScope({type:"website",languages:lang}).items.filter(i=>i.key.includes("lingual")).length,1);
});
test("transparent range can be formatted from each scope line",()=>{
  assert.equal(formatPriceRange({min:350,max:750}),"350 – 750 €");
  assert.equal(formatPriceRange({min:999,max:10000}),"999 – 10 000 €");
});
test("line items have bilingual labels and honest scope caveats", async()=>{
  const {priceLabel,priceScopeNote}=await import("./public/pricing.mjs");
  const price=priceScope({type:"website",goal:["brand","booking"],features:["catalog","automation"],languages:"other"});
  for(const item of price.items){
    assert.notEqual(priceLabel(item.key,"sk"),item.key);
    assert.notEqual(priceLabel(item.key,"en"),item.key);
    assert.notEqual(priceLabel(item.key,"sk"),priceLabel(item.key,"en"));
  }
  assert.match(priceScopeNote("en"),/custom integrations/);
  assert.match(priceScopeNote("sk"),/integrácie na mieru/);
});

test("existing changes never imply a priced basic business website without verified project scope",()=>{const v={url:"https://example.org/",reviewIntent:"design",type:"website",budget:"8plus"};assert.equal(priceScope(v).deferred,true);assert.equal(estimatePrice(v,"en"),"After scope confirmation");assert.equal(estimatePrice({type:"website"}),"790 – 1 490 €")});
