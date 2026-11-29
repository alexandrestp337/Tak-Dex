/* Shared retail personal-table slots for the indexed Gen VI forms. */
const assert=require('node:assert/strict');

// PKHeX FormConverter and the Gen VI personal records distinguish these from
// the default index 1 used by single alternate forms.
const alternateIndex={
 'deoxys-defense':2,'deoxys-speed':3,'wormadam-trash':2,
 'rotom-wash':2,'rotom-frost':3,'rotom-fan':4,'rotom-mow':5,
 'castform-rainy':2,'castform-snowy':3,
 'kyurem-black':2,'pumpkaboo-large':2,'pumpkaboo-super':3,'gourgeist-large':2,'gourgeist-super':3,
 'charizard-mega-y':2,'mewtwo-mega-y':2,'floette-eternal':5,
 'pikachu-belle':2,'pikachu-pop-star':3,'pikachu-phd':4,'pikachu-libre':5,'pikachu-cosplay':6
};
function retailIndex(personal,width,name,species,id){
 if(id<=721)return species;
 const form=alternateIndex[name]||1;
 const formStart=personal.readUInt16LE(species*width+0x1C),count=personal[species*width+0x20];
 assert.ok(formStart>0&&form<count,name+' retail form is absent');
 const result=formStart+form-1;
 assert.ok((result+1)*width<=personal.length,name+' retail index');
 return result;
}

module.exports={retailIndex};
