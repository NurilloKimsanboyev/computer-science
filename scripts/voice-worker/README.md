# public/tts/worker.js

Brauzer ichidagi ovoz (kitobni o'qib berish). Tayyor fayl `public/tts/worker.js` da; odatda qayta yig'ish kerak emas.

O'zgartirilsa, alohida papkada:

    npm i onnxruntime-web@1.22.0 phonemizer@1.2.1 esbuild
    npx esbuild voice-worker.js --bundle --minify --format=iife --platform=browser --define:import.meta.url='""' --outfile=worker.js

PDF ochuvchi: `public/pdfjs` — pdfjs-dist 4.10.38 (legacy build), Apache-2.0.
