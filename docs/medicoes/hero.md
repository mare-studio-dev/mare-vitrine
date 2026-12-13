# Medições da rolagem do hero

Mede quadros longos (mais de 50 ms) e os quadros por segundo (`fpsRolagem`) enquanto a página rola de cima até o fim do hero e volta, em 6 segundos. A medição "antes" é feita em produção, no notebook do Arthur, com a janela maximizada; a "depois" é feita no mesmo aparelho, com a mesma janela, no preview da branch.

## Como medir

1. Abra a página com o hero visível, com a janela maximizada e sem outras abas pesadas.
2. Abra o console do navegador e cole o conteúdo inteiro de `scripts/medir-rolagem.js`.
3. Chame `await medirRolagem()` (o padrão são 6000 ms; `await medirRolagem(8000)` muda a duração).
4. Rode 3 vezes e registre a mediana de cada coluna.

O script restaura a posição de rolagem original ao terminar. As colunas `VP9 eficiente` e `H.264 eficiente` vêm de `navigator.mediaCapabilities` para 1920x1080 a 24 fps, e `fonteEmUso` é o `currentSrc` do vídeo do hero.

## Antes

| quadrosLongos | piorMs | totalQuadros | fpsRolagem | VP9 eficiente | H.264 eficiente | fonteEmUso |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 72 | 249 | ~41 | sim | sim | ondas.webm |

Produção (main 5ac8730), 13/12/2026, notebook do Arthur, Chrome, janela 1920×911, DPR 1. Rodadas: (3, 79 ms, 249), (3, 72 ms, 257), (0, 0, 247). Parado, a página roda a 60 quadros por segundo, dentro e fora do hero; rolando o hero cai para ~41. O VP9 é decodificado por hardware nesse aparelho, então a ordem WebM/MP4 não é a causa aqui.

## Depois

| quadrosLongos | piorMs | totalQuadros | fpsRolagem | VP9 eficiente | H.264 eficiente | fonteEmUso |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |
