# Guia de teste — SGOP v0.8.0-alpha2

## Publicação
1. Envie o conteúdo desta pasta para a raiz do repositório GitHub.
2. Aguarde o deploy ficar como **Published** no Netlify.
3. Abra o site em uma janela anônima na primeira conferência.

## Testes prioritários
1. Confirmar que o sistema inicia sem ocorrências, queimas, divisões, meteorologia ou logística demonstrativas.
2. Abrir **Mapa operacional** e alternar entre Satélite, Ruas e Topográfico.
3. Autorizar a localização e verificar se o mapa centraliza no GPS.
4. Criar um ponto usando a localização atual e aplicar vários níveis de zoom; o ponto deve permanecer na coordenada.
5. Criar uma ocorrência e uma queima com coordenadas e conferir as respectivas camadas.
6. Desligar e ligar cada camada.
7. Ativar modo avião após o primeiro carregamento e confirmar que fichas e registros continuam acessíveis. O fundo cartográfico pode ficar indisponível nesta etapa.

## Limitações conhecidas
- Os mapas de fundo ainda dependem de internet e não são baixados como pacote offline.
- A sincronização com servidor e a geração de código oficial ainda não estão implementadas.
- O GeoPDF e MBTiles serão tratados em etapas futuras.
