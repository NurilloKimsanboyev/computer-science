/**
 * Foydalanuvchi kodi uchun izolyatsiyalangan "qum qutisi" (sandbox).
 * Sahifa <iframe sandbox="allow-scripts" src="/run"> ichida ochiladi: noyob (opaque) origin —
 * cookie, localStorage va asosiy sayt sahifasiga kirish yo'q. Kod postMessage orqali keladi.
 * Asosiy saytdagi qat'iy CSP bu yerga tegishli emas: o'quvchining o'z kodi (eval, Pyodide/WASM) ishlashi kerak,
 * lekin tarmoq faqat Pyodide CDN bilan cheklangan va sahifani faqat shu sayt o'z ichiga ola oladi.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
  "connect-src https://cdn.jsdelivr.net",
  "style-src 'unsafe-inline'",
  "img-src data: blob: https:",
  "media-src data: blob: https:",
  "font-src data: https:",
  "worker-src blob:",
  "form-action 'none'",
  "base-uri 'none'",
  "frame-ancestors 'self'",
].join("; ");

const HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"></head><body><script>
(function(){
  var done=false;
  addEventListener("message",function(e){
    if(done||e.source!==parent) return;
    var d=e.data; if(!d||d.__run!==1||typeof d.doc!=="string") return;
    done=true; document.open(); document.write(d.doc); document.close();
  });
  parent.postMessage({__runReady:1},"*");
})();
</script></body></html>`;

export function GET() {
  return new Response(HTML, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": CSP,
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
