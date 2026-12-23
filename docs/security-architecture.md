# Architecture · Arquitetura

Pages serves a fixed static bundle. The local FastAPI simulation route rebuilds the two fictional reports from a fixed repository path and mounts only dist for static files. TrustedHost permits localhost and 127.0.0.1. No public backend, account, write route, upload or cross-origin API is required. Build only trusted sources in a clean workspace.

O navegador carrega recursos da própria origem. React exibe texto e o relatório é gerado por Blob local. A política de conteúdo restringe recursos à origem e bloqueia objetos, base e formulários. Um pacote adulterado ou uma entrada local alterada exige nova revisão. O site não autentica a veracidade de uma fonte.

The historical endpoint reads a fixed snapshot checked against the reviewed digest. The browser requests that file with an integrity value from its own page. This detects mismatched releases, but cannot defend against simultaneous replacement of the page and its assets.

O coletor separado só lê três URLs HTTPS fixas ou cópias locais verificadas. Recusa redirecionamento, excesso de tamanho e divergência de SHA-256. O site não recebe endereços nem arquivos do visitante. Alterações de fonte exigem nova conferência antes da publicação.

Version 2.1 adds no public API or dependency. The optional local movement coverage study reads a size- and digest-pinned file and emits counts. The browser checks integrity for both historical and simulated datasets. A report is a local review aid. No external action is authorized by a selection.
