document.addEventListener("DOMContentLoaded",function(){
  var t=document.querySelector(".menu-toggle"),n=document.querySelector(".nav");
  if(t&&n){t.addEventListener("click",function(){var o=n.classList.toggle("open");t.setAttribute("aria-expanded",o)});}
  document.querySelectorAll(".ph img").forEach(function(i){i.addEventListener("error",function(){i.style.display="none"})});
});
