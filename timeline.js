const timelineMsg=document.getElementById("timelineMessage"),composer=document.getElementById("composer"),posts=document.getElementById("postsList");
let timelineUser=null,timelineMember=null,timelineAdmin=false;
const content=document.getElementById("postContent");
content.addEventListener("input",()=>document.getElementById("charCount").textContent=content.value.length+" / 3000");
auth.onAuthStateChanged(async user=>{
 timelineUser=user;composer.hidden=true;posts.innerHTML="";if(!user){timelineMsg.textContent="Sign in to access the community timeline.";return;}
 try{const [m,a]=await Promise.all([ANYJOB.member(user.uid),ANYJOB.isAdmin(user)]);timelineMember=m;timelineAdmin=a;
 if(!a&&(!m||m.status!=="approved")){timelineMsg.textContent=m?"Your membership is awaiting administrator approval.":"Please complete your profile first.";return;}
 timelineMsg.textContent="";composer.hidden=false;loadPosts();
 }catch(e){timelineMsg.textContent="Could not check access: "+e.message;}
});
async function loadPosts(){
 posts.innerHTML='<div class="empty">Loading posts...</div>';
 try{const snap=await db.collection("posts").orderBy("createdAt","desc").limit(50).get();posts.innerHTML="";
 if(snap.empty){posts.innerHTML='<div class="empty">No posts yet. Be the first to share something.</div>';return;}
 snap.forEach(doc=>{const p=doc.data(),article=document.createElement("article");article.className="post";
 const top=document.createElement("div");top.className="post-top";const av=document.createElement("div");av.className="avatar";av.textContent=(p.authorName||"M").charAt(0).toUpperCase();
 const who=document.createElement("div");const name=document.createElement("div");name.className="post-author";name.textContent=p.authorName||"Member";const date=document.createElement("div");date.className="post-date";date.textContent=p.createdAt&&p.createdAt.toDate?p.createdAt.toDate().toLocaleString():"Just now";who.append(name,date);top.append(av,who);
 const body=document.createElement("div");body.className="post-content";body.textContent=p.content||"";
 article.append(top,body);
 if(timelineAdmin||p.authorId===timelineUser.uid){const actions=document.createElement("div");actions.className="post-actions";
 if(p.authorId===timelineUser.uid&&!timelineAdmin){const edit=document.createElement("button");edit.className="btn secondary";edit.textContent="Edit";edit.onclick=()=>editPost(doc.id,p.content);actions.append(edit);}
 const del=document.createElement("button");del.className="btn secondary";del.textContent="Delete";del.onclick=()=>deletePost(doc.id);actions.append(del);article.append(actions);}
 posts.append(article);});
 }catch(e){posts.innerHTML="";timelineMsg.textContent="Could not load posts: "+e.message;}
}
document.getElementById("postForm").addEventListener("submit",async e=>{
 e.preventDefault();const text=content.value.trim();if(!text)return;const btn=document.getElementById("publishPost");btn.disabled=true;
 try{await db.collection("posts").add({authorId:timelineUser.uid,authorName:timelineMember.fullName,content:text,createdAt:firebase.firestore.FieldValue.serverTimestamp()});content.value="";document.getElementById("charCount").textContent="0 / 3000";document.getElementById("postMessage").textContent="Your post was published.";loadPosts();}
 catch(err){document.getElementById("postMessage").textContent="Could not publish: "+err.message;}
 finally{btn.disabled=false;}
});
async function editPost(id,old){const next=prompt("Edit your post:",old);if(next===null)return;const text=next.trim();if(!text||text.length>3000){alert("Post must contain 1–3000 characters.");return;}
 try{await db.collection("posts").doc(id).update({content:text,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});loadPosts();}catch(e){alert("Could not edit post: "+e.message);}}
async function deletePost(id){if(!confirm("Delete this post?"))return;try{await db.collection("posts").doc(id).delete();loadPosts();}catch(e){alert("Could not delete post: "+e.message);}}
