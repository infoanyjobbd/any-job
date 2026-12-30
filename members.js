const out=document.getElementById("membersList"),msg=document.getElementById("membersMessage");
auth.onAuthStateChanged(async user=>{
 out.innerHTML="";if(!user){msg.textContent="Sign in to access the member directory.";return;}
 try{const [m,admin]=await Promise.all([ANYJOB.member(user.uid),ANYJOB.isAdmin(user)]);
 if(!admin&&(!m||m.status!=="approved")){msg.textContent=m?"Your membership is awaiting administrator approval.":"Please complete your profile first.";return;}
 msg.textContent="";const snap=await db.collection("members").where("status","==","approved").get();
 if(snap.empty){out.innerHTML='<div class="empty">No approved members to display yet.</div>';return;}
 snap.forEach(doc=>{const x=doc.data(),card=document.createElement("article");card.className="listing";
 const h=document.createElement("h3");h.textContent=x.fullName||"Member";const p=document.createElement("p");p.textContent=[x.professionalTitle,x.organization,x.location].filter(Boolean).join(" · ")||"Professional member";
 const email=document.createElement("p");email.textContent=x.email||"";
 card.append(h,p,email);out.appendChild(card);});
 }catch(e){msg.textContent="Could not load members: "+e.message;}
});
