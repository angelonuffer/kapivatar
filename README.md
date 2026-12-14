# Kapivatar

<h3>
  <img src="public/kapivatar.svg" width="42" align="center">
  &nbsp;
  <span>Sua identidade pertence a você!</span>
</h3>

O Kapivatar é uma rede social descentralizada que coloca o usuário no controle total de seus dados. Acreditamos que a internet deve ser descentralizada por padrão, e por isso o Kapivatar não armazena suas senhas, fotos ou conversas em servidores centrais. Tudo é processado e armazenado localmente no seu navegador e no seu sistema de arquivos.

![Capivara](public/capivara.jpeg)

## 🌟 Filosofia

O projeto baseia-se na premissa de que a soberania digital é um direito:
- **Dados locais:** os dados são guardados na pasta escolhida pelo usuário.
- **Sem conta central:** a aplicação não usa cadastro ou autenticação em servidor.
- **Privacidade por padrão:** os dados não são enviados automaticamente para nenhum serviço externo.

## 🛠 Tecnologias

- **Frontend:** HTML, TypeScript e [Svelte](https://svelte.dev/).
- **Interface:** [biblioteca-layout](https://github.com/angelonuffer/biblioteca-layout).
- **Build:** [Vite](https://vite.dev/).
- **Acesso ao sistema de arquivos:** [File System Access API](https://developer.mozilla.org/docs/Web/API/File_System_Access_API).
- **Formato local:** arquivo JSON chamado `kapivatar.json`.

## Estrutura atual

- `index.html` monta a interface a partir da configuração da aplicação.
- `src/kapivatar.ts` define o título, a opção de login e a leitura ou criação de `kapivatar.json`.
- `vite.config.ts` configura o Svelte e o Vite.

## 🚀 Como Executar o Projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) em uma versão suportada pelo Vite.
- [npm](https://www.npmjs.com/) instalado.

### Instalação

1. Clone o repositório:
   ```bash
   git clone <url-do-repositorio>
   cd kapivatar
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

### Execução Local

Inicie o servidor de desenvolvimento do Vite:

```bash
npm run dev
```

O Vite informa no terminal o endereço local, normalmente `http://localhost:5173`.

Para gerar os arquivos de produção em `dist/`, execute:

```bash
npm run build
```

Para testar localmente o build gerado, execute:

```bash
npm run preview
```

O servidor de preview é destinado à verificação local do build, não à hospedagem em produção.

## 🧪 Verificação

Para verificar os tipos e diagnósticos do projeto, use:

```bash
npm run check
```

## 📄 Licença

Este projeto está licenciado sob a licença **MIT**. Você pode usar, copiar, modificar, distribuir e executar o trabalho, inclusive para fins comerciais, desde que preserve os avisos de copyright e a licença MIT.
