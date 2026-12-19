import Apresentação from './Apresentação.svelte';
import AddressBookIcon from 'phosphor-svelte/lib/AddressBookIcon';
import ArrowsClockwiseIcon from 'phosphor-svelte/lib/ArrowsClockwiseIcon';

const nomeBanco = "kapivatar";
const nomeStoreSincronizações = "sincronizações";

async function abrirBanco() {
  return await new Promise<IDBDatabase>((resolve, reject) => {
    const abertura = indexedDB.open(nomeBanco, 1);
    abertura.onupgradeneeded = () => {
      if (!abertura.result.objectStoreNames.contains(nomeStoreSincronizações)) {
        abertura.result.createObjectStore(nomeStoreSincronizações, {
          autoIncrement: true,
        });
      }
    };
    abertura.onsuccess = () => resolve(abertura.result);
    abertura.onerror = () => reject(abertura.error);
  });
}

async function guardarDiretório(diretório: FileSystemDirectoryHandle) {
  const banco = await abrirBanco();

  try {
    await new Promise<void>((resolve, reject) => {
      const transação = banco.transaction(nomeStoreSincronizações, "readwrite");
      const store = transação.objectStore(nomeStoreSincronizações);
      const gravação = store.add(diretório);
      gravação.onerror = () => reject(gravação.error);
      transação.oncomplete = () => resolve();
      transação.onabort = () => reject(transação.error);
    });
  } finally {
    banco.close();
  }
}

async function carregarDiretórios() {
  const banco = await abrirBanco();

  try {
    return await new Promise<FileSystemDirectoryHandle[]>((resolve, reject) => {
      const transação = banco.transaction(nomeStoreSincronizações, "readonly");
      const consulta = transação.objectStore(nomeStoreSincronizações).getAll();
      consulta.onsuccess = () => resolve(consulta.result as FileSystemDirectoryHandle[]);
      consulta.onerror = () => reject(consulta.error);
    });
  } finally {
    banco.close();
  }
}

async function carregarUsuário(diretório: FileSystemDirectoryHandle) {
  const permissão = await (diretório as any).requestPermission({ mode: "read" });
  if (permissão !== "granted") {
    return undefined;
  }

  try {
    const arquivo = await diretório.getFileHandle("kapivatar.json");
    const arquivoLocal = await arquivo.getFile();
    return JSON.parse(await arquivoLocal.text()) as { nome?: string; foto?: string };
  } catch (erro) {
    if (
      erro instanceof DOMException &&
      erro.name === "NotFoundError"
    ) {
      return undefined;
    }
    throw erro;
  }
}

async function carregarIdentidade(
  usuário: { nome?: string; foto?: string } | undefined,
  diretório?: FileSystemDirectoryHandle,
) {
  const nome = usuário?.nome ?? "Kapivatar";
  let foto = usuário?.foto;

  if (
    diretório &&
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

  return {
    nome,
    foto: foto ?? "/kapivatar.svg",
  };
}

const sincronização = {
  título: "Sincronização",
  ícone: ArrowsClockwiseIcon,
  rota: "sincronizacao",
  campos: [
    {
      rótulo: "Título",
      campo: "título",
      tipo: "texto",
    },
  ],
  itens: [] as {
    título: string;
  }[],
};

export default async () => {
  const diretórios = await carregarDiretórios();
  const diretório = diretórios[0];
  sincronização.itens = diretórios.map((diretório) => ({
    título: diretório.name,
  }));
  let usuário: { nome?: string; foto?: string } | undefined;

  if (diretório) {
    usuário = await carregarUsuário(diretório);
  }

  if (usuário) {
    usuário = await carregarIdentidade(usuário, diretório);
  }

  return {
  título: 'Kapivatar',
  seções: [
    {
      título: "Contatos",
      ícone: AddressBookIcon,
      rota: "contatos",
    },
    sincronização,
  ],
  corPrimária: 'rgb(108, 66, 37)',
  login: {
    apresentação: Apresentação,
    ...(usuário
      ? { usuário }
      : {}),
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

          usuário = await carregarIdentidade(usuário, diretório);

          await guardarDiretório(diretório);

          return {
            ...aplicativo,
            login: {
              ...aplicativo.login,
              usuário,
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
};
