auth.onAuthStateChanged(async user=>{
 const el=document.getElementById("homeMessage");
 if(!user){el.textContent="Sign in with Google to join the ANY JOB community.";return;}
 try{const m=await ANYJOB.member(user.uid);if(!m){el.textContent="Welcome! Complete your profile to submit your membership.";return;}
 el.textContent=m.status==="approved"?"Your membership is approved. Welcome to the community!":"Your membership is "+(m.status||"pending")+". You can manage your profile while waiting for approval.";
 }catch(e){el.textContent="Could not check membership: "+e.message;}
});
