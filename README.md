# Hugo Silva — website estático PT/EN/FR

O site mantém o HTML, design e fotografias existentes. O GitHub Pages continua a servir os ficheiros estáticos de `main`. Não mudar a origem de publicação para uma branch de revisão.

## Alterar preços

1. Editar `data/properties.json`, a fonte dos dados comerciais confirmados.
2. Executar `node scripts/build.mjs` (Node 22 ou posterior).
3. Rever o diff, executar os testes e incluir os ficheiros gerados no PR.

Os preços são substituídos em `_templates/` e escritos nas páginas públicas, incluindo texto, metadados, dados estruturados, filtros e valores iniciais dos simuladores específicos. O catálogo do navegador `assets/js/properties-data.js` também é gerado. Não editar manualmente o preço no HTML gerado. Os templates preservam o conteúdo completo das páginas existentes; não existe reconstrução do design nem necessidade de JavaScript para consultar os preços.

Os dois T1 têm preços independentes no catálogo e tokens distintos nos templates. Não interpretar o preço anunciado como sendo exclusivamente o valor da cedência contratual. Características, estado e fotografias não devem ser inferidos de preços ou referências.

Ao editar uma página com equivalente em `_templates/`, editar esse template e gerar novamente. As restantes páginas são editadas diretamente. O sitemap é regenerado a partir das páginas canónicas, excluindo 404 e verificação Google.

## Testes

Instalar as dependências de desenvolvimento com `pnpm install` e o navegador com `pnpm exec playwright install chromium`.

- `node scripts/build.mjs`
- `node tests/static.mjs`: HTML estrutural, scripts, JSON-LD, links e imagens locais, âncoras, hreflang, sitemap e preço antigo.
- `node tests/browser.cjs`: 54 páginas em 375, 768 e 1440 px, erros JavaScript, imagens locais, simuladores, filtros, carregamento dos vídeos e consentimento.

O teste do navegador bloqueia serviços externos: não regista visitas no GA4 nem envia formulários. Pode usar `BROWSER_PATH` para indicar um Chrome instalado e `PLAYWRIGHT_MODULE` para uma instalação existente do Playwright.

Os simuladores partilham a lógica já existente, extraída para `calculator-rental.js` e `calculator-rehab.js`, e traduções em `calculator-i18n.js`. Os campos financeiros não são enviados para Analytics.

## Revisão e publicação

Criar um PR para `main`, rever e só depois integrar. Não existe publicação automática a partir desta branch. Os testes locais não comprovam indexação no Google, receção real de eventos no GA4, configurações de medição melhorada ou reprodução completa no YouTube. Consultar `docs/review-2026-12-01.md`.
