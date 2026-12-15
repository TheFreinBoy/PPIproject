const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../../src/js/domain');
const task={name:'Звіт',course:'Курс',done:false,enabled:true,due:86400000,created:1};

test('EDU-4: нормалізація й обмеження полів',()=>{
  assert.equal(D.validate('  Звіт  ','Курс').name,'Звіт');
  for(const n of [1,120])assert.equal(D.validate('Я'.repeat(n),'Курс').name.length,n);
  for(const n of ['  ','Я'.repeat(121)])assert.throws(()=>D.validate(n,'Курс'));
  assert.throws(()=>D.validate('Звіт','   '));
});
test('EDU-5, EDU-8: перетин умов, регістр і порядок',()=>{
  const list=[task,{...task,created:2,done:true},{...task,created:3,course:'Інша'}];
  assert.deepEqual(D.filter(list,{q:'зВіТ',course:'Курс',state:'late'},task.due+1),[task]);
  assert.deepEqual(D.filter(list,{q:'немає'},0),[]);
  assert.deepEqual(D.filter(list,{},0).map(t=>t.created),[3,2,1]);
});
test('EDU-7, EDU-10: межа дедлайну та пріоритет виконання',()=>{
  assert.equal(D.status(task,task.due),'new');
  assert.equal(D.status(task,task.due+1),'late');
  assert.equal(D.status({...task,done:true},task.due+1),'done');
  assert.equal(D.status({...task,due:null},task.due+1),'new');
});
test('Київський час узимку, улітку та під час сезонних переходів',()=>{
  assert.equal(D.instant('2025-01-10','12:00'),Date.UTC(2025,0,10,10));
  assert.equal(D.instant('2025-07-10','12:00'),Date.UTC(2025,6,10,9));
  assert.throws(()=>D.instant('2025-03-30','03:30'));
  assert.equal(D.instant('2025-10-26','03:30'),Date.UTC(2025,9,26,0,30));
  assert.throws(()=>D.instant('2025-12-22',''));
  assert.equal(D.instant('',''),null);
});
for(const seconds of [-1,0,1,86399,86400,86401]){
  test('EDU-9 / EDU-20: залишок '+seconds+' с',()=>{
    assert.equal(D.notify(task,task.due-seconds*1000),seconds>0&&seconds<=86400);
  });
}
test('EDU-9: винятки і скидання нагадування після зміни строку',()=>{
  for(const fields of [{done:true},{due:null},{enabled:false},{shown:task.due}])
    assert.equal(D.notify({...task,...fields},0),false);
  const old={...task,shown:task.due};
  assert.equal(D.notify(D.change(old,{...task,name:'Тест'}),0),false);
  assert.equal(D.notify(D.change(old,{...task,due:1000}),0),true);
});
test('EDU-11: статистика порожнього списку та часткового виконання',()=>{
  assert.deepEqual(D.stats([]),{total:0,left:0,done:0,percent:0});
  assert.deepEqual(D.stats(Array.from({length:10},(_,i)=>({done:i<4}))),{total:10,left:6,done:4,percent:40});
});
test('EDU-12: CSV UTF-8, заголовки, коми, лапки, порожня дата',()=>{
  const header='\uFEFF"Назва","Дисципліна","Статус","Дедлайн"\r\n';
  assert.equal(D.csv([],0),header);
  assert.equal(D.csv([{...task,name:'Звіт, "А"',due:null}],0),header+'"Звіт, ""А""","Курс","Нове",""\r\n');
});
test('EDU-6: порожня назва під час редагування відхиляється',()=>{
  const old={...task,shown:null};
  assert.throws(()=>D.change(old,{...task,name:'   '}),/Вкажіть назву/);
  assert.equal(D.change(old,{...task,name:' Нова '}).name,'Нова');
});
