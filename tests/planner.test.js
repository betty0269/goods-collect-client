import test from 'node:test';
import assert from 'node:assert/strict';
import {expensesFrom,setProgress,totalQuantity,foreignCost} from '../src/utils/planner.js';
test('기존 굿즈 수량 기본값과 총 수량',()=>assert.equal(totalQuantity([{}, {quantity:3}]),4));
test('결제 완료 및 배송 중만 포함하고 수령 완료 주문은 이중 계산하지 않음',()=>{
 const goods=[{purchase_price:10000,purchase_date:'2026-12-01'}];
 const plans=[{kind:'order',status:'received',amount:10000,shipping:0},{kind:'order',status:'paid',amount:4000,shipping:1000},{kind:'order',status:'reserved',amount:1000,shipping:0}];
 assert.equal(expensesFrom(goods,plans).reduce((sum,p)=>sum+p.amount,0),15000);
});
test('같은 시리즈 및 굿즈 종류에만 매칭하며 중복 목표는 제외',()=>{
 const p={work_name:'작품',series_name:'A',goods_type:'카드',targets:'가\n가\n나'};
 const result=setProgress(p,[{...p,character_name:'가'},{...p,series_name:'B',character_name:'나'}]);
 assert.equal(result.targets.length,2);assert.equal(result.count,1);
});
test('100엔당 환율과 배송비 및 수수료 적용',()=>assert.equal(foreignCost(1800,950,100,3000,1000),21100));

test('수량 목표는 전체 종류 및 시리즈를 허용하고 수량을 합산한다',()=>{const p={work_name:'작품',quantity:5,targets:''};const r=setProgress(p,[{work_name:'작품',quantity:3},{work_name:'작품',quantity:4},{work_name:'다른 작품',quantity:9}]);assert.equal(r.owned,7);assert.equal(r.count,5);assert.equal(r.percent,100);});
test('세트는 캐릭터별 초과 수량으로 부족분을 채우지 않는다',()=>{const p={work_name:'작품',quantity:2,targets:'가\n나\n가',goods_type:'카드'};const r=setProgress(p,[{work_name:'작품',goods_type:'카드',character_name:'가',quantity:5},{work_name:'작품',goods_type:'카드',character_name:'나',quantity:1}]);assert.equal(r.goal,4);assert.equal(r.count,3);assert.equal(r.remaining,1);assert.equal(r.percent,75);});
test('수량 목표는 선택한 캐릭터와 종류 및 시리즈만 집계한다',()=>{const p={work_name:'작품',character_name:'가',goods_type:'카드',series_name:'A',quantity:4,targets:''};const r=setProgress(p,[{...p,quantity:2},{...p,character_name:'나',quantity:5},{...p,series_name:'B',quantity:5}]);assert.equal(r.count,2);assert.equal(r.remaining,2);});
