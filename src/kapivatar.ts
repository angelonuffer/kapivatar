import Apresentação from './Apresentação.svelte';
import AddressBookIcon from 'phosphor-svelte/lib/AddressBookIcon';
import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';

export default {
  título: 'Kapivatar',
  seções: [
    {
      título: "Contatos",
      ícone: AddressBookIcon,
      rota: "contatos",
    },
    {
      título: "Sincronização",
      ícone: ArrowsClockwiseIcon,
      rota: "sincronizacao",
    },
  ],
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

          let usuário: { nome?: string; foto?: string };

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

            const arquivo = await diretório.getFileHandle("kapivatar.json", {
              create: true,
            });
            const arquivoGravável = await arquivo.createWritable();
            await arquivoGravável.write("{}");
            await arquivoGravável.close();
            usuário = {};
          }

          const nome = usuário.nome ?? "Kapivatar";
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
              foto = "/kapivatar.svg";
            }
          }
          foto ??= "/kapivatar.svg";

          return {
            ...aplicativo,
            login: {
              ...aplicativo.login,
              usuário: {
                nome,
                foto,
              },
            },
          };
        },
      },
      {
        rótulo: "Criar kapivatar temporário",
        ação: async (aplicativo: any) => ({
          ...aplicativo,
          login: {
            ...aplicativo.login,
            usuário: {
              nome: "Kapivatar",
              foto: "/kapivatar.svg",
            },
          },
        }),
      },
    ],
  },
};
