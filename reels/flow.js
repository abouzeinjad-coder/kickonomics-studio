// Moving background made with Google Flow. Set window.FLOW={dir,n,zoom} before; frames play forward and back, so the loop has no jump.
{const s0=seek,b=$('#bg'),{n,style}=window.FLOW;b.style.cssText='position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 100%';
seek=t=>{s0(t);const f=Math.round(t*30)%(2*n-2),k=f<n?f:2*n-2-f;b.style.transform=style(t);b.src='../../assets/flow/stadium/'+String(k+1).padStart(3,'0')+'.jpg';return b.decode()}}
