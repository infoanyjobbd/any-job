const list=document.getElementById("jobsList"),msg=document.getElementById("jobsMessage");
auth.onAuthStateChanged(async user=>{
 list.innerHTML="";if(!user){msg.textContent="Sign in to view community job listings.";return;}
 try{const [m,admin]=await Promise.all([ANYJOB.member(user.uid),ANYJOB.isAdmin(user)]);
 if(!admin&&(!m||m.status!=="approved")){msg.textContent=m?"Your membership is awaiting administrator approval.":"Please complete your profile first.";return;}
 msg.textContent="";const snap=await db.collection("jobs").orderBy("createdAt","desc").get();
 if(snap.empty){list.innerHTML='<div class="empty">No job opportunities have been published yet.</div>';return;}
 snap.forEach(doc=>{const x=doc.data(),card=document.createElement("article");card.className="listing";
 const h=document.createElement("h3");h.textContent=x.title||"Job opportunity";
 const p=document.createElement("p");p.textContent=[x.organization,x.location].filter(Boolean).join(" · ");
 const d=document.createElement("p");d.textContent=x.description||"";
 card.append(h,p,d);
 if(x.deadline){const dl=document.createElement("p");dl.textContent="Deadline: "+x.deadline;card.append(dl);}
 if(x.applicationLink){try{const u=new URL(x.applicationLink);if(["https:","http:"].includes(u.protocol)){const a=document.createElement("a");a.className="btn primary";a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Apply";card.append(a);}}catch(_){}}
 list.append(card);});
 }catch(e){msg.textContent="Could not load jobs: "+e.message;}
});
