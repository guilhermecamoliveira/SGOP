# Guia de teste — SGOP v0.8.0-alpha8

1. Publique a versão e abra uma vez com internet para armazenar o motor PDF.js.
2. Entre em **Mapas offline** e importe um PDF ou GeoPDF.
3. Toque em **Abrir**. O arquivo deve aparecer dentro do SGOP, sem tela preta.
4. Teste página anterior/próxima e os botões de zoom.
5. Feche a internet e abra novamente o mesmo PDF.
6. Na biblioteca, toque em **Georreferenciar** e informe Norte, Sul, Oeste e Leste.
7. Abra novamente o PDF: ele deve aparecer como camada no mapa, permitindo GPS e camadas operacionais sobrepostas.

Observação: nesta versão, a leitura do conteúdo PDF é interna, mas a extração automática das coordenadas embutidas em diferentes padrões de GeoPDF ainda não está concluída. O georreferenciamento pode ser informado manualmente.
