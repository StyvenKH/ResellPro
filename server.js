const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static("."));

const db = new sqlite3.Database("database.db");


// ======================
// TABLE PRODUITS
// ======================

db.run(`
CREATE TABLE IF NOT EXISTS products(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT,
 image TEXT,
 buyPrice REAL,
 sellPrice REAL,
 quantity INTEGER,
 userId INTEGER
)
`);


// ======================
// TABLE UTILISATEURS
// ======================

db.run(`
CREATE TABLE IF NOT EXISTS users(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT,
 email TEXT UNIQUE,
 password TEXT
)
`);


// ======================
// TABLE ALERTES
// ======================

db.run(`
CREATE TABLE IF NOT EXISTS alerts(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 product TEXT,
 targetPrice REAL
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS websites(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 userId INTEGER,
 name TEXT,
 content TEXT
)
`);

db.run(`
ALTER TABLE websites
ADD COLUMN slug TEXT
`,()=>{});


// ======================
// PRODUITS
// ======================


app.get("/products/:userId",(req,res)=>{


db.all(

"SELECT * FROM products WHERE userId=?",

[req.params.userId],


(err,rows)=>{


if(err){

return res.status(500).json(err);

}


res.json(rows);



});


});



app.post("/products",(req,res)=>{


const {

name,
image,
buyPrice,
sellPrice,
quantity,
userId

}=req.body;



db.run(

`
INSERT INTO products
(name,image,buyPrice,sellPrice,quantity,userId)

VALUES(?,?,?,?,?,?)

`,

[
name,
image,
buyPrice,
sellPrice,
quantity,
userId
],


function(err){


if(err){

    if(err){

 console.log(err);

 return res.status(500).json(err);

}

return res.status(500).json(err);

}


res.json({

success:true,
id:this.lastID

});


});


});



app.get("/products",(req,res)=>{

 db.all(

 "SELECT * FROM products",

 [],

 (err,rows)=>{

  if(err){

   return res.status(500).json(err);

  }

  res.json(rows);

 }

 );

});



// ======================
// INSCRIPTION
// ======================


app.post("/register",(req,res)=>{


 const {
 username,
 email,
 password
 } = req.body;



 if(!username || !email || !password){

  return res.json({
   success:false,
   message:"Champs manquants"
  });

 }



 db.run(

 `
 INSERT INTO users
 (username,email,password)
 VALUES(?,?,?)
 `,

 [username,email,password],


 function(err){


  if(err){

   return res.json({

    success:false,
    message:"Email déjà utilisé"

   });

  }



  res.json({

   success:true,
   message:"Compte créé"

  });



 });


});






// ======================
// CONNEXION
// ======================


app.post("/login",(req,res)=>{


 const {
 email,
 password
 } = req.body;



 db.get(

 `
 SELECT * FROM users
 WHERE email = ?
 `,

 [email],


 (err,user)=>{



  if(err){

   return res.status(500).json(err);

  }



  if(!user){


   return res.json({

    success:false,
    message:"Utilisateur introuvable"

   });


  }




  if(user.password !== password){


   return res.json({

    success:false,
    message:"Mot de passe incorrect"

   });


  }




  res.json({

   success:true,

   message:"Connexion réussie",

   user:user

  });



 });


});






// ======================
// ALERTES
// ======================


app.post("/alerts",(req,res)=>{


 const {
 product,
 targetPrice
 } = req.body;




 db.run(

 `
 INSERT INTO alerts
 (product,targetPrice)
 VALUES(?,?)
 `,


 [product,targetPrice],


 function(err){


  if(err){

   return res.status(500).json(err);

  }


  res.json({

   success:true

  });



 });


});






app.get("/alerts",(req,res)=>{


 db.all(

 "SELECT * FROM alerts",

 [],


 (err,rows)=>{


  if(err){

   return res.status(500).json(err);

  }


  res.json(rows);


 });


});






// ======================
// ESTIMATION
// ======================


app.get("/estimate/:price",(req,res)=>{


 const buyPrice =
 parseFloat(req.params.price);



 const estimated =
 buyPrice * 1.35;



 res.json({

  buyPrice,

  estimatedPrice:estimated

 });


});






// ======================
// TEST SERVEUR
// ======================


app.get("/",(req,res)=>{

 res.send("ResellPro serveur OK");

});

// ======================
// SITES WEB
// ======================

app.post("/save-site",(req,res)=>{

 const {
  userId,
  name,
  content
 } = req.body;

 db.run(
 `
 INSERT INTO websites
 (userId,name,content)
 VALUES(?,?,?)
 `,
 [userId,name,content],
 function(err){

  if(err){
   return res.status(500).json(err);
  }

  res.json({
   success:true,
   id:this.lastID
  });

 });

});

app.get("/sites/:userId",(req,res)=>{

 db.all(
 `
 SELECT * FROM websites
 WHERE userId=?
 `,
 [req.params.userId],
 (err,rows)=>{

  if(err){
   return res.status(500).json(err);
  }

  res.json(rows);

 });

});

app.use(
 "/public-sites",
 express.static("public-sites")
);


function createSlug(text){

 return text
 .toLowerCase()
 .trim()
 .replace(/\s+/g,"-")
 .replace(/[^a-z0-9-]/g,"");

}

app.post("/publish-site",(req,res)=>{

 const {
  userId,
  name,
  content
 } = req.body;

 const slug = name
 .toLowerCase()
 .trim()
 .replace(/\s+/g,"-")
 .replace(/[^a-z0-9-]/g,"");

 const fullHtml = `

<!DOCTYPE html>

<html lang="fr">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width,initial-scale=1">

<title>${name}</title>

<link rel="stylesheet" href="/builder.css">

</head>

<body>

${content}

</body>

</html>

`;

 db.run(
 `
 INSERT INTO websites
 (userId,name,content,slug)
 VALUES(?,?,?,?)
 `,
 [userId,name,fullHtml,slug],
 function(err){

  if(err){
   return res.status(500).json(err);
  }

  res.json({
   success:true,
   url:"/site/"+slug
  });

 });

});

app.get("/site/:slug",(req,res)=>{

 db.get(

 `
 SELECT * FROM websites
 WHERE slug=?
 `,

 [req.params.slug],

 (err,row)=>{

  if(err){
   return res.status(500).send(err);
  }

  if(!row){

   return res.send(
   "Site introuvable"
   );

  }

  res.send(row.content);

 });

});


app.get("/my-sites/:userId",(req,res)=>{

 db.all(

 `
 SELECT *
 FROM websites
 WHERE userId=?
 ORDER BY id DESC
 `,

 [req.params.userId],

 (err,rows)=>{

  if(err){
   return res.status(500).json(err);
  }

  res.json(rows);

 }

 );

});

// ======================

app.listen(3000,()=>{


 console.log(
 "Serveur lancé : http://localhost:3000"
 );


});