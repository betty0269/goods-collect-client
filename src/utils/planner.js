export const totalQuantity = goods => goods.reduce((sum,g)=>sum+Number(g.quantity??1),0);
export const expensesFrom = (goods,plans) => [
 ...goods.map(g=>({title:g.product_name||g.character_name,work_name:g.work_name,character_name:g.character_name,date:g.purchase_date,amount:Number(g.purchase_price)})),
 ...plans.filter(p=>p.kind==='order'&&['paid','shipping'].includes(p.status)).map(p=>({...p,date:p.paid_date,amount:Number(p.amount)+Number(p.shipping)}))
];
export const targetNames = value => [...new Map(String(value??'').split('\n').map(t=>t.trim()).filter(Boolean).map(t=>[t.toLowerCase(),t])).values()];
export const setProgress = (plan,goods) => {
 const norm=v=>String(v??'').trim().toLowerCase();
 const targets=targetNames(plan.targets);
 const quantity=Number(plan.quantity??1);
 const matches=goods.filter(g=>norm(g.work_name)===norm(plan.work_name)&&['series_name','goods_type'].every(k=>!norm(plan[k])||norm(g[k])===norm(plan[k])));
 const details=targets.map(name=>({name,owned:totalQuantity(matches.filter(g=>norm(g.character_name)===norm(name))),goal:quantity}));
 const owned=targets.length?details.reduce((sum,d)=>sum+d.owned,0):totalQuantity(matches.filter(g=>!norm(plan.character_name)||norm(g.character_name)===norm(plan.character_name)));
 const goal=targets.length?targets.length*quantity:quantity;
 const count=targets.length?details.reduce((sum,d)=>sum+Math.min(d.owned,d.goal),0):Math.min(owned,goal);
 return {targets,details,owned,goal,count,remaining:goal-count,percent:goal?Math.round(count/goal*100):0};
};
export const foreignCost = (foreign,rate,unit,shipping,fee) => Math.round(Number(foreign)*Number(rate)/Number(unit)+Number(shipping)+Number(fee));
