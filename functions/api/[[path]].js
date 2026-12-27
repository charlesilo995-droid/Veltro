function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}})}
const SYSTEM_PROMPT = 'You are Veltro, a helpful personal AI assistant. Be clear, practical, friendly, and concise. Help the user think, write, learn, and plan. Never claim to control phone functions unless a supported Android action was actually performed. Never ask for passwords, PINs, or API keys.';
export async function onRequest({request,env}){
  const u=new URL(request.url);
  if(request.method==='GET'&&u.pathname==='/api/health'){
    return json({ok:true,app:'Veltro',aiConfigured:Boolean(env.AI||env.AI_API_KEY),provider:env.AI?'Cloudflare Workers AI':(env.AI_API_KEY?'external':'not configured')});
  }
  if(request.method==='POST'&&u.pathname==='/api/assistant'){
    let b;
    try{b=await request.json()}catch{return json({error:'Invalid JSON'},400)}
    const message=String(b?.message||'').trim();
    if(!message)return json({error:'Enter a message'},400);
    if(message.length>8000)return json({error:'Message too long'},413);
    try{
      if(env.AI){
        const result=await env.AI.run('@cf/google/gemma-4-26b-a4b-it',{
          messages:[
            {role:'system',content:SYSTEM_PROMPT},
            {role:'user',content:message}
          ],
          temperature:0.7,
          max_tokens:700
        });
        const reply=result?.choices?.[0]?.message?.content||result?.response||result?.result?.response;
        if(!reply)return json({error:'The AI model returned an empty response'},502);
        return json({reply,provider:'Cloudflare Workers AI'});
      }
      // Optional backwards-compatible external provider path.
      if(env.AI_API_KEY){
        const r=await fetch(env.AI_API_URL||'https://api.openai.com/v1/chat/completions',{
          method:'POST',
          headers:{Authorization:'Bearer '+env.AI_API_KEY,'Content-Type':'application/json'},
          body:JSON.stringify({model:env.AI_MODEL||'gpt-4o-mini',messages:[{role:'system',content:SYSTEM_PROMPT},{role:'user',content:message}],temperature:0.7,max_tokens:700})
        });
        const d=await r.json();
        if(!r.ok)return json({error:d?.error?.message||'AI provider request failed'},502);
        return json({reply:d?.choices?.[0]?.message?.content||'No response from provider'});
      }
      return json({error:'Workers AI binding is not connected yet',reply:'Veltro is ready. Connect the Cloudflare Workers AI binding named AI to enable live AI replies.'},503);
    }catch(e){
      return json({error:'AI request failed. Check the Workers AI binding, model availability, and free daily allowance.'},502);
    }
  }
  return json({error:'Not found'},404);
}