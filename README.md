# Gallery Wall

Monte e teste a composição de quadros na parede, em escala, antes de furar.

- Defina a parede (largura, altura, cor e espaçamento mínimo opcional entre quadros).
- Adicione quadros retangulares ou circulares/ovais com largura, altura e cor.
- Arraste os quadros: eles nunca se sobrepõem nem saem da parede. Imã de alinhamento, grade de 1 cm e
  medidas até os vizinhos ajudam no posicionamento.
- Tudo fica salvo no navegador. **Exportar** baixa um JSON para restaurar depois via **Importar**;
  **Baixar** gera um PNG da composição.

- Interface em português, inglês e espanhol: o idioma do navegador é detectado e pode ser trocado no seletor.

Atalhos: setas movem 1 cm (Shift: 10 cm), ⌘/Ctrl+Z desfaz, ⇧⌘Z / Ctrl+Y refaz, ⌘/Ctrl+D duplica,
Delete exclui, Esc tira a seleção.

## Desenvolvimento

```bash
nvm use
yarn install
yarn dev
```

Antes de enviar: `yarn lint` e `yarn build`.
