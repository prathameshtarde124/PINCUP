import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Button } from '../ui/button';

type Ledger = {integrity:{valid:boolean, checkedCount:number}, breakdown:Record<string,number>};

export function ControlPanel({mode, refresh}:{mode:string, refresh:()=>void}) {
  const [ledger,setLedger] = useState<Ledger>();
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState(false);
  const [bundle,setBundle] = useState('');
  const [preview,setPreview] = useState('');
  async function run(action:()=>Promise<string>) {
    setBusy(true);
    setStatus('');
    try { setStatus(await action()); }
    catch(e) { setStatus(e instanceof Error ? e.message : 'Request failed'); }
    finally { setBusy(false); }
  }
  useEffect(()=>{
    apiFetch<Ledger>('/api/v1/verify/ledger').then(setLedger).catch(e=>setStatus(e.message));
  },[]);
  return <div className="max-w-3xl mx-auto py-6 space-y-6">
    <h1 className="text-3xl tracking-tight font-semibold">Verify & Control</h1>
    <p role="status" className="text-sm">{busy?'Working…':status}</p>
    <section className="space-y-3">
      <h2 className="text-lg font-medium">Resolution history</h2>
      {ledger && <>
        <p>{ledger.integrity.valid?'Integrity check passed':'Integrity check failed'} · {ledger.integrity.checkedCount} events checked</p>
        {Object.entries(ledger.breakdown).map(([label,n])=><div key={label} className="flex justify-between capitalize"><span>{label.replaceAll('_',' ')}</span>{n}</div>)}
      </>}
    </section>
    <fieldset disabled={busy} className="border-y border-[var(--pc-border)] py-6 space-y-3">
      <h2 className="text-lg font-medium">AI assistance</h2>
      <p>Current mode · {mode}</p>
      <div className="flex gap-2 flex-wrap">{['disabled','suggested','auto'].map(aiMode=>
        <Button key={aiMode} variant={mode===aiMode?'primary':'outline'} onClick={()=>run(async()=>{
          await apiFetch('/api/v1/control/ai-settings',{method:'PUT',body:JSON.stringify({aiMode})});
          refresh();
          return 'AI mode updated';
        })}>{aiMode}</Button>)}</div>
    </fieldset>
    <fieldset disabled={busy} className="space-y-4">
      <h2 className="text-lg font-medium">Move workspace data</h2>
      <Button onClick={()=>run(async()=>{
        const data=await apiFetch('/api/v1/move/export');
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
        link.download='pincup.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        return 'Export prepared. Store it securely.';
      })}>Export JSON</Button>
      <label className="block">Preview a PINCUP backup
        <input className="block my-3 max-w-full" type="file" accept=".json" onChange={e=>{
          const file=e.target.files?.[0];
          setPreview('');
          setBundle('');
          if(file) run(async()=>{
            const body=JSON.stringify({sourcePlatform:'pincup',payload:JSON.parse(await file.text())});
            const result=await apiFetch('/api/v1/move/preview',{method:'POST',body});
            setBundle(body);
            setPreview(JSON.stringify(result,null,2));
            return 'Review the preview before importing.';
          });
        }}/>
      </label>
      {preview && <><pre className="max-h-56 overflow-auto text-xs">{preview}</pre>
        <Button onClick={()=>run(async()=>{
          const result=await apiFetch<{created:unknown}>('/api/v1/move/import',{method:'POST',body:bundle});
          setPreview('');
          refresh();
          return 'Imported '+JSON.stringify(result.created);
        })}>Import into this workspace</Button></>}
    </fieldset>
  </div>
}
