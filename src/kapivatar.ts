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

          let usuário: { nome: string; foto?: string };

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

            const nomeFoto = "foto.svg";
            const respostaFoto = await fetch("/kapivatar.svg");
            if (respostaFoto.ok) {
              const arquivoFoto = await diretório.getFileHandle(nomeFoto, {
                create: true,
              });
              const fotoGravável = await arquivoFoto.createWritable();
              await fotoGravável.write(await respostaFoto.blob());
              await fotoGravável.close();
            }

            usuário = { nome: "Kapivatar", foto: nomeFoto };
            const arquivo = await diretório.getFileHandle("kapivatar.json", {
              create: true,
            });
            const arquivoGravável = await arquivo.createWritable();
            await arquivoGravável.write(JSON.stringify(usuário));
            await arquivoGravável.close();
          }

          let foto = usuário.foto;
          if (
            foto &&
            !foto.startsWith("/") &&
            !foto.startsWith("http://") &&
            !foto.startsWith("https://") &&
            !foto.startsWith("data:") &&
            !foto.startsWith("blob:")
          ) {
            try {
              const arquivoFoto = await diretório.getFileHandle(foto);
              foto = URL.createObjectURL(await arquivoFoto.getFile());
            } catch {
              foto = undefined;
            }
          }

          return {
            ...aplicativo,
            login: {
              ...aplicativo.login,
              usuário: {
                ...usuário,
                foto,
              },
            },
          };
        },
      },
    ],
  },
};
