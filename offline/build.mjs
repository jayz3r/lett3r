import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

// Run from the Next.js project root after npm run build.
const root = process.cwd();
const exported = path.join(root, "out");
const web = process.argv[2] === "--web";
const destination = web ? path.join(process.argv[3] ?? "web", "index.html")
  : process.argv[2] ?? "Letter-2027.html";
const assets = path.join(path.dirname(destination), "assets");
if (web) fs.mkdirSync(assets, {recursive:true});
function read(url) {
  return fs.readFileSync(path.join(exported, url));
}
const types = {".svg":"image/svg+xml",".webp":"image/webp",".mp3":"audio/mpeg",".mp4":"video/mp4",".woff2":"font/woff2"};
function embed(url) {
  const type = types[path.extname(url)];
  if (!type) throw Error("Unexpected resource " + url);
  const bytes = read(url);
  if (web) {
    const filename = createHash("sha256").update(bytes).digest("hex").slice(0,20) + path.extname(url);
    fs.writeFileSync(path.join(assets,filename),bytes);
    return "./assets/" + filename;
  }
  return "data:" + type + ";base64," + bytes.toString("base64");
}

const original = read("/index.html").toString();
const styles = [...original.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)];
if (!styles.length) throw Error("Expected CSS from the Next.js export");
const css = styles.map(([,file]) => read(file).toString()
  .replace(/,url\([^)]*\.woff\) format\(["']?woff["']?\)/g,"")
  .replace(/url\((["']?)(\/[^)"']+)\1\)/g,(_,q,url)=>"url("+embed(url)+")")).join("\n");

const result = await build({
  stdin: {
    contents: 'import { createRoot } from "react-dom/client"; import Experience from "./components/Experience"; createRoot(document.getElementById("root")).render(<Experience />);',
    resolveDir:root,loader:"tsx"
  },
  tsconfig:path.join(root,"tsconfig.json"),bundle:true,write:false,jsx:"automatic",
  minify:true,legalComments:"inline",platform:"browser",target:"es2020",
  define:{"process.env.NODE_ENV":'"production"'}
});
const source = result.outputFiles[0].text;
if (!source.includes('"/reflections.mp3"')) throw Error("Missing song");
const script = source.replaceAll('"/reflections.mp3"',JSON.stringify(embed("/reflections.mp3")))
  .replaceAll('"/snowman.mp3"',JSON.stringify(embed("/snowman.mp3")))
  .replace(/"(\/memories\/[a-z]+\.(?:webp|mp4))"/g,(_,url)=>JSON.stringify(embed(url)))
  .replace(/"(\/album\/\d\d\.webp)"/g,(_,url)=>JSON.stringify(embed(url)))
  .replace(/<\/script/gi,"<\\/script");
const title=original.match(/<title>.*?<\/title>/)[0];
const fallback='<main><p style="margin:15vh auto;text-align:center;padding:2rem;font-size:1.4rem">Чтобы открыть письмо, запусти этот файл в браузере с поддержкой JavaScript.</p></main>';
const licenses = ["cormorant-garamond","eb-garamond","ibm-plex-mono"].map(name =>
  fs.readFileSync("node_modules/@fontsource/"+name+"/LICENSE","utf8")).concat(read("/Caveat-OFL.txt").toString()).join("\n");
const html = '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#080d19">' +
  '<meta name="robots" content="noindex,nofollow">' + title +
  '<link rel="icon" href="'+embed("/heart.svg")+'"><style>'+css+'</style></head>' +
  '<body><div id="root"></div><noscript>'+fallback+'</noscript><script>'+script+'</script>' +
  '<!--\n'+licenses.replaceAll("--","—")+'\n--></body></html>';
fs.writeFileSync(destination,html);
console.log(destination, Buffer.byteLength(html), "bytes");
