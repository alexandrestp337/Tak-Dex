'use strict';

const {spawnSync} = require('node:child_process');
const {resolve} = require('node:path');
const {readFileSync} = require('node:fs');

const root = resolve(__dirname, '..');
const nodeSuites = [
 'v76/battle', 'v76/data', 'v76/save',
 'v77/acquisition', 'v77/progression', 'v77/ranking', 'v77/round6',
 'v78/dev3-battle', 'v78/dev5-offline', 'v78/dev63-data', 'v78/dev71-moves',
 'v78/web015-planner', 'v78/gen6-save', 'v78/import', 'v78/map-artwork', 'v78/v13-comparison-score',
 'v78/v13-migration', 'v78/v13-planned-moves',
];
const referenceSuite = 'v76/reference';
const referenceSkips = ['Black', 'White', 'Black 2', 'White 2'].map(game =>
 `Public ${game} save against PKTool # SKIP TAKDEX_REFERENCE_SAVES not configured`).sort();

const browserSuites = {
 migration: 'v13-migration',
 'gen6-save': 'gen6-save',
 'gen6-data': 'gen6-breeding',
 'gen6-acquisition': 'gen6-acquisition',
 'gen6-transform': 'gen6-transform',
 'web015-runtime': 'web015-runtime',
 'map-integration': 'map-integration',
 'map-offline-render': 'map-offline-render',
 'map-pack': 'map-pack',
 opponent: 'v13-opponent',
 recovery: 'v13-rc2-recovery',
 evolution: 'v13-rc2-evolution',
 'planner-controls': 'v13-rc4',
 'planner-state': 'v13-rc5',
 'web-corrections': 'v13-web-corrections',
 forecast: 'v13-battle-forecast',
 'move-checker': 'v13-move-checker',
 'battle-artwork-touch': 'bat002-r2',
 'functional': 'final-functional',
 'map-links': 'final-map-links',
 'battle-layout': 'final-visual-battle',
 'battle-navigation': 'ux001',
 'planner-refinements': 'pln001',
 'planner-acquisition-intent': 'pln002-r2',
 'planner-double-coherence': 'pln002-r3',
 'planner-owner-corrections': 'pln001-r2',
 'navigation-origins': 'pln001-r3-navigation',
 'release-indicator': 'pln001-release-indicator',
 'release-visual': 'pln001-release-visual',
};

function run(command, args, options = {}) {
 const result = spawnSync(command, args, {cwd:root, stdio:'inherit', ...options});
 if(result.error)throw result.error;
 if(result.signal)throw Error(`${command} terminated by ${result.signal}`);
 return result;
}

function quick() {
 const files = [...nodeSuites, referenceSuite].map(name => `.github/${name}.test.cjs`);
 const result = run(process.execPath, ['--test', '--test-reporter=tap', ...files], {
  stdio:['inherit','pipe','inherit'], encoding:'utf8', maxBuffer:8*1024*1024,
 });
 process.stdout.write(result.stdout);
 const skips = result.stdout.split('\n')
  .filter(line => /^\s*ok \d+ - .* # SKIP(?:\s|$)/.test(line))
  .map(line => line.trim().replace(/^ok \d+ - /,'')).sort();
 const expected = process.env.TAKDEX_REFERENCE_SAVES ? [] : referenceSkips;
 if(JSON.stringify(skips)!==JSON.stringify(expected)||/^\s*(?:not )?ok \d+ - .* # TODO(?:\s|$)/m.test(result.stdout)){
  throw Error('Unexpected skipped or TODO regression. Only the four named PKTool fixtures may be skipped.');
 }
 return result.status;
}

function browser(args) {
 const [url, ...requested] = args;
 const origin = new URL(url);
 if(origin.protocol!=='http:'||origin.hostname!=='127.0.0.1'||origin.pathname!=='/'||
    origin.username||origin.password||origin.search||origin.hash){
  throw Error('Use a loopback root URL, for example http://127.0.0.1:18776/.');
 }
 const lanes = requested.length ? requested : Object.keys(browserSuites);
 if(lanes.some(name=>!Object.hasOwn(browserSuites,name))||new Set(lanes).size!==lanes.length){
  throw Error(`Select distinct browser lanes from ${Object.keys(browserSuites).join(', ')}.`);
 }
 let status = 0;
 for(const lane of lanes){
  process.stdout.write(`\n[browser] ${lane}\n`);
  const file = `.github/v78/${browserSuites[lane]}-browser.cjs`;
  const env = {...process.env, TD_MAP_URL:origin.href};
  const result = run(process.execPath, [file, origin.href], {env});
  process.stdout.write(`[browser] ${lane} ${result.status===0?'PASS':'FAIL'}\n`);
  if(result.status!==0)status=1;
 }
 return status;
}

function packageUpgrade(baseline) {
 if(!/^[0-9a-f]{40}$/.test(baseline||''))throw Error('Pass the full SHA of the previous deployed Web revision.');
 const verified = run('git', ['rev-parse','--verify',baseline+'^{commit}'], {stdio:'pipe', encoding:'utf8'});
 if(verified.status!==0 || verified.stdout.trim()!==baseline)throw Error('The Web upgrade baseline must be a commit available locally.');
 const priorWorker = run('git', ['show',baseline+':sw.js'], {stdio:'pipe', encoding:'utf8'});
 const cacheVersion = source => source.match(/const NAME='([^']+)'/)?.[1];
 const priorCache = priorWorker.status===0 && cacheVersion(priorWorker.stdout);
 const nextCache = cacheVersion(readFileSync(resolve(root,'sw.js'),'utf8'));
 if(!priorCache||!nextCache||priorCache===nextCache){
  throw Error('The hosted baseline and candidate must both declare different service-worker cache versions.');
 }
 const env = {...process.env, TD_UPGRADE_BASELINE:baseline};
 return run(process.execPath, ['.github/v78/final-functional-package.cjs'],{env}).status;
}

try {
 const [lane='quick', ...args]=process.argv.slice(2);
 if(lane==='quick'&&!args.length)process.exitCode=quick();
 else if(lane==='browser'&&args.length)process.exitCode=browser(args);
 else if(lane==='package'&&args.length===1)process.exitCode=packageUpgrade(args[0]);
 else throw Error('Usage: node .github/regression.cjs [quick | browser URL [suite ...] | package PREVIOUS_WEB_COMMIT]');
} catch(error) {
 console.error(error.message);
 process.exitCode=1;
}
