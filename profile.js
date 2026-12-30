let profileUser=null, profileData=null;
const byId=id=>document.getElementById(id);
function profileMsg(t,kind=""){byId("profileMessage").textContent=t;byId("profileMessage").className="message "+kind;}
function showProfileForm(){byId("registrationSection").hidden=false;byId("profileDisplay").hidden=true;}
function showProfileCard(){byId("registrationSection").hidden=true;byId("profileDisplay").hidden=false;}
function fillProfile(m,u){byId("fullName").value=m.fullName||u.displayName||"";byId("phone").value=m.phone||"";byId("professionalTitle").value=m.professionalTitle||"";byId("organization").value=m.organization||"";byId("location").value=m.location||"";byId("bio").value=m.bio||"";}
function renderProfile(m,u){
 byId("profileAvatar").textContent=(m.fullName||"A").trim().charAt(0).toUpperCase();
 byId("displayName").textContent=m.fullName||"Member";byId("displayTitle").textContent=m.professionalTitle||"";
 byId("displayOrganization").textContent=m.organization||"";
 byId("displayOrganization2").textContent=m.organization||"Not provided";
 byId("displayLocation").textContent=m.location||"Not provided";byId("displayEmail").textContent=m.email||u.email||"";
 byId("displayPhone").textContent=m.phone||"Not provided";byId("displayBio").textContent=m.bio||"No professional summary added.";
 byId("displayStatus").textContent=(m.status||"pending").toUpperCase();byId("displayStatus").className="badge "+ANYJOB.statusClass(m.status);
 showProfileCard();
}
auth.onAuthStateChanged(async u=>{
 profileUser=u;profileData=null;byId("profileDisplay").hidden=true;byId("registrationSection").hidden=true;
 if(!u){byId("accessMessage").textContent="Please sign in with Google using the button above.";return;}
 byId("accessMessage").textContent="Loading your profile...";
 try{const s=await db.collection("members").doc(u.uid).get();
 if(!s.exists){fillProfile({},u);byId("profileFormHeading").textContent="Complete your profile";byId("saveProfileBtn").textContent="Submit profile";byId("cancelProfileBtn").hidden=true;showProfileForm();byId("accessMessage").textContent="Welcome! Complete your profile to request membership.";return;}
 profileData=s.data();renderProfile(profileData,u);byId("accessMessage").textContent=profileData.status==="approved"?"Your membership is approved.":"Your membership is "+(profileData.status||"pending")+".";
 }catch(e){byId("accessMessage").textContent="Unable to load profile: "+e.message;}
});
byId("editProfileBtn").addEventListener("click",()=>{if(!profileUser||!profileData)return;fillProfile(profileData,profileUser);byId("profileFormHeading").textContent="Edit your profile";byId("saveProfileBtn").textContent="Save changes";byId("cancelProfileBtn").hidden=false;profileMsg("");showProfileForm();});
byId("cancelProfileBtn").addEventListener("click",()=>{if(profileData)showProfileCard();});
byId("profileForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!profileUser){profileMsg("Please sign in first.","error");return;}
 const data={fullName:byId("fullName").value.trim(),email:profileUser.email||"",phone:byId("phone").value.trim(),professionalTitle:byId("professionalTitle").value.trim(),organization:byId("organization").value.trim(),location:byId("location").value.trim(),bio:byId("bio").value.trim(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 if(!data.fullName||!data.phone||!data.professionalTitle||!data.location){profileMsg("Please complete all required fields.","error");return;}
 const btn=byId("saveProfileBtn");btn.disabled=true;btn.textContent="Saving...";
 try{const ref=db.collection("members").doc(profileUser.uid);
 if(profileData){await ref.update(data);}else{await ref.set({...data,uid:profileUser.uid,role:"member",status:"pending",createdAt:firebase.firestore.FieldValue.serverTimestamp()});}
 const s=await ref.get();profileData=s.data();renderProfile(profileData,profileUser);byId("accessMessage").textContent="Profile saved successfully.";
 }catch(err){profileMsg("Could not save profile: "+err.message,"error");}
 finally{btn.disabled=false;btn.textContent=profileData?"Save changes":"Submit profile";}
});
