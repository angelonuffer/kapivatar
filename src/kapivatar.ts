import Apresentação from './Apresentação.svelte';

export default {
  título: 'Kapivatar',
  seções: [],
  corPrimária: 'rgb(108, 66, 37)',
  login: {
    apresentação: Apresentação,
    opções: [
      {
        rótulo: "Abrir pasta do kapivatar",
        ação: async (aplicativo: any) => {
          const diretório = await (window as any).showDirectoryPicker({
            mode: "read",
          });

          let usuário: { nome: string };

          try {
            const arquivo = await diretório.getFileHandle("kapivatar.json");
            const arquivoLocal = await arquivo.getFile();
            usuário = JSON.parse(await arquivoLocal.text());
          } catch (erro) {
            if (
              !(erro instanceof DOMException) ||
              erro.name !== "NotFoundError"
            ) {
              throw erro;
            }

            const permissão = await diretório.requestPermission({
              mode: "readwrite",
            });
            if (permissão !== "granted") {
              throw new Error("Permissão de escrita não concedida");
            }

            usuário = { nome: "Kapivatar" };
            const arquivo = await diretório.getFileHandle("kapivatar.json", {
              create: true,
            });
            const arquivoGravável = await arquivo.createWritable();
            await arquivoGravável.write(JSON.stringify(usuário));
            await arquivoGravável.close();
          }

          return {
            ...aplicativo,
            login: {
              ...aplicativo.login,
              usuário,
            },
          };
        },
      },
    ],
  },
};
