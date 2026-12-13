# Medições da rolagem do hero

Mede quadros longos (mais de 50 ms) enquanto a página rola de cima até o fim do hero e volta, em 6 segundos. A medição "antes" é feita em produção, no notebook do Arthur, com a janela maximizada; a "depois" é feita no mesmo aparelho, com a mesma janela, no preview da branch.

## Como medir

1. Abra a página com o hero visível, com a janela maximizada e sem outras abas pesadas.
2. Abra o console do navegador e cole o conteúdo inteiro de `scripts/medir-rolagem.js`.
3. Chame `await medirRolagem()` (o padrão são 6000 ms; `await medirRolagem(8000)` muda a duração).
4. Rode 3 vezes e registre a mediana de cada coluna.

O script restaura a posição de rolagem original ao terminar. As colunas `VP9 eficiente` e `H.264 eficiente` vêm de `navigator.mediaCapabilities` para 1920x1080 a 24 fps, e `fonteEmUso` é o `currentSrc` do vídeo do hero.

## Antes

| quadrosLongos | piorMs | totalQuadros | VP9 eficiente | H.264 eficiente | fonteEmUso |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

## Depois

| quadrosLongos | piorMs | totalQuadros | VP9 eficiente | H.264 eficiente | fonteEmUso |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |
