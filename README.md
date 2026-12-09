# Portal de consulta SES-TO
Consulta independente, não oficial, por cargo, local de prova e nome. HTML, CSS e JavaScript puro, sem dependências externas.

## Publicar no GitHub Pages
1. Avalie a base legal e a necessidade de publicar os nomes e notas. O GitHub Pages e os JSON são públicos. Se não houver autorização/base adequada, não publique os dados.
2. Crie um repositório público `portal-ses-to` no GitHub.
3. Envie os arquivos desta pasta (index.html, style.css, app.js, README.md, .nojekyll e a pasta data) para a raiz do repositório, na branch main. Pode usar GitHub Desktop ou Git.
4. Em Settings > Pages, selecione Deploy from a branch, main, / (root), Save.
5. Abra o endereço exibido em Settings > Pages.

## Teste local
Na pasta do projeto, execute `python -m http.server 8000` e abra http://localhost:8000. Não abra o HTML diretamente pelo explorador: fetch precisa de um servidor HTTP.

## Dados
406 grupos, 72 cargos, 8 cidades, 69.970 inscrições, 37.041 com nota, 32.929 sem nota. Cada grupo foi conferido contra o índice do PDF fornecido. Cada linha JSON contém [posição ou null, nome, nota ou null, página do PDF]. Não inclui inscrição, nascimento ou categorias de cotas. Os nomes e notas continuam sendo dados pessoais; filtros da interface não impedem acesso direto aos JSON. Não há telemetria no código.

A classificação preserva as posições do PDF não oficial, que usa nota decrescente e nascimento crescente. Não aplica demais critérios do edital nem listas de cotas. Cidade significa local de prova, não lotação. Sem nota não implica reprovação. Não informa probabilidade de convocação.
