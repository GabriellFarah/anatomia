# Anatomia

Skill para o Claude Code que disseca uma linguagem de programação, um recurso dela ou um trecho de código em partes nomeadas. O resultado é uma página HTML interativa, montada em torno de um projeto visual, com imagens ligadas às linhas do código, execução passo a passo, armadilhas e exercícios.

## Instalação

Copie o conteúdo deste repositório para a pasta `.claude/skills/anatomia` dentro da sua pasta de usuário.

## Uso

```
/anatomia JavaScript
/anatomia async do Python
/anatomia Python com um jogo
```

As páginas prontas ficam na pasta `Anatomias` do usuário.

## Requisitos

- Node.js 22 ou mais novo
- Edge, Chrome ou Chromium, para capturar imagens e gerar o PDF
- O runtime da linguagem escolhida, para executar os exemplos. Sem ele, a página usa ilustrações e saídas esperadas, com aviso.

## Créditos

`references/humanizer` contém uma cópia da skill Humanizer, de Siqi Chen, sob a licença MIT incluída na pasta.
