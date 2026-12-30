const updates=document.getElementById("updatesList"),msg=document.getElementById("updatesMessage");
auth.onAuthStateChanged(async user=>{
 updates.innerHTML="";if(!user){msg.textContent="Sign in to view community announcements.";return;}
 try{const [m,admin]=await Promise.all([ANYJOB.member(user.uid),ANYJOB.isAdmin(user)]);
 if(!admin&&(!m||m.status!=="approved")){msg.textContent=m?"Your membership is awaiting administrator approval.":"Please complete your profile first.";return;}
 msg.textContent="";const snap=await db.collection("announcements").orderBy("createdAt","desc").get();
 if(snap.empty){updates.innerHTML='<div class="empty">There are no announcements yet.</div>';return;}
 snap.forEach(doc=>{const x=doc.data(),card=document.createElement("article");card.className="listing";const h=document.createElement("h3");h.textContent=x.title||"Announcement";const p=document.createElement("p");p.textContent=x.content||x.message||x.description||"";card.append(h,p);updates.append(card);});
 }catch(e){msg.textContent="Could not load announcements: "+e.message;}
});
