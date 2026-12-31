import {batch,csv} from './checker.mjs'
const $ = id=>document.getElementById(id)
const input=$('input'), size=25
let data=[], visible=[], page=0
function add(parent,tag,text,cls=''){
  const el=document.createElement(tag)
  el.textContent=text
  el.className=cls
  parent.append(el)
  return el
}
$('guide').onclick=()=>document.querySelector('dialog').showModal()
input.onscroll=()=>$('numbers').scrollTop=input.scrollTop
function edit(){
  data=visible=[]
  $('rows').replaceChildren()
  $('total').textContent=$('alert').textContent=''
  $('empty').hidden=false
  $('pages').hidden=$('filters').hidden=$('export').hidden=true
  $('clear').disabled=!input.value
  if(input.value.length>1000000){
    $('alert').textContent='Split your list into batches of at most 1 million characters.'
    $('count').textContent='Too long'
    $('numbers').textContent=''
    return
  }
  const lines=input.value.split('\n')
  $('count').textContent=lines.filter(line=>line.trim()).length.toLocaleString('en-US')+' / 10,000'
  $('numbers').textContent=Array.from({length:Math.min(20000,input.value?lines.length:3)},(_,i)=>i+1).join('\n')
  input.onscroll()
}
input.oninput=edit
$('clear').onclick=()=>{input.value='';edit();input.focus()}
$('sample').onclick=()=>{
  if(input.value.trim()&&!confirm('Replace your current list with sample identifiers?')) return
  input.value=$('input').placeholder+'\nU72900ZZ2020PTC123456\nABC-12X4'
  edit()
  input.focus()
}
$('check').onclick=()=>{
  try{
    data=batch(input.value)
    if(!data.length) throw Error('Enter at least one identifier or try the sample data.')
  }catch(e){$('alert').textContent=e.message;input.focus();return}
  $('empty').hidden=true
  $('total').textContent='('+data.length+')'
  $('filters').hidden=$('export').hidden=false
  $('filters').replaceChildren()
  const good=data.filter(r=>!r.errors.length)
  for(const [name,list] of [['All',data],['Valid',good],['Invalid',data.filter(r=>r.errors.length)]]){
    const button=add($('filters'),'button',name+' ('+list.length+')')
    button.disabled=!list.length
    button.onclick=()=>{
      for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b===button))
      page=0
      visible=list
      render()
    }
  }
  $('filters').firstChild.click()
  $('results').focus({preventScroll:true})
  $('results').scrollIntoView({block:'nearest'})
}
input.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('check').click()}
function render(){
  $('rows').replaceChildren()
  for(const r of visible.slice(page*size,(page+1)*size)){
    const card=add($('rows'),'article','')
    const bar=add(card,'div','','bar')
    add(bar,'code',r.id.length>120?r.id.slice(0,120)+'…':r.id)
    const invalid=r.errors.length>0
    add(bar,'b',invalid?'Invalid':'Valid',invalid?'bad':'')
    add(card,'p','Line '+r.line+' · '+r.entity,'info')
    if(invalid) for(const error of r.errors)add(card,'p',error)
    else if(r.entity==='LLP')add(card,'p','Limited liability partnership. Listing, state and incorporation year are not encoded in an LLPIN.','info')
    else{
      const dl=add(card,'dl','')
      for(const [label,value] of [['Listing',r.listing],['State',r.state],['Incorporated',r.year],['Company type',r.type]]){
        const group=add(dl,'div','')
        add(group,'dt',label)
        add(group,'dd',value)
      }
    }
  }
  $('pages').hidden=visible.length<=size
  $('page').textContent='Page '+(page+1)+' of '+Math.ceil(visible.length/size)
  $('prev').disabled=!page
  $('next').disabled=(page+1)*size>=visible.length
}
for(const [id,step] of [['prev',-1],['next',1]]) $(id).onclick=()=>{
  page+=step
  render()
  $('results').scrollIntoView()
}
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.download='cin-results.csv'
  a.href=URL.createObjectURL(new Blob(['\ufeff',csv(visible)],{type:'text/csv;charset=utf-8'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
