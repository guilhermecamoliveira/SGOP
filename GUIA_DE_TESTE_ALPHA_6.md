# SGOP v0.8.0-alpha6 — Biblioteca de mapas offline

## Objetivo
Substituir os fundos cartográficos online por uma biblioteca local com capacidade para até 20 mapas.

## O que testar
1. Abra **Mapa > Importar mapa**.
2. Selecione um ou mais arquivos PDF/GeoPDF ou imagens.
3. Confirme o contador `0/20 mapas`.
4. Abra **Meus mapas** e confira nome, tamanho e tipo.
5. Abra um PDF e desligue a internet para confirmar a consulta offline.
6. Importe uma imagem PNG/JPG, informe os limites Norte, Sul, Oeste e Leste em graus decimais e abra o mapa.
7. Confirme que o mapa raster é exibido no Leaflet e que pontos, trilhas e GPS podem aparecer sobre ele.
8. Exclua um mapa e confirme a atualização do contador.
9. Tente ultrapassar 20 arquivos e confirme o bloqueio.

## Limitação conhecida desta etapa
O navegador consegue armazenar e abrir o GeoPDF/PDF offline, mas a extração automática da moldura geográfica interna do GeoPDF ainda não está implementada. Por isso, nesta versão, o GPS é sobreposto diretamente apenas em imagens raster configuradas com limites geográficos. A leitura automática de georreferenciamento de GeoPDF e GeoTIFF será a próxima evolução do motor cartográfico.
