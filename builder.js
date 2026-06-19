const workspace =
document.getElementById(
"workspace"
);

function removeMessage(){

const msg =
document.querySelector(
".drop-message"
);

if(msg){
msg.remove();
}

}

function addTitle(){

removeMessage();

const element =
document.createElement("h1");

element.className =
"element";

element.contentEditable =
true;

element.innerText =
"Mon Titre";

workspace.appendChild(
element
);

makeDraggable(
element
);

}

function addText(){

removeMessage();

const element =
document.createElement("p");

element.className =
"element";

element.contentEditable =
true;

element.innerText =
"Votre texte ici";

workspace.appendChild(
element
);

makeDraggable(
element
);

}

function addButton(){

removeMessage();

const button =
document.createElement(
"button"
);

button.className =
"site-button";

button.contentEditable =
true;

button.innerText =
"Cliquez ici";

workspace.appendChild(
button
);

makeDraggable(
button
);

}

function addImage(){

removeMessage();

const url =
prompt(
"URL de l'image"
);

if(!url) return;

const image =
document.createElement(
"img"
);

image.src = url;

image.className =
"builder-image";

workspace.appendChild(
image
);

makeDraggable(
image
);

}

function addForm(){

removeMessage();

const form =
document.createElement(
"div"
);

form.className =
"form-block";

form.innerHTML = `

<input
placeholder="Nom">

<input
placeholder="Email">

<button
class="site-button">

Envoyer

</button>

`;

workspace.appendChild(
form
);

makeDraggable(
form
);

}

async function exportSite(){

const siteName =
document.getElementById(
"siteName"
).value || "MonSite";

const html = `

<!DOCTYPE html>
<html lang="fr">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1.0">

<title>${siteName}</title>

<link rel="stylesheet"
href="style.css">

</head>

<body>

${workspace.innerHTML}

</body>

</html>

`;

const css = `

body{
font-family:Arial,sans-serif;
background:#09051a;
color:white;
padding:40px;
}

h1{
color:#8b5cf6;
}

p{
font-size:18px;
}

.site-button{
padding:15px 25px;
border:none;
border-radius:10px;
background:#8b5cf6;
color:white;
cursor:pointer;
}

.builder-image{
max-width:400px;
border-radius:15px;
display:block;
margin:10px 0;
}

.form-block{
display:flex;
flex-direction:column;
gap:10px;
max-width:400px;
}

.form-block input{
padding:12px;
border:1px solid #ccc;
border-radius:10px;
}

`;

const zip =
new JSZip();

zip.file(
"index.html",
html
);

zip.file(
"style.css",
css
);

const content =
await zip.generateAsync({
type:"blob"
});

const link =
document.createElement("a");

link.href =
URL.createObjectURL(
content
);

link.download =
siteName + ".zip";

link.click();

}

async function saveSite(){

let user =
JSON.parse(
localStorage.getItem(
"user"
)
);

if(!user){

alert(
"Connectez-vous"
);

return;

}

const name =
document.getElementById(
"siteName"
).value;

const content =
workspace.innerHTML;

const res =
await fetch(
"/save-site",
{

method:"POST",

headers:{
"Content-Type":
"application/json"
},

body:JSON.stringify({

userId:user.id,
name,
content

})

}

);

const data =
await res.json();

if(data.success){

alert(
"Site sauvegardé"
);

}

}

async function publishSite(){

 let user =
 JSON.parse(
  localStorage.getItem("user")
 );

 if(!user){

  alert("Connectez-vous");
  return;

 }

 const name =
 document.getElementById(
  "siteName"
 ).value;

const content = `
<!DOCTYPE html>

<html lang="fr">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width,initial-scale=1">

<title>${name}</title>

<style>

body{
background:#09051a;
font-family:Arial,sans-serif;
color:white;
margin:0;
padding:40px;
min-height:100vh;
}

.element{
padding:15px;
background:#231c44;
border-radius:10px;
}

.site-button{
padding:15px 25px;
border:none;
border-radius:10px;
background:#8b5cf6;
color:white;
cursor:pointer;
}

.builder-image{
max-width:400px;
border-radius:15px;
}

.form-block{
display:flex;
flex-direction:column;
gap:10px;
}

.draggable{
position:absolute;
}

.modern-card{
background:#231c44;
padding:25px;
border-radius:15px;
}

.gallery{
display:flex;
gap:10px;
flex-wrap:wrap;
}

.gallery img{
width:200px;
border-radius:10px;
}

.site-footer{
background:#120d28;
padding:20px;
text-align:center;
border-radius:10px;
}

</style>

</head>

<body>

${workspace.innerHTML}

</body>

</html>
`;

 const res =
 await fetch(
  "/publish-site",
  {

   method:"POST",

   headers:{
    "Content-Type":"application/json"
   },

   body:JSON.stringify({

    userId:user.id,
    name:name,
    content:content

   })

  }
 );

 const data =
 await res.json();

 if(data.success){

  alert(
   "Site publié : " +
   window.location.origin +
   data.url
  );

  window.open(
   data.url,
   "_blank"
  );

 }else{

  alert("Erreur lors de la publication");

 }

}

function makeDraggable(element){

element.style.position = "absolute";


let isDragging=false;

let offsetX=0;
let offsetY=0;

element.classList.add(
"draggable"
);

element.addEventListener(
"mousedown",
e=>{

isDragging=true;

offsetX =
e.clientX -
element.offsetLeft;

offsetY =
e.clientY -
element.offsetTop;

}
);

document.addEventListener(
"mousemove",
e=>{

if(!isDragging) return;

element.style.left =
(e.clientX-offsetX)
+"px";

element.style.top =
(e.clientY-offsetY)
+"px";

}
);

document.addEventListener(
"mouseup",
()=>{

isDragging=false;

}
);

}

async function loadMySites(){

 let user =
 JSON.parse(
  localStorage.getItem("user")
 );

 if(!user) return;

 const res =
 await fetch(
  "/my-sites/" + user.id
 );

 const sites =
 await res.json();

 let html = "";

 sites.forEach(site=>{

  html += `

  <div class="saved-site">

   <h3>${site.name}</h3>

   <a
   href="/site/${site.slug}"
   target="_blank">

   🌐 Voir

   </a>

  </div>

  `;

 });

 document.getElementById(
  "mySites"
 ).innerHTML = html;

}

function showTemplates(){

 const html = `

 <div class="template-box">

 <button onclick="gamingTemplate()">
 🎮 Gaming
 </button>

 <button onclick="portfolioTemplate()">
 👨‍💻 Portfolio
 </button>

 <button onclick="shopTemplate()">
 🛒 Boutique
 </button>

 </div>

 `;

 workspace.innerHTML = html;

}

function gamingTemplate(){

 workspace.innerHTML = `

 <h1 class="element">
 GameZone
 </h1>

 <p class="element">
 La meilleure boutique gaming.
 </p>

 <button class="site-button">
 Acheter maintenant
 </button>

 `;

}

function portfolioTemplate(){

 workspace.innerHTML = `

 <h1 class="element">
 Mon Portfolio
 </h1>

 <p class="element">
 Développeur Full Stack
 </p>

 <button class="site-button">
 Me contacter
 </button>

 `;

}

function shopTemplate(){

 workspace.innerHTML = `

 <h1 class="element">
 Ma Boutique
 </h1>

 <p class="element">
 Produits tendances
 </p>

 <button class="site-button">
 Voir les produits
 </button>

 `;

}

function toggleMenu(){

 document
 .getElementById("creationMenu")
 .classList.toggle("active");

}

function toggleStyleMenu(){

 document
 .getElementById("styleMenu")
 .classList.toggle("active");

}

let selectedElement = null;

document.addEventListener("click",(e)=>{

 if(
  e.target.closest(".builder-sidebar")
 ) return;

 selectedElement = e.target;

});

function addCard(){

removeMessage();

const card =
document.createElement("div");

card.className =
"modern-card";

card.innerHTML = `

<h2>Ma Card</h2>

<p>Description ici</p>

<button class="site-button">
Voir plus
</button>

`;

workspace.appendChild(card);

makeDraggable(card);

}

function addGallery(){

removeMessage();

const gallery =
document.createElement("div");

gallery.className =
"gallery";

gallery.innerHTML = `

<img src="https://picsum.photos/300/200">

<img src="https://picsum.photos/301/200">

<img src="https://picsum.photos/302/200">

`;

workspace.appendChild(gallery);

makeDraggable(gallery);

}

function addFooter(){

removeMessage();

const footer =
document.createElement("footer");

footer.className =
"site-footer";

footer.innerHTML = `

<p>
© 2025 Mon Site
</p>

`;

workspace.appendChild(footer);

makeDraggable(footer);

}

function openColors(){

const color =
prompt(
"Couleur (#ffffff)"
);

if(
!selectedElement ||
!color
) return;

selectedElement.style.color =
color;

}

function openFonts(){

const font =
prompt(
"Police (Arial,Poppins,Roboto)"
);

if(
!selectedElement ||
!font
) return;

selectedElement.style.fontFamily =
font;

}

function openSize(){

const size =
prompt(
"Taille en px"
);

if(
!selectedElement ||
!size
) return;

selectedElement.style.fontSize =
size + "px";

}

function openSpacing(){

const padding =
prompt(
"Espacement en px"
);

if(
!selectedElement ||
!padding
) return;

selectedElement.style.padding =
padding + "px";

}

function openGradient(){

if(!selectedElement) return;

selectedElement.style.background =
"linear-gradient(135deg,#8b5cf6,#00c8ff)";

}

function openShadow(){

if(!selectedElement) return;

selectedElement.style.boxShadow =
"0 0 25px rgba(139,92,246,.5)";

}

function openAnimation(){

if(!selectedElement) return;

selectedElement.style.transition =
"all .5s";

selectedElement.style.transform =
"scale(1.05)";

}

function openResponsive(){

const mode =
prompt(
"desktop / tablet / mobile"
);

if(mode==="mobile"){

workspace.style.width =
"375px";

}

if(mode==="tablet"){

workspace.style.width =
"768px";

}

if(mode==="desktop"){

workspace.style.width =
"100%";

}

}