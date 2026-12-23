# Architecture · Arquitetura

Pages serves a fixed static bundle. The local FastAPI route rebuilds both reports from a fixed repository path and mounts only dist for static files. TrustedHost permits localhost and 127.0.0.1. No public backend, account, write route, upload or cross-origin API is required. Build only trusted sources in a clean workspace.

O navegador carrega recursos da própria origem. React exibe texto e o relatório é gerado por Blob local. A política de conteúdo restringe recursos à origem e bloqueia objetos, base e formulários. Um pacote adulterado ou uma entrada local alterada exige nova revisão. O site não autentica a veracidade de uma fonte.
