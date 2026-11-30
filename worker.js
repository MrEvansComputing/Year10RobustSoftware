importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');self.onmessage=async e=>{try{const py=await loadPyodide();let report=[],ok=true;for(const t of e.data.tests){py.globals.set('student_code',e.data.code);py.globals.set('inputs_json',JSON.stringify(t.inputs));let raw=await py.runPythonAsync(`import json, builtins, contextlib, io
items=iter(json.loads(inputs_json))
output=io.StringIO()
old_input=builtins.input
error=''
try:
    builtins.input=lambda prompt='': next(items)
    with contextlib.redirect_stdout(output):
        exec(student_code, {'__name__':'__main__'})
except BaseException as exc:
    error=type(exc).__name__+': '+str(exc)
finally:
    builtins.input=old_input
json.dumps({'lines':output.getvalue().strip().splitlines(),'error':error})`);let a=JSON.parse(raw),pass=!a.error&&JSON.stringify(a.lines)===JSON.stringify(t.expected);ok=ok&&pass;report.push((pass?'PASS':'FAIL')+' | '+JSON.stringify(t.inputs)+'\nExpected: '+t.expected.join(' / ')+'\nActual: '+(a.error||a.lines.join(' / ')));}self.postMessage({ok,message:report.join('\n\n')+(ok?'\n\nClearance earned.':'\n\nRevise your code and try again.')});}catch(err){self.postMessage({ok:false,message:String(err)})}};