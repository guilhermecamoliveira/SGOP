# Arquitetura do SGOP 0.9

O módulo cartográfico passa a ser offline-first e separado em importação, análise geoespacial, armazenamento local, renderização e navegação.

A análise identifica estruturas GeoPDF Adobe/ISO e TerraGo (`VP`, `Measure`, `LGIDict`, `GPTS`, `LPTS`, `CTM`), CRS/EPSG, zona UTM e hemisfério quando declarados. O arquivo original e os metadados ficam no IndexedDB.

O fluxo principal é automático. O ajuste manual permanece somente para PDFs comuns, escaneados ou codificações ainda não reconhecidas.

Limite desta versão: metadados armazenados em fluxos PDF comprimidos podem exigir adaptador GDAL/WebAssembly em uma etapa posterior.
