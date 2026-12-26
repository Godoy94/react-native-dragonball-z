# Dragon Ball Z Dex — React Native (Expo)

Enciclopédia mobile de **Dragon Ball** feita com **React Native + Expo (SDK 58) + TypeScript**. Explore os personagens da [Dragon Ball API](https://web.dragonball-api.com/) (API pública e sem chave), filtre por **raça** e **afiliação**, veja a ficha com **ki**, **planeta de origem** e **transformações**, navegue pelos **planetas** e salve seus **favoritos** no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

[![CI](https://github.com/Godoy94/react-native-dragonball-z/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-native-dragonball-z/actions/workflows/ci.yml)

<p align="center">
  <img src="docs/screenshot.png" alt="Lista de personagens com filtros por raça e afiliação" width="300" />
</p>

## Funcionalidades

- **Personagens**: grade com imagem, raça e afiliação traduzidas para pt-BR (58 personagens).
- **Busca por nome** tolerante a acentos e maiúsculas, combinada com os filtros.
- **Filtros por raça** (Saiyajin, Humano, Namekuseijin, Androide…) e **por afiliação** (Guerreiro Z, Exército do Freeza, Tropa do Orgulho…).
- **Ficha do personagem**: ki base e ki máximo, gênero, planeta de origem (com link), descrição e carrossel de **transformações** com o ki de cada forma.
- **Planetas**: lista com status (intacto/destruído), busca e filtro por status; o detalhe mostra os habitantes e visitantes com acesso à ficha de cada um.
- **Favoritos** de personagens e planetas salvos no AsyncStorage (Zustand `persist`), com filtro por tipo, remoção individual e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**, imagens com espaço reservado quando falham.
- **Visual escuro em tons de laranja**, pensado primeiro para celular, com rótulos de acessibilidade.

> As descrições vêm da API no idioma original (espanhol); toda a interface, raças, afiliações e nomes de planetas estão em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): personagens, planetas, favoritos e detalhes
├── components/   # Cards, abas, busca, imagem remota, botões, chips e estados
├── services/     # Cliente HTTP e serviço da Dragon Ball API
├── store/        # Favoritos persistidos no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Traduções, filtros, busca e formatação de ki
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://dragonball-api.com/api/characters?limit=100` — lista de personagens.
- `https://dragonball-api.com/api/characters/{id}` — ficha com planeta de origem e transformações.
- `https://dragonball-api.com/api/planets?limit=50` — lista de planetas.
- `https://dragonball-api.com/api/planets/{id}` — detalhe do planeta com personagens.

## Licença

Projeto de portfólio, uso livre para estudo. Dragon Ball é marca de seus respectivos detentores.
