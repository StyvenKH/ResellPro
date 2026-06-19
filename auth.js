async function register(){


let username =
document.getElementById("username").value;


let email =
document.getElementById("email").value;


let password =
document.getElementById("password").value;



let response = await fetch("/register",{


method:"POST",


headers:{


"Content-Type":"application/json"


},


body:JSON.stringify({


username,

email,

password


})


});



let data = await response.json();



document.getElementById("message").innerText =
data.message;



if(data.success){


setTimeout(()=>{


window.location.href="login.html";


},1000);


}



}





async function login(){


let email =
document.getElementById("email").value;



let password =
document.getElementById("password").value;




let response = await fetch("/login",{


method:"POST",


headers:{


"Content-Type":"application/json"


},


body:JSON.stringify({


email,

password


})


});



let data = await response.json();




document.getElementById("message").innerText =
data.message;



if(data.success){



localStorage.setItem(
"user",
JSON.stringify(data.user)
);



setTimeout(()=>{


window.location.href="index.html";


},1000);



}



}

function logout(){

localStorage.removeItem("user");

window.location.href="login.html";

}



function checkUser(){


let user =
JSON.parse(localStorage.getItem("user"));



if(!user){

window.location.href="login.html";

return;

}



let name =
document.getElementById("usernameDisplay");


if(name){

name.innerText =
"Bonjour " + user.username;

}



}