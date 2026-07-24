# SGOP 0.9.0-alpha2 — módulo de mapas separado

- Retirada temporária da função **Mapa operacional** do menu, da navegação móvel e das telas do SGOP.
- Removidas do carregamento principal as dependências externas de Leaflet, PDF.js e do analisador GeoPDF.
- Mantidas as demais funções e os registros geoespaciais, sem dependência do mapa.
- A biblioteca cartográfica será desenvolvida e testada em um aplicativo independente antes de futura reincorporação ao SGOP.
- Ajustados botões, mensagens e permissões que direcionavam para o mapa.

# Changelog

## v0.8.0-alpha8 — Motor PDF interno
- Incorporado PDF.js para renderização de PDF/GeoPDF dentro do SGOP.
- Navegação entre páginas e zoom sem depender do visualizador nativo do Android.
- PDF georreferenciado manualmente é convertido em camada cartográfica para sobreposição de GPS e dados operacionais.
- Mantido limite de 20 mapas offline.
- Cache atualizado para alpha8.


## v0.8.0-alpha7
- primeira posição GPS exibida imediatamente, sem aguardar atingir 5 m;
- precisão aproximada apresentada continuamente;
- refinamento de alta precisão continua em segundo plano;
- botão para parar o acompanhamento GPS;
- modo de mapa em tela cheia e comando de retorno à tela normal;
- seta global de retorno entre os módulos;
- visualizador de PDF com alternativa para abrir no aplicativo do aparelho;
- mantido o limite de 20 mapas offline.

# Changelog

## v0.8.0-alpha5 — GPS de alta precisão

- O botão **Minha localização** agora acompanha continuamente o GPS em vez de aceitar a primeira posição recebida.
- O SGOP solicita alta precisão e busca uma leitura de até **5 metros**.
- A melhor leitura é atualizada em tempo real no mapa e no indicador de GPS.
- Após 30 segundos sem atingir 5 m, o operador pode utilizar a melhor posição disponível ou continuar aguardando.
- A precisão exibida continua sendo a informada pelo aparelho; o sistema não altera nem simula o valor.

# SGOP v0.8.0-alpha4

- Corrigida a renderização cortada dos mapas no celular.
- Incluído CSS essencial do Leaflet no próprio projeto, evitando dependência da folha de estilos externa.
- Grade de tiles recalculada automaticamente quando a aba, a tela ou os painéis mudam de tamanho.
- Adicionado cache-busting dos arquivos CSS e JavaScript.

# Changelog

## 0.8.0-alpha2 — mapa real e instalação limpa

- Substituição do mapa incorporado por motor cartográfico Leaflet.
- Pontos vinculados às coordenadas geográficas, permanecendo fixos ao aplicar zoom ou mover o mapa.
- Fundos Satélite, Ruas e Topográfico.
- Localização GPS com marcador e círculo de precisão.
- Enquadramento automático dos dados georreferenciados.
- Incêndios, queimas, pontos operacionais e trilhas em camadas próprias.
- Camadas ligáveis e desligáveis no próprio mapa.
- Nova chave de armazenamento local para iniciar sem dados operacionais de versões de teste anteriores.
- Remoção do preenchimento automático de divisões, meteorologia e logística demonstrativas.
- Manutenção do funcionamento local dos formulários e da fila offline.

## 0.8.0-alpha1

- Reorganização inicial da interface e identidade SGOP.


## 0.8.0-alpha3
- Correção do redimensionamento do mapa ao abrir a aba e girar/redimensionar a tela.
- Painéis de camadas e trilhas recolhíveis, com preferência mantida no aparelho.
- Melhor aproveitamento do mapa em telas de celular.
- Melhoria da localização GPS e indicação de precisão.
- Correção do texto sobre fundos cartográficos online.
- Preparação da próxima etapa para mapas offline georreferenciados.

## 0.8.0-alpha6
- Nova aba de mapas offline inspirada no fluxo do Avenza Maps.
- Remoção dos fundos cartográficos online da interface principal.
- Biblioteca local com limite de 20 mapas por aparelho.
- Armazenamento dos arquivos em IndexedDB, sem uso de internet após a importação.
- Importação de GeoPDF/PDF, PNG, JPG, WEBP e TIFF.
- Abertura offline de PDF/GeoPDF no visualizador do navegador.
- Georreferenciamento manual de imagens raster por limites Norte, Sul, Oeste e Leste.
- Sobreposição de GPS, trilhas, ocorrências e camadas em mapas raster georreferenciados.
- Gerenciamento de mapas: abrir, trocar, fechar, georreferenciar e excluir.

## 0.9.0-alpha1
- Início da nova arquitetura cartográfica offline-first.
- Análise automática de metadados GeoPDF durante a importação.
- Detecção de estruturas Adobe/ISO e TerraGo: VP, Measure, LGIDict, GPTS, LPTS e CTM.
- Identificação de EPSG, zona UTM e hemisfério quando declarados no arquivo.
- Extração automática da extensão geográfica quando GPTS/Bounds estão legíveis.
- Ajuste manual mantido apenas como contingência.
- Metadados geoespaciais persistidos no IndexedDB junto ao mapa original.

## 0.9.0-alpha1
- Nova base cartográfica offline-first.
- Análise automática de GeoPDF na importação.
- Detecção de VP, Measure, LGIDict, GPTS, LPTS e CTM.
- Identificação de EPSG, zona UTM e hemisfério quando disponíveis.
- Extração automática de extensão geográfica legível.
- Ajuste manual mantido apenas como contingência.
