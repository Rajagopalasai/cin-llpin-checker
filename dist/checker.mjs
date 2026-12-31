const states = {
  AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh',
  AS:'Assam', BR:'Bihar', CH:'Chandigarh', CG:'Chhattisgarh', CT:'Chhattisgarh',
  DD:'Daman and Diu', DL:'Delhi', DN:'Dadra and Nagar Haveli', GA:'Goa',
  GJ:'Gujarat', HR:'Haryana', HP:'Himachal Pradesh', JK:'Jammu and Kashmir',
  JH:'Jharkhand', KA:'Karnataka', KL:'Kerala', LA:'Ladakh', LD:'Lakshadweep',
  MP:'Madhya Pradesh', MH:'Maharashtra', MN:'Manipur', ML:'Meghalaya',
  MZ:'Mizoram', NL:'Nagaland', OR:'Odisha', OD:'Odisha', PB:'Punjab',
  PY:'Puducherry', RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu', TG:'Telangana',
  TS:'Telangana', TR:'Tripura', UP:'Uttar Pradesh', UT:'Uttarakhand',
  UR:'Uttarakhand', UK:'Uttarakhand', WB:'West Bengal'
}
const types = {
  PLC:'Public limited', PTC:'Private limited', OPC:'One-person company',
  GOI:'Central government company', SGC:'State government company',
  NPL:'Non-profit company', GAP:'Public guarantee company', GAT:'Private guarantee company',
  FTC:'Private foreign subsidiary', FLC:'Public foreign company incorporated in India',
  ULL:'Public unlimited', ULT:'Private unlimited'
}
export function check(raw, year = Number(new Date().toLocaleString('en-US',{year:'numeric',timeZone:'Asia/Kolkata'}))) {
  const id = raw.trim().replace(/[a-z]/g, c=>c.toUpperCase())
  const errors = []
  const row = {id, errors, entity:'Unknown'}
  if (!id) errors.push('Enter a CIN or LLPIN.')
  else if (/\s/.test(id)) errors.push('Remove internal spaces or put each identifier on its own line.')
  else if (id.length <= 12 && (id.includes('-') || /^[A-Z]{3}/.test(id) || id.length===8)) {
    row.entity = 'LLP'
    if (!/^[A-Z]{3}$/.test(id.slice(0,3))) errors.push('LLPIN must start with three letters.')
    if (id[3] !== '-') errors.push('Place a hyphen after the first three letters.')
    if (!/^\d{4}$/.test(id.slice(id[3]==='-'?4:3))) errors.push('LLPIN must end with exactly four digits.')
  } else if (id.length !== 21) {
    errors.push('Found '+id.length+' characters. Use a 21-character CIN or an 8-character LLPIN like AAA-1234.')
  } else {
    row.entity='Company'
    const state=id.slice(6,8), date=id.slice(8,12), type=id.slice(12,15)
    if (!/^[LU]/.test(id)) errors.push('Position 1 must be L (listed) or U (unlisted).')
    if (!/^\d{5}$/.test(id.slice(1,6))) errors.push('Industry code at positions 2–6 must contain five digits.')
    if (!Object.hasOwn(states,state)) errors.push('Unknown state code “'+state+'” at positions 7–8.')
    if (!/^\d{4}$/.test(date) || +date<1850 || +date>year) errors.push('Incorporation year at positions 9–12 must be between 1850 and '+year+'.')
    if (!Object.hasOwn(types,type)) errors.push('Unknown company type “'+type+'” at positions 13–15.')
    if (!/^\d{6}$/.test(id.slice(15))) errors.push('Registration number at positions 16–21 must contain six digits.')
    if (!errors.length) Object.assign(row,{listing:id[0]==='L'?'Listed':'Unlisted',state:states[state],year:date,type:types[type]})
  }
  return row
}

export function batch(input) {
  if (input.length>1000000) throw Error('Split your list into batches of at most 1 million characters.')
  const rows=[]
  const year=Number(new Date().toLocaleString('en-US',{year:'numeric',timeZone:'Asia/Kolkata'}))
  for(const [index,line] of input.split(/\r\n?|\n/).entries()){
    if(!line.trim()) continue
    if(rows.length===10000) throw Error('Check up to 10,000 identifiers at a time. Split this list into smaller batches.')
    rows.push({...check(line,year),line:index+1})
  }
  return rows
}

export function csv(rows){
  const data=[['Line','Identifier','Format','Entity','Listing','State','Year','Company type','Errors']]
  for(const r of rows) data.push([r.line,r.id,r.errors.length?'Invalid':'Valid',r.entity,r.listing,r.state,r.year,r.type,r.errors.join(' ')])
  const quote=value=>'"'+String(value??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
  return data.map(row=>row.map(quote).join(',')).join('\r\n')
}
