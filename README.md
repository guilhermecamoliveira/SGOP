# SGOP — Sistema de Gerenciamento de Operações

Versão: **0.8.0-alpha6**

Aplicação móvel e offline-first para apoio a operações, com registros locais, camadas operacionais, trilhas e biblioteca de mapas offline.

## Mapas offline
- Até 20 mapas armazenados por aparelho.
- GeoPDF/PDF para consulta offline.
- PNG, JPG e WEBP com georreferenciamento manual por limites.
- GPS e camadas operacionais sobre mapas raster georreferenciados.

## Limitação atual
A extração automática do georreferenciamento interno de GeoPDF/GeoTIFF ainda não está implementada. Nesta etapa, PDFs são consultados offline e imagens raster podem receber limites geográficos para navegação.


## Situação do módulo de mapas

A função de mapas foi temporariamente retirada desta versão. O motor cartográfico será desenvolvido e validado separadamente, sem bloquear a evolução dos demais módulos do SGOP.
