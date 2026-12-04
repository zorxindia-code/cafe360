// One-off, read-only import: node scripts/migrate-pressd.mjs <path-to-pressD>
// Copies assets and extracts the menu. CAFE360 never needs this path at runtime.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import crypto from 'node:crypto';
const src=process.argv[2];if(!src)throw new Error('Pass the PRESS\'D project path');
const js=fs.readFileSync(path.join(src,'script.js'),'utf8');
const pick=n=>{const m=js.match(new RegExp(`const ${n}=(\\[.*?\\]);`));return m?vm.runInNewContext(m[1]):[]};
const head=js.slice(0,js.indexOf("const categories=document"));
const {menu,original}=vm.runInNewContext(head+';({menu,original:[...originalMenu].map(([category,items])=>({category,items}))})');
const originalOf=new Map(original.flatMap(c=>c.items.map(i=>[i,c.category])));
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const branded=/^(cold-(?!c4|evian|perrier-bottle|vitamin)|frappe|hot-|juice|mocktail|protein-shake|smoothie-|salad|ice-latte|bowl-(2|4|acai|blue-crash|original|tropical-glow|watermelon-feta)\.|sandwich-.*(?<!-new)\.|menu-cover|our-cafe-cover|pet-friendly|reservation|work-ambience)/;
const dir=f=>/\.mp4$/.test(f)?'videos':/^(work|our-cafe|reservation)/.test(f)?'images/interiors':/^(pet|menu-cover)/.test(f)?'images/gallery':/^(pancake|pastry|protein-bar)/.test(f)?'images/desserts':/^(cold|frappe|hot|ice-|juice|mocktail|protein-shake|smoothie|coffee)/.test(f)?'images/beverages':'images/products';
const skip=/^(Dicon|PressIcon|pressd-(footer-)?logo|instagram|whatsapp)/;
const used=new Set(menu.flatMap(c=>c.items.map(i=>path.basename(i[3]))));
const rows=[],pub={};let n=0,k=0;
for(const f of fs.readdirSync(path.join(src,'assets')).sort()){
  if(f.startsWith('.'))continue;
  const from=path.join(src,'assets',f);
  if(skip.test(f)){rows.push([f,'not copied','old brand / social icon']);k++;continue}
  const served=used.has(f)||/cover|cafe|power-bowl|^smoothies\.|^avocado-toast\.|coffee-matcha/.test(f)&&!/\.mp4/.test(f);
  const to=served?`public/${dir(f)}/${f}`:`source-assets/${f}`;
  fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);n++;
  if(served)pub[f]='/'+to.slice(7);
  const h=crypto.createHash('md5').update(fs.readFileSync(from)).digest('hex');
  if(h!==crypto.createHash('md5').update(fs.readFileSync(to)).digest('hex'))throw new Error('copy mismatch '+f);
  rows.push([f,to,(used.has(f)?'menu image':'extra')+(branded.test(f)?' — **visible PRESS\'D branding**':'')]);
}
const ids=new Set();const products=[];
for(const c of menu)for(const i of c.items){let id=slug(i[0]);if(ids.has(id))id=c.slug+'-'+id;ids.add(id);const d=i[5]||{};const listed=d.ingredients&&!(d.ingredients.length===1&&d.ingredients[0]===i[1]);
 products.push({id,name:i[0],categorySlug:c.slug,subcategory:i[6],sourceCategory:originalOf.get(i),description:i[1],price:i[2],currency:'AED',image:pub[path.basename(i[3])]??null,badge:i[4]||undefined,ingredients:listed?d.ingredients:undefined,size:d.size,nutrition:d.protein||d.carbohydrates||d.calories?{protein:d.protein,carbohydrates:d.carbohydrates,calories:d.calories}:undefined})}
fs.writeFileSync('src/data/products.ts',`// Extracted verbatim from the PRESS'D menu. Original spellings are kept.\nexport type Product = {\n  id: string; name: string; categorySlug: string; subcategory: string; sourceCategory?: string;\n  description: string; price: number; currency: "AED"; image: string | null; badge?: string;\n  ingredients?: string[]; size?: string;\n  nutrition?: { protein?: string; carbohydrates?: string; calories?: string };\n};\n\nexport const products: Product[] = ${JSON.stringify(products,null,2)};\n\nconst options = (rows: [string, number][]) => rows.map(([name, extraPrice]) => ({ name, extraPrice }));\n/** Drink customisation, extra price in AED. */\nexport const drinkOptions = {\n  beans: options(${JSON.stringify(pick('beanOptions'))}),\n  milk: options(${JSON.stringify(pick('milkOptions'))}),\n  syrup: options(${JSON.stringify(pick('syrupOptions'))}),\n};\n`);
fs.writeFileSync('src/data/categories.ts',`export const categories = ${JSON.stringify(menu.map(c=>({slug:c.slug,name:c.category,tagline:c.tagline,subcategories:[...new Set(c.items.map(i=>i[6]))]})),null,2)};\n`);
fs.writeFileSync('docs/asset-migration-report.md',`# Asset migration report\n\nSource: PRESS'D CAFE project (read only). Copied: ${n} files, each checked as an exact copy. Not copied: ${k}.\n\nFiles in \`public/\` can be served by the site. Files in \`source-assets/\` are older versions or videos and are not served.\n\n## Hero cutouts (made for CAFE360)\n\nEach original has three new files: \`NAME.webp\`, \`NAME-640.webp\` and \`NAME-shadow.webp\`. Only the background was removed. Food and plate proportions are unchanged.\n\n| Original | New files |\n|---|---|\n${['avacado-toast-poached-eggs.webp','avacado-toast-salmon.webp','pancake-french-toast.png','pancake-berries.png','pancake-pistachio.png','pancake-nutella.png'].map(f=>`| assets/${f} | public/images/hero/${f.replace(/\..*/,'')}*.webp |`).join('\n')}\n\n## All assets\n\n| Original (assets/) | New path | Notes |\n|---|---|---|\n${rows.map(r=>`| ${r.join(' | ')} |`).join('\n')}\n`);
console.log({copied:n,skipped:k,products:products.length,noImage:products.filter(p=>!p.image).map(p=>p.name),noIngr:products.filter(p=>!p.ingredients).length,nutr:products.filter(p=>p.nutrition).length,branded:rows.filter(r=>/branding/.test(r[2])).length,badges:[...new Set(products.map(p=>p.badge))],cats:menu.map(c=>c.category+':'+c.items.length)});
