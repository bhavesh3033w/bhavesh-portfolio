// Resend (https://resend.com) over HTTPS. Credentials come only from environment variables.
export async function sendContactMail({name,email,type,message}){
 const k=process.env.RESEND_API_KEY,to=process.env.CONTACT_TO,from=process.env.CONTACT_FROM
 if(!k||!to||!from)return{sent:false,reason:'not_configured'}
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${k}`,'Content-Type':'application/json'},signal:AbortSignal.timeout(8000),
  body:JSON.stringify({from,to:[to],reply_to:email,subject:`[Portfolio] ${type} from ${name}`.replace(/[\r\n]+/g,' ').slice(0,200),text:`From: ${name} <${email}>\nType: ${type}\n\n${message}`})})
  return r.ok?{sent:true}:{sent:false,reason:'provider_'+r.status}}catch{return{sent:false,reason:'network'}}}
