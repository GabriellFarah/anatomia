# Anatomia

Skill para o Claude Code que disseca uma linguagem de programação, um recurso dela ou um trecho de código em partes nomeadas. O resultado é uma página HTML interativa, montada em torno de um projeto visual, com imagens ligadas às linhas do código, execução passo a passo, armadilhas e exercícios.

## Instalação

Copie o conteúdo deste repositório para a pasta `.claude/skills/anatomia` dentro da sua pasta de usuário.

## Uso

```
/anatomia JavaScript
/anatomia async do Python
/anatomia Python com um jogo
/anatomia rápida Go
```

A versão rápida é uma página curta, com um exemplo pequeno.

As páginas prontas ficam na pasta `Anatomias` do usuário.

## O que a página tem

- O código do projeto explicado linha por linha, com uma pergunta no fim de cada bloco
- O projeto funcionando, com valores para mudar e missões para cumprir
- Níveis de leitura: para quem nunca programou, para quem já programa e, quando há comparação, para quem vem de outra linguagem
- Progresso salvo no próprio navegador
- Tema claro ou escuro, e PDF no tema escolhido
- Sugestões do que estudar depois

## Requisitos

- Node.js 22 ou mais novo
- Edge, Chrome ou Chromium, para capturar imagens e gerar o PDF
- O runtime da linguagem escolhida, para executar os exemplos. Sem ele, a página usa ilustrações e saídas esperadas, com aviso.

## Créditos

`references/humanizer` contém uma cópia da skill Humanizer, de Siqi Chen, sob a licença MIT incluída na pasta.
