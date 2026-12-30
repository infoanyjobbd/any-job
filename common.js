(function(){
  const page=(location.pathname.split("/").pop()||"index.html").replace(".html","");
  document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===page)a.classList.add("active")});
  const authButton=document.getElementById("authButton");
  const userLabel=document.getElementById("userLabel");
  if(authButton){
    authButton.addEventListener("click",async()=>{
      try{
        if(auth.currentUser){await auth.signOut();location.href="index.html";}
        else{const provider=new firebase.auth.GoogleAuthProvider();await auth.signInWithPopup(provider);location.reload();}
      }catch(e){alert("Sign-in error: "+e.message);}
    });
  }
  auth.onAuthStateChanged(user=>{
    if(userLabel)userLabel.textContent=user?(user.displayName||user.email||"Member"):"";
    if(authButton)authButton.textContent=user?"Sign out":"Sign in with Google";
    document.querySelectorAll("[data-auth-required]").forEach(el=>el.hidden=!user);
  });
  window.ANYJOB={
    async member(uid){const s=await db.collection("members").doc(uid).get();return s.exists?s.data():null;},
    isAdmin:async user=>{if(!user)return false;try{const t=await user.getIdTokenResult();return t.claims.admin===true;}catch(_){return false;}},
    escape(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));},
    statusClass(s){return s==="approved"?"approved":s==="rejected"?"rejected":"pending";}
  };
})();
