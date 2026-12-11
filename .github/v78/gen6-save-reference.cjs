// The published pack contains factual layout and name indices, not PKHeX code.
const fs=require('node:fs');
const path=require('node:path');
const {retailIndex}=require('./gen6-form-indices.cjs');
const root=path.resolve(process.argv[2],'PKHeX.Core');
const db=path.resolve(__dirname,'../../db74');
const json=file=>JSON.parse(fs.readFileSync(path.join(db,file+'.json')));
const slug=name=>name.normalize('NFKD').replace(/[\u0300-\u036f']/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const names=(file,last)=>fs.readFileSync(path.join(root,'Resources/text',file),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/).slice(0,last+1).map((name,id)=>id?slug(name):'');
const base=json('gen5-save-names');
const items=names('items/text_Items_en.txt',775).map((name,id)=>base.items[id]||name);
const abilities=names('other/en/text_Abilities_en.txt',191).map((name,id)=>base.abilities[id]||name);
const pokemon=Object.assign({},...[156,157].map(chunk=>json('p'+chunk)));
const versions={};
for(const [tag,id,lastForm,width] of [['xy','XY',10063,64],['ao','AO',10090,80]]){
 const source=fs.readFileSync(path.join(root,'Saves/Access','SaveBlockAccessor6'+id+'.cs'),'utf8');
 const blocks=[...source.matchAll(/new\(bo(?:XY|AO), (\d+), (0x[0-9A-F]+), (0x[0-9A-F]+)\)/g)].map((match,index)=>{
  if(Number(match[1])!==index)throw Error('Unexpected block index');
  return [+match[2],+match[3]];
 });
 if(!blocks.length)throw Error('Missing blocks');
 const personal=fs.readFileSync(path.join(root,'Resources/byte/personal','personal_'+tag));
 const forms={},counts={};
 for(let species=1;species<=721;species++){
  const formCount=personal[species*width+0x20];
  if(formCount>1)counts[species]=formCount;
 }
 for(let dex=10001;dex<=lastForm;dex++){
  const [name,species]=pokemon[dex];
  const index=retailIndex(personal,width,name,species,dex)-personal.readUInt16LE(species*width+0x1c)+1;
  (forms[species]??={})[index]=dex;
 }
 versions[tag]={blocks,forms,counts};
}
process.stdout.write(JSON.stringify({items,abilities,versions})+'\n');
