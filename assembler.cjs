"use strict";
// Assemble un seul HTML autonome. Node.js suffit, aucune installation npm.
const fs=require("node:fs");
const path=require("node:path");
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),"utf8").replace(/\?v=\d+(?=")/g,"");
const output=path.resolve(process.argv[2]||"Zombies-Partouzeurs-II.html");
if(output===file("index.html"))throw Error("Garde le fichier source index.html.");
const types={webp:"image/webp",png:"image/png",woff2:"font/woff2",mp4:"video/mp4"};
const data=name=>"data:"+types[name.split(".").pop()]+";base64,"+fs.readFileSync(file(name)).toString("base64");
const list=fs.readdirSync(file("art")).filter(f=>f.endsWith(".webp"));
const imgCSS=list.map(f=>"--art-"+f.slice(0,-5)+":url("+data("art/"+f)+")").join(";\n");
const licenses=["bangers","barlow","barlow-condensed"].map(f=>read("fonts/"+f+"-OFL.txt")).join("\n\n");
let html=read("index.html").replace(/^<meta property="og:.*?\n/gm,"");
let css=read("style.css").replace(/url\("art\/([a-z]+)\.webp"\)/g,"var(--art-$1)").replace(/url\("(fonts\/[a-z-]+\.woff2)"\)/g,(_,s)=>'url("'+data(s)+'")');
const packed='const assetSrc=k=>getComputedStyle(document.documentElement).getPropertyValue("--art-"+k).trim().replace(/^url\\(["\u0027]?|["\u0027]?\\)$/g,"");\n';
const init='document.querySelector(".poster img").src=assetSrc("cover");\n';
html=html.replace('src="art/cover.webp"','data-art="cover"').replaceAll("art/icone.png",data("art/icone.png"));
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n:root{'+imgCSS+'}\n'+css+'\n</style>');
html=html.replace(/<script src="([^"]+\.js)"><\/script>/g,(_,f)=>{
 const code=read(f).replace('img.src="art/"+key+".webp"','img.src=assetSrc(key)')
   .replace('return "films/"+mode+".mp4"',()=>'return mode==="portrait"?"'+data("films/portrait.mp4")+'":"'+data("films/paysage.mp4")+'"');
 return "<script>\n"+(f==="team.js"?packed+init:"")+code+"\n</script>"
});
html=html.replace("</body>",()=>"<template id=\"licences\">"+licenses.replaceAll("&","&amp;").replaceAll("<","&lt;")+"</template>\n</body>");
fs.writeFileSync(output,html);console.log(path.basename(output),Buffer.byteLength(html),"octets");
